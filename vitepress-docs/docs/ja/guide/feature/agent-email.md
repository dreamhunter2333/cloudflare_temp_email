# AI エージェントからの利用 {#ai-agent-mailbox-usage}

OpenClaw / Codex / CursorなどのAIエージェントの場合：ユーザーが提供する`Address JWT + API base URL`を直接使用して一時的なメールボックスを利用する — 受信箱を一覧表示し、1通のメールを取得し、認証コードやマジックリンクを抽出する。

## 前提条件 {#prerequisites}

ユーザーはまずブラウザでフロントエンド（例：`https://mail.example.com`）を開き、**メールボックスアドレスを作成するか、ログインする**必要があります。このステップでは、エージェントが自動的に完了できないTurnstile CAPTCHAを通過する必要がある場合があります。

作成またはログイン後、**Address JWT**がフロントエンドUIに表示され、直接コピーできます。ユーザーはエージェントに以下を提供します：

1. **JWTのアドレス** — フロントエンドUIからコピー
2. **APIベースURL** — フロントエンドと Worker を分けてデプロイした場合は Worker の URL を使います。フロントエンドが API を中継する構成では、そのオリジンを使います。
3. *(任意)* **サイトパスワード** — デプロイメントで `x-custom-auth` が有効になっている場合のみ

### 認証情報の保持 {#credential-persistence}

毎回認証情報を入力するのを避けるために、エージェントはそれらを `~/.cf-temp-mail/credentials.json` に保存します。

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

初回使用時、エージェントはファイルが存在する場合にそれを読み込み、そうでなければユーザーに尋ねて次回のために保存します。 `GET /api/settings` で JWT を検証するリクエストの前に、`401` を返すと、このエージェントはユーザに JWT が期限切れになったり、新しいものを求めたり、ファイルを更新したりします。

`GET /api/settings` が null 以外の `new_address_token` を返したら、保存済みのアドレス JWT を更新します。

## なぜ`parsed_mail` APIがあるのか {#why-parsed-mail-api}

設計上、`/api/mails`および`/api/mail/:id`は生のRFC822を返す（`raw`フィールド）ため、エージェントは`subject` / `text` / `html`を取得するためにMIMEパーサーを提供する必要があります。

エージェントがメールボックスを直接利用できるように、プロジェクトはフロントエンドで使用されている同じ`postal-mime`ロジックを再利用する、**サーバー解析済み**の読み取り専用エンドポイントを追加しています。

| タスク                    | メソッド | パス                                 | 返す                                   |
| ----------------------- | ------ | ------------------------------------ | ----------------------------------------- |
| 住所情報            | GET    | `/api/settings`                      | `{ address }`               |
| 送信枠 | GET    | `/api/send_balance`                      | `{ address, send_balance }`               |
| 解析されたメールの一覧       | GET    | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| 1通のメールを取得する     | GET    | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit`は`1..100`に制限され、`offset`は0から始まる。

`parsedMail`の形状：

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

`parsed_*` 応答の **添付バイナリの内容は含まれていません** — メタデータのみ。バイトが必要な場合は、`/api/mail/:id` に戻り、ソースを自分で解析します。

## 必要なヘッダー {#required-headers}

- `Authorization: Bearer <JWT>` — `/api/*`リクエストでは必須
- `x-custom-auth: <SITE_PASSWORD>` — サイトがプライベートパスワード機能を有効にしている場合のみ
- `x-lang` — エラーメッセージの言語（任意）。対応する言語コード： `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning Address JWTとUser JWTを混同しないでください。
Address JWTは`Authorization: Bearer`に、User JWTは`x-user-token`に記載します。両方を混在させると`401 InvalidAddressCredentialMsg`が返されます。
:::

## 例 {#examples}

### 1. JWTのスモークテストを行う {#_1-smoke-test-the-jwt}

サイトパスワードが必要な場合は、サンプルを実行する環境の `SITE_PASSWORD` に設定します。

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com" }
```

これが`401`を返した場合、JWTが間違っている/有効期限切れ/`BASE`と一致しないため、ユーザーに新しいJWTを要求してください。

### 2. インボックス（解析済み）の一覧 {#_2-list-the-inbox-parsed}

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3. メールを送信する {#_3-send-mail}

`send_balance > 0`(`/api/send_balance`経由でチェック)が必要です。 展開には、送信方法(Resend / SMTP / Cloudflare Email Routingバインディング)が必要です。

| タスク                    | メソッド | パス                            | ボディ / 戻り値                              |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------- |
| リクエスト送信アクセスを要求する     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                  |
| メールを送信する               | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`        |
| リスト送信（sendbox）     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                |
| 送信された項目を削除する        | DELETE | `/api/sendbox/:id`              | `{ success: true }`                        |

`sendMailBody`:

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

`from_name`と`to_name`はオプションです（空文字でも問題ありません）。`is_html: false`の場合はテキストのみを送信します。

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## 代替方法：生のソースのローカル解析 {#fallback-local-parse-of-raw-source}

`/api/parsed_mails` / `/api/parsed_mail/:id`が`404`(旧展開)またはパースエラーを返すと、`/api/mails` / `/api/mail/:id`(RFC822 `raw`)および**フロントエンドと同じ戦略でローカルにパース**:`mail-parser-wasm`が最初に、`postal-mime`はフォールバック(導入参照:`frontend/src/utils/email-parser.js`)として戻ります。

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

添付ファイルのバイト列は `PostalMime.parse(raw)` の結果から取得します。上の `parseRaw` が返すのはメタデータのみです。

## アンケート実施の規律 {#polling-discipline}

- 3秒から開始、指数関数的バックオフは10秒まで制限
- メールでデュペディング `id`
- ポーリングは 1 秒に 1 回までにしてください。
- `429`を尊重し、休憩して再試行する

## `cf-temp-mail-agent-mail` スキル {#cf-temp-mail-agent-mail-skill}

リポジトリには、`skills/cf-temp-mail-agent-mail/`にあるエージェントスキルが含まれており、上記のフローを包み込んでいます。Claude Code / Cursor / Codex / OpenClawなどのエージェントと動作します。

任意のインストール方法を選択する：

```bash
# Option 1: npx skills (recommended, auto-detects multiple agents)
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail
# Add -g to install globally
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail -g

# Option 2: npx degit to copy into your agent's skills folder
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
mkdir -p "$SKILL_INSTALL_DIR"
npx degit "dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail#main" "$SKILL_INSTALL_DIR/cf-temp-mail-agent-mail"

# Option 3: clone and copy
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
SKILL_SOURCE_DIR=$(mktemp -d)
git clone --depth 1 https://github.com/dreamhunter2333/cloudflare_temp_email.git "$SKILL_SOURCE_DIR"
mkdir -p "$SKILL_INSTALL_DIR"
cp -R "$SKILL_SOURCE_DIR/skills/cf-temp-mail-agent-mail" "$SKILL_INSTALL_DIR/"
```

詳細は[SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md)をご覧ください。

## よくあるエラー {#common-errors}

- `401 InvalidAddressCredentialMsg` — JWTが間違っている/有効期限切れ/間違ったヘッダーで送信されている。ユーザーに新しいJWTを要求する。
- `401 CustomAuthPasswordMsg` — サイトは`x-custom-auth`が必要です。`SITE_PASSWORD`を付与してください。
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit`は1..100の範囲でなければならず、`offset ≥ 0`であること。
- `429` — リード制限中です。一時停止して再試行してください。
