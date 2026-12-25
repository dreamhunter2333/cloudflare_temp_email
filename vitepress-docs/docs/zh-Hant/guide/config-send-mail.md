
# 配置傳送郵件

收件功能無需配置發信通道；如需從本專案傳送郵件，則必須至少配置以下一種方式。三種方式可以同時啟用，系統會按下一節的優先順序為每次請求選擇通道。

| 方式 | 適合場景 | 必要配置 | 特點 |
|------|----------|----------|------|
| Cloudflare `send_email` binding | 已使用 Cloudflare Email Service，希望減少第三方依賴 | `SEND_MAIL` binding，並在 Email Service 接入發信域名；非空的 `SEND_MAIL_DOMAINS` 僅限制兜底通道使用的發信域名 | 與 Worker 整合最直接；任意收件人發信要求 Workers Paid |
| Resend API | 希望快速接入托管發信服務 | `RESEND_TOKEN` 或域名專用的 `RESEND_TOKEN_<DOMAIN>`，並在 Resend 驗證發信域名 | 配置簡單；額度和限制由 Resend 套餐決定 |
| SMTP | 已有 SMTP 服務，或需要自行控制發信基礎設施 | `SMTP_CONFIG` | 自定義能力最強；需要自行維護服務、憑據和連通性 |

::: tip 推薦方案
推薦使用 Cloudflare `send_email` binding 作為預設發信通道。Workers Paid 使用者繫結 `SEND_MAIL` 並在 Email Service 完成發信域名接入後，允許的發信域名即可向任意外部地址發信。僅使用 Email Routing 時，只能免費發往賬戶中已驗證的目標地址。

Workers Paid 每月含 3,000 封，超出部分 $0.35 / 1000 封。
:::

## 發信通道優先順序

每次 `/api/send_mail` 請求按如下順序匹配通道，**命中即傳送**：

| 順序 | 條件 | 通道 | 扣 balance |
|------|------|------|-----------|
| 1 | `SEND_MAIL` 已繫結 **且** 收件人在 `verifiedAddressList` | Cloudflare binding（相容模式） | 直接寄送成功時不扣 |
| 2 | `RESEND_TOKEN` 或 `RESEND_TOKEN_<DOMAIN>` 已設定 | Resend API | 需檢查額度時才扣除 |
| 3 | `SMTP_CONFIG` 含目前網域的配置 | worker-mailer SMTP | 需檢查額度時才扣除 |
| 4 | `SEND_MAIL` 已綁定，且發信網域在 `SEND_MAIL_DOMAINS` 中，或清單未設定／為空（以上均未命中） | **Cloudflare binding（推薦主通道）** | 需檢查額度時才扣除 |
| — | 以上均未命中 | 拋錯 | — |

> [!NOTE]
> 將 Worker Secret `SEND_MAIL_FALLBACK_PROVIDERS` 設為有序 JSON 陣列，例如 `[{"provider":"resend","resendToken":"re_..."},{"provider":"smtp","smtpConfig":{"example.com":{"host":"smtp.example.com","port":465,"secure":true,"authType":["plain","login"],"credentials":{"username":"...","password":"..."}}}}]`。每項使用自己的 Resend Token，或採用與 `SMTP_CONFIG` 相同的網域設定格式。寄送失敗時依序嘗試下一項，成功即停止。若服務已受理但回應逾時，收件人可能收到重複郵件。備用管道寄送成功後依一般寄信規則扣款。
>
> 可在備用 Resend 項目中加入 `"domains":["example.com"]`，精確比對寄件者網域，忽略大小寫和前後空白。省略 `domains` 時適用於所有網域，設為 `[]` 時略過該項目。
>
> 在管理後台的使用者設定中保留原驗證碼寄件人，並在 **備用驗證碼寄件人** 中依序加入地址。每個地址都應使用已設定寄信的網域，每次嘗試使用同一組驗證碼。能查看實際寄件信箱「寄件備份」的人也能看到驗證碼。系統驗證碼不扣寄件地址餘額，仍計入全站寄件額度。

## 使用 Cloudflare `send_email` binding（推薦）

僅 CLI 部署時使用，在 `wrangler.toml` 中新增：

```toml
# 通过 Cloudflare send_email binding 发送邮件
send_email = [
   { name = "SEND_MAIL" },
]
```

> [!warning] 重要
> 繫結名必須為 `SEND_MAIL`，與 Cloudflare 官方文件示例中的 `SEND_EMAIL` 不同。

完成下列步驟後即可直接向任意外部地址發信：

1. 在 Cloudflare Dashboard 的 Email Service 中接入對應發信域名（任意收件人發信要求 Workers Paid）
2. `wrangler.toml` 新增上述 `send_email` 繫結
3. 部署 Worker

預設無需配置額外的 env var。如需限制兜底通道，請將 `SEND_MAIL_DOMAINS` 配置為合法 JSON 陣列，例如 `["example.com"]`。非空陣列只允許列表中的發信域名；不設定或配置為空陣列時允許所有域名。無效 JSON 會被解析為空列表，因而同樣允許所有域名，請勿填寫 `example.com` 這類裸值。

## 使用 Resend 傳送郵件

註冊 `https://resend.com/domains` 根據提示新增 DNS 記錄,

> [!WARNING] Cloudflare 上 DNS 記錄的代理狀態
> Resend 域名驗證的 CNAME 記錄**必須設定為 僅 DNS**（灰雲），在
> Cloudflare DNS 控制面板中代理（橙雲）記錄會阻止 Resend
> 完成驗證，且一次失敗的嘗試可能需要數小時才能重試。
> 參見 [#515](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515)。

如果 DNS 服務商會自動補上區域名，請填寫相對於該區域的記錄名稱。例如，要在 `b.example.com` 區域新增 `a.b.example.com`，名稱填 `a`。新增 MX 記錄後可查詢實際生效的名稱：

```bash
nslookup -qt="mx" a.b.example.com 1.1.1.1
```

`API KEYS` 頁面建立 `api key`

然後執行下面的命令，將 `RESEND_TOKEN` 新增到 secrets 中

> [!NOTE]
> 如果你覺得麻煩，也可以直接明文放在 `wrangler.toml` 中 `[vars]` 下面，但是不推薦這樣做

如果你是透過 UI 部署的，可以在 Cloudflare 的 UI 介面中新增到 `Variables and Secrets` 下面

```bash
# 切换到 worker 目录
cd worker
wrangler secret put RESEND_TOKEN
```

如果你有多個域名，對應不同的 `api key`，可以在 `wrangler.toml` 中新增多個 secret, 名稱為 `RESEND_TOKEN_` + `<. 换成 _ 的 大写域名>`,例如

```bash
wrangler secret put RESEND_TOKEN_XXX_COM
wrangler secret put RESEND_TOKEN_DREAMHUNTER2333_XYZ
```

## 使用 SMTP 傳送郵件

`SMTP_CONFIG` 的格式如下，**key 必須是你自己的發信域名**，value 為 SMTP 配置。

SMTP 配置格式詳情可以參考 [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

> [!warning] 重要
> JSON 中的 key（如下面示例中的 `your-domain.com`）必須替換為**你自己的域名**，即 `DOMAINS` 變數中配置的域名。
> 這是最常見的配置錯誤之一，請勿直接複製示例中的域名。

```json
{
    "your-domain.com": {
        "host": "smtp.example.com",
        "port": 465,
        "secure": true,
        "authType": [
            "plain",
            "login"
        ],
        "credentials": {
            "username": "your-smtp-username",
            "password": "your-smtp-password"
        }
    }
}
```

**欄位說明：**

| 欄位 | 說明 |
|------|------|
| key（如 `your-domain.com`） | 你的發信域名，必須與 `DOMAINS` 中配置的域名一致 |
| `host` | SMTP 伺服器地址，如 `smtp.mailgun.org`、`smtp.gmail.com` 或你自建的 SMTP 伺服器地址 |
| `port` | SMTP 埠，通常 `465`（SSL）或 `587`（STARTTLS） |
| `secure` | 是否使用 SSL/TLS，埠 465 時設為 `true`，埠 587 時設為 `false` |
| `authType` | 認證方式，一般使用 `["plain", "login"]` |
| `credentials.username` | SMTP 伺服器的登入使用者名稱 |
| `credentials.password` | SMTP 伺服器的登入密碼 |

如果你有**多個域名**使用不同的 SMTP 服務，在同一個 JSON 中新增多個 key 即可：

```json
{
    "domain-a.com": {
        "host": "smtp.mailgun.org",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@domain-a.com", "password": "xxx" }
    },
    "domain-b.com": {
        "host": "smtp.gmail.com",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@gmail.com", "password": "app-password" }
    }
}
```

然後執行下面的命令，將 `SMTP_CONFIG` 新增到 secrets 中

> [!NOTE]
> 如果你覺得麻煩，也可以直接明文放在 `wrangler.toml` 中 `[vars]` 下面，但是不推薦這樣做

如果你是透過 UI 部署的，可以在 Cloudflare 的 UI 介面中新增到 `Variables and Secrets` 下面

```bash
# 切换到 worker 目录
cd worker
wrangler secret put SMTP_CONFIG
```

## 使用者賬號、郵箱、郵箱地址與發信許可權

這些概念相互關聯，但不是同一個物件：

| 概念 | 說明 |
|------|------|
| 使用者賬號 | 用於登入使用者中心，可繫結和管理多個郵箱；使用者賬號的使用者郵箱本身不等於用於收發信的郵箱地址 |
| 郵箱 | 包含收件箱、發件箱、發信能力和郵箱設定的業務物件 |
| 郵箱地址 | 標識郵箱的具體值，例如 `name@example.com`；當前郵箱由該地址的 Address JWT 認證 |
| 發信許可權與額度 | `address_sender` 中的許可權和額度以**郵箱地址**為單位獨立管理；`NO_LIMIT_SEND_ROLE` 配置的使用者角色可以繞過地址額度檢查 |

因此，同一使用者賬號繫結的多個郵箱地址不會共享發信許可權或餘額。為某個地址申請發信許可權時：

1. 先在前端切換到需要發信的郵箱
2. 開啟「傳送郵件」頁
3. 點選「申請許可權」

申請只作用於當時選中的郵箱地址。切換到另一個地址後，需要檢視該地址自己的額度，並在需要時單獨申請。郵箱地址不必繫結使用者賬號也可以獨立持有發信許可權。

## 發信餘額機制

郵箱地址傳送郵件需要有該地址的發信餘額。餘額機制如下：

D1 `v0.0.14` · `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE = true` · `DEFAULT_SEND_BALANCE = 5`

此設定下，只有沒有寄信紀錄的信箱在綁定後可領取一次 5 封額度，已有待審核申請的信箱不會自動領取。自動發放標為「已審核」，手動申請標為「待審核」。刪除信箱會保留既有寄信紀錄，狀態改為「已失效」，同時停用寄信並清空餘額。重建同名信箱後可重新申請人工審核，審核前餘額仍是 0。只有管理員主動刪除寄信紀錄才能重設預設額度領取資格。

1. **自動初始化預設額度**：當 `DEFAULT_SEND_BALANCE > 0` 時，使用者開啟前端發信頁或第一次呼叫發信介面時，系統會自動為該地址初始化預設額度
2. **手動申請**：如果 `DEFAULT_SEND_BALANCE = 0`，使用者可以在前端切換到目標郵箱地址並點選「申請許可權」，為當前地址建立待管理員處理的發信許可權記錄
3. **無限制傳送**：以下方式可以跳過餘額檢查：
   - 在管理後臺將郵箱地址加入「無限制傳送地址列表」
   - 配置 `NO_LIMIT_SEND_ROLE` 環境變數，指定可以無限傳送的使用者角色

> [!NOTE]
> 兌換碼會增加目標信箱的寄信額度。沒有寄信紀錄且符合領取條件時，系統先發放預設額度，再累加兌換額度。若原紀錄因刪除信箱而失效，重建後兌換只啟用本次兌換的額度。管理員主動停用的信箱仍須由管理員重新啟用。
>
> 相容通道直接寄送成功時計入寄信額度，不扣餘額。需要檢查餘額的寄件人透過第 2 至 4 層或備用管道寄送成功時扣餘額。
>
> 發信額度對**全部**發信渠道生效，admin 發信介面也會一起計入。
>
> 每日和每月額度按 **UTC** 時間視窗計算。
>
> 當前額度實現屬於 **soft guard**，適合日常額度控制；在資料庫異常或高併發場景下，它不適合作為絕對嚴格的成本硬閘。

## 給 Cloudflare 上已認證的轉發郵箱傳送郵件

適合未完成 Email Routing onboarding 的域名，或 Workers 免費版。

只有收件人在管理後臺的 `已验证地址列表` 中時，才會透過 `SEND_MAIL` binding 發信。
