# AI Agent 使用臨時郵箱

面向 OpenClaw / Codex / Cursor 等 AI Agent，讓它們用使用者提供的 `Address JWT + API 地址`直接消費臨時郵箱：列收件箱、取單封、提取驗證碼/魔法連結。

## 前提條件

使用者需要先在瀏覽器中開啟前端頁面（如 `https://mail.example.com`），**建立或登入一個郵箱地址**。這一步可能需要透過 Turnstile 人機驗證，Agent 無法自動完成。

建立/登入成功後，**Address JWT** 會顯示在前端介面上，可直接複製。使用者需要提供給 Agent：

1. **Address JWT** — 從前端介面複製
2. **API 地址** — 前後端分開部署時使用 Worker 地址。前端同源代理 API 時使用前端地址。
3. *(可選)* **站點密碼** — 僅當部署啟用了 `x-custom-auth` 時需要

### 憑證持久化

為避免每次都要輸入，Agent 會將憑證儲存到 `~/.cf-temp-mail/credentials.json`：

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

首次使用時先讀取已儲存的設定，若沒有，再向使用者索取。用 `GET /api/settings` 驗證能否存取信箱。若收到 `401`，先根據錯誤回應檢查私有站點的 `x-custom-auth` 是否缺失或錯誤；若是信箱 JWT 無效或已過期，再更新 JWT。

`GET /api/settings` 返回非空 `new_address_token` 時，請更新儲存的郵箱 JWT。

## 為什麼需要 `parsed_mail` API

`/api/mails` 與 `/api/mail/:id` 按設計返回原始 RFC822（`raw` 欄位），Agent 側需要自己解析 MIME 才能拿到 `subject`/`text`/`html`。

為方便 Agent 直接消費，專案新增了**服務端解析**的只讀介面，複用前端同款的 `postal-mime` 解析邏輯：

| 任務         | 方法 | 路徑                                 | 返回                                      |
| ------------ | ---- | ------------------------------------ | ----------------------------------------- |
| 地址資訊     | GET  | `/api/settings`                      | `{ address }`               |
| 寄件額度 | GET  | `/api/send_balance`                      | `{ address, send_balance }`               |
| 列出解析郵件 | GET  | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| 取單封解析   | GET  | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit` 範圍 `1..100`，`offset` 從 0 開始。

`parsedMail` 結構：

```json
{
  "id": 42,
  "message_id": "<...>",
  "source": "noreply@foo.com",
  "address": "abc@yourdomain.com",
  "created_at": "2026-04-21 10:00:00",
  "sender":  "Foo <noreply@foo.com>",
  "subject": "Your code is 123456",
  "text":    "Your code is 123456\n",
  "html":    "<p>Your code is <b>123456</b></p>",
  "attachments": [
    { "filename": "a.pdf", "mimeType": "application/pdf", "disposition": "attachment", "size": 12345 }
  ]
}
```

**附件二進位制不包含**在 `parsed_*` 響應裡，只有後設資料。需要原始位元組時再退回 `/api/mail/:id` 自己解析。

## 必要的請求頭

- `Authorization: Bearer <JWT>` — 所有 `/api/*` 請求必須攜帶
- `x-custom-auth: <SITE_PASSWORD>` — 僅當站點啟用了私有密碼
- `x-lang` — 選填，用於指定錯誤訊息的語言。支援的語言代碼： `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning 不要把 Address JWT 當 User JWT 用
Address JWT 走 `Authorization: Bearer`，使用者 JWT 走 `x-user-token`，兩種憑證不可混用，否則返回 `401 InvalidAddressCredentialMsg`。
:::

## 示例

### 1. 自檢 JWT

示例透過環境變數 `SITE_PASSWORD` 讀取可選的站點密碼。

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com" }
```

返回 `401` 說明 JWT 錯/過期/和 `BASE` 不匹配，請使用者重新提供。

### 2. 列表（解析後）

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3. 傳送郵件

需要 `send_balance > 0`（透過 `/api/send_balance` 檢視），且部署方已配置傳送方式（Resend / SMTP / Cloudflare Email Routing binding）。

| 任務             | 方法   | 路徑                            | 請求體 / 返回                              |
| ---------------- | ------ | ------------------------------- | ------------------------------------------ |
| 申請發信許可權     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                 |
| 傳送郵件         | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`       |
| 列出已傳送       | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`               |
| 刪除已傳送       | DELETE | `/api/sendbox/:id`              | `{ success: true }`                       |

`sendMailBody`：

```json
{
  "from_name": "My Name",
  "to_mail": "recipient@example.com",
  "to_name": "Recipient",
  "subject": "Hello",
  "content": "<p>Hi</p>",
  "is_html": true
}
```

`from_name` 和 `to_name` 可選（空字串即可）。`is_html: false` 傳送純文字。

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## 回退方案：本地解析 raw

若 `/api/parsed_mails` / `/api/parsed_mail/:id` 返回 `404`（較早部署未包含）或解析異常，回退到 `/api/mails` / `/api/mail/:id` 取 `raw`，**在本地按前端同款策略解析**：`mail-parser-wasm` 優先，失敗時退回 `postal-mime`（實現參見 `frontend/src/utils/email-parser.js`）。

```bash
npm i mail-parser-wasm postal-mime
```

```js
async function parseRaw(raw) {
    try {
        const { parse_message } = await import('mail-parser-wasm');
        const m = parse_message(raw);
        if (m?.subject && (m?.body_html || m?.text)) {
            return {
                sender: m.sender || '',
                subject: m.subject || '',
                text: m.text || '',
                html: m.body_html || '',
                attachments: (m.attachments || []).map(a => ({
                    filename: a.filename || a.content_id || '',
                    mimeType: a.content_type || '',
                    size: a.content?.length ?? 0,
                })),
            };
        }
    } catch { /* fall through */ }
    const PostalMime = (await import('postal-mime')).default;
    const p = await PostalMime.parse(raw);
    const sender = p.from?.name && p.from?.address
        ? `${p.from.name} <${p.from.address}>`
        : (p.from?.address || '');
    return {
        sender,
        subject: p.subject || '',
        text: p.text || '',
        html: p.html || '',
        attachments: (p.attachments || []).map(a => ({
            filename: a.filename || a.contentId || '',
            mimeType: a.mimeType || '',
            size: a.content?.byteLength ?? 0,
        })),
    };
}

// Set MAIL_API_BASE, ADDRESS_JWT and MAIL_ID in the Node.js process environment.
// Set SITE_PASSWORD only if the site requires a password.
const { MAIL_API_BASE, ADDRESS_JWT, MAIL_ID, SITE_PASSWORD } = process.env;
if (!MAIL_API_BASE || !ADDRESS_JWT || !MAIL_ID || !/^[1-9]\d*$/.test(MAIL_ID)) {
    throw new Error("Set MAIL_API_BASE, ADDRESS_JWT and a positive MAIL_ID");
}

const base = MAIL_API_BASE.replace(/\/+$/, "");
const response = await fetch(`${base}/api/mail/${MAIL_ID}`, {
    headers: {
        Authorization: `Bearer ${ADDRESS_JWT}`,
        ...(SITE_PASSWORD ? { "x-custom-auth": SITE_PASSWORD } : {}),
    },
});
if (!response.ok) throw new Error(`Mail request failed: ${response.status}`);
const row = await response.json();
if (!row) throw new Error(`Mail ${MAIL_ID} not found`);
const parsed = await parseRaw(row.raw);
```

如需附件位元組，請使用 `PostalMime.parse(raw)` 的原始結果。上面的 `parseRaw` 只返回後設資料。

## 輪詢紀律

- 初始 3s 起步，指數退避，封頂 10s
- 按 `id` 去重
- 不要快於每秒 1 次
- 遇到 `429` 必須 sleep 後重試

## `cf-temp-mail-agent-mail` Skill

倉庫內建了 Agent 技能：`skills/cf-temp-mail-agent-mail/`，把上述流程封裝成 AI Agent 可直接呼叫的形式，支援 Claude Code / Cursor / Codex / OpenClaw 等。

安裝方式任選其一：

```bash
# 方式 1：npx skills（推荐，自动适配多种 agent）
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail
# 加 -g 安装到全局
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail -g

# 方式 2：npx degit 拷贝到你的 agent skills 目录
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
mkdir -p "$SKILL_INSTALL_DIR"
npx degit "dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail#main" "$SKILL_INSTALL_DIR/cf-temp-mail-agent-mail"

# 方式 3：克隆后复制
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
SKILL_SOURCE_DIR=$(mktemp -d)
git clone --depth 1 https://github.com/dreamhunter2333/cloudflare_temp_email.git "$SKILL_SOURCE_DIR"
mkdir -p "$SKILL_INSTALL_DIR"
cp -R "$SKILL_SOURCE_DIR/skills/cf-temp-mail-agent-mail" "$SKILL_INSTALL_DIR/"
```

詳情見 [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md)。

## 常見錯誤

- `401 InvalidAddressCredentialMsg` — JWT 錯/過期/header 填錯，讓使用者重新提供
- `401 CustomAuthPasswordMsg` — 站點啟用了 `x-custom-auth`，附帶 `SITE_PASSWORD`
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit` 必須 1..100，`offset ≥ 0`
- `429` — 被限流，退避後重試
