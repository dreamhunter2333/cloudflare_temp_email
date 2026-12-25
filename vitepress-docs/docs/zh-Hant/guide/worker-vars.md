# Worker 變數說明

> [!NOTE] 注意
> 透過 CLI 部署時的寫法請參考 `worker/wrangler.toml.template`

## 預設值與示例值

表格分別列出“是否必填”“預設值/未配置時”和“示例”。必填變數必須按部署環境配置；其他變數的預設值表示 Worker 執行時在未配置該變數時的實際行為，不代表 `wrangler.toml.template` 中的示例配置。

除非對應條目或補充說明明確寫了其他回退行為，`文本/JSON` 型別的布林變數只有布林值 `true` 或字串 `"true"` 才會啟用；不填寫時按 `false` 處理。因此，未配置的 `ENABLE_*` 功能預設關閉，未配置的 `DISABLE_*` 限制預設不生效。字串、數字、陣列和物件的未配置行為以各條目說明為準。

## 基礎變數

| 變數名                     | 型別        | 是否必填 | 說明                                       | 預設值/未配置時 | 示例                                 |
| -------------------------- | ----------- | -------- | ------------------------------------------ | --------------- | ------------------------------------ |
| `DOMAINS`                  | JSON        | 是       | 用於臨時郵箱的所有域名，支援多個域名       | 無              | `["awsl.uk", "dreamhunter2333.xyz"]` |
| `JWT_SECRET`               | 文字/Secret | 是       | 用於簽名 JWT 的金鑰，JWT 用於登入鑑權。請使用隨機字串，例如透過 `openssl rand -hex 32` 生成 | 無 | `a1b2c3d4...` |
| `ADMIN_PASSWORDS`          | JSON        | 否       | 管理後臺密碼；不配置時禁用管理員密碼登入   | `[]`            | `["123", "456"]`                     |
| `DISABLE_USER_SYSTEM`      | 文字/JSON   | 否       | 攔截使用者系統介面，隱藏前端使用者介面         | `false`         | `true` |
| `ENABLE_USER_CREATE_EMAIL` | 文字/JSON   | 否       | 是否允許使用者建立郵箱                       | `false`         | `true` |
| `ENABLE_USER_DELETE_EMAIL` | 文字/JSON   | 否       | 是否允許使用者刪除郵件                       | `false`         | `true` |
| `ENABLE_MAIL_READ_STATUS`  | 文字/JSON   | 否       | 啟用郵件已讀/未讀狀態。啟用前需要升級資料庫 Schema | `false` | `true` |
| `ENABLE_WEB_PUSH` | Text/JSON | 否 | [新郵件通知](./feature/mailbox#web-push) · D1 `v0.0.13` | `false` | `true` |
| `VAPID_PUBLIC_KEY` | Text | 否 | Web Push · 公開金鑰 | — | Base64url |
| `VAPID_PRIVATE_KEY` | Secret | 否 | Web Push · 私密金鑰 | — | Base64url |
| `VAPID_SUBJECT` | Text | 否 | Web Push · 聯絡地址 | — | `mailto:admin@example.com` |
| `ENABLE_MAIL_PROCESSING`   | 文字/JSON   | 否       | 啟用[站點 AI 服務](./feature/ai-extract#mail-processing)提供的按需摘要和翻譯，不影響自動提取 | `false` | `true` |
| `ENABLE_CUSTOM_MAIL_PROCESSING` | 文字/JSON | 否 | 允許所有郵箱在[瀏覽器中設定模型](./feature/ai-extract#custom-mail-models) | `false` | `true` |
| `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER` | 文字/JSON | 否 | 摘要和翻譯時由 Worker 讀取並解析原信，不使用瀏覽器上傳的內容 | `false` | `true` |
| `MAIL_PROCESSING_MAX_INPUT_LENGTH` | 文字/JSON | 否 | 兩種模式共用的模型輸入字元上限，最多 120,000；仍受模型自身限制 | `24000` | `36000` |
| `MAIL_PROCESSING_PROVIDER` | 文字       | 功能開啟時 | 按需摘要和翻譯的站點模型服務 | 無 | `workers-ai` |
| `MAIL_PROCESSING_MODEL`    | 文字        | 外部 API 必填 | 郵件摘要和翻譯使用的模型 | 僅 Workers AI 有預設模型 | `@cf/meta/llama-3.1-8b-instruct-fast` |
| `MAIL_PROCESSING_BASE_URL` | 文字        | 否       | 外部服務的 HTTPS API 字首 | 對應服務的預設地址 | `https://api.openai.com/v1` |
| `MAIL_PROCESSING_API_KEY`  | Secret      | 外部 API 必填 | 所選服務的 API 金鑰 | 無 | 設定為 Worker Secret |
| `MAIL_PROCESSING_SUMMARY_PROMPT` | 文字 | 否 | 自定義摘要指令 | 內建指令 | `Highlight deadlines.` |
| `MAIL_PROCESSING_TRANSLATION_PROMPT` | 文字 | 否 | 自定義翻譯指令 | 內建指令 | `Preserve paragraph breaks.` |
| `ENABLE_AI_SEND_REVIEW` | 文字/JSON   | 否       | [AI 寄件審核](./feature/ai-extract#send-review) | `false` | `true` |
| `AI_SEND_REVIEW_PROVIDER` | 文字 | 否 | 審核服務 | `workers-ai` | `openai-chat` |
| `AI_SEND_REVIEW_MODEL` | 文字 | 外部 API 必填 | 審核模型 | `@cf/cloudflare/clef-flash` (Workers AI) | `@cf/cloudflare/clef` |
| `AI_SEND_REVIEW_BASE_URL` | 文字        | 否       | 外部服務的 HTTPS API 字首 | 對應服務的預設地址 | `https://api.openai.com/v1` |
| `AI_SEND_REVIEW_API_KEY`  | Secret      | 外部 API 必填 | 所選服務的 API 金鑰 | 無 | 設定為 Worker Secret |
| `AI_SEND_REVIEW_PROMPT` | 文字 | 否 | 附加審核規則 | — | `Flag fake support notices.` |
| `ENABLE_ADDRESS_EXPIRY`    | 文字/JSON   | 否       | 啟用郵箱過期時間（`expiresAt`）、鑑權過期校驗及定時清理。啟用前需先升級資料庫至 `v0.0.11`；關閉後暫停校驗與清理，不會清除已儲存的過期時間 | `false` | `true` |
| `ENABLE_REDEEM_CODE`       | 文字/JSON   | 否       | 啟用兌換碼頁面、使用者兌換 API 和管理端兌換碼功能 | `false` | `true` |
| `REDEEM_CODE_URL`          | 文字        | 否       | 獲取兌換碼的外部平臺連結                   | 空，不展示入口  | `https://example.com/redeem-codes` |

> [!IMPORTANT] DOMAINS 與 DEFAULT_DOMAINS 必須先在 Cloudflare 配置好
> 這裡填寫的所有域名（包括下文「郵箱相關變數」裡的 `DEFAULT_DOMAINS`、`USER_ROLES.domains`、`RANDOM_SUBDOMAIN_DOMAINS` 等）必須是你**已經在 Cloudflare Email Routing 中啟用並完成郵件 DNS 記錄下發**的域名。Worker 部署完成後，還需要把該域名的 Catch-all 規則繫結到這個 Worker，否則郵件無法投遞到 Worker。
> 配置步驟見 [Cloudflare Email Routing](/zh-Hant/guide/email-routing)。

## 後臺相關變數

| 變數名                         | 型別      | 是否必填 | 說明                                 | 預設值/未配置時 | 示例             |
| ------------------------------ | --------- | -------- | ------------------------------------ | --------------- | ---------------- |
| `PASSWORDS`                    | JSON      | 否       | 網站私有密碼，須為字串陣列（Secret 也需填寫 JSON 陣列）；格式錯誤返回 `500 / Invalid PASSWORDS configuration`，不會關閉密碼保護 | 未配置、空字串或過濾空密碼後為空：公開訪問 | `["123", "456"]` |
| `ADMIN_API_IP_WHITELIST`       | JSON      | 否       | Admin API IP 白名單，配置後所有 `/admin/*` 請求僅允許列表中的 IP | `[]`，不限制來源 IP | `["203.0.113.10"]` |
| `DISABLE_ADMIN_PASSWORD_CHECK` | 文字/JSON | 否       | 警告：跳過管理後臺的密碼或使用者檢查   | `false`         | `true`           |

`ADMIN_API_IP_WHITELIST` 未配置或為空陣列時不限制來源 IP。配置後，它會同時限制管理員密碼和 Admin 使用者令牌訪問，只信任 Cloudflare 提供的 `CF-Connecting-IP`，缺少該請求頭也會拒絕訪問。

## 郵箱相關變數

| 變數名                                | 型別      | 是否必填 | 說明                                                                                                                              | 預設值/未配置時 | 示例                                      |
| ------------------------------------- | --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------- |
| `PREFIX`                              | 文字      | 否       | 新建 `邮箱名称` 的預設字首                                                                                                        | 空，不加字首    | `tmp`                                     |
| `MIN_ADDRESS_LEN`                     | 數字      | 否       | `邮箱名称` 的最小長度                                                                                                             | `1`             | `1`                                       |
| `MAX_ADDRESS_LEN`                     | 數字      | 否       | `邮箱名称` 的最大長度                                                                                                             | `30`            | `30`                                      |
| `DISABLE_CUSTOM_ADDRESS_NAME`         | 文字/JSON | 否       | 禁用自定義郵箱地址名稱，如果設定為 true，則使用者無法輸入自定義郵箱名稱，將由後臺自動生成                                           | `false`         | `true`                                    |
| `DISABLE_ADDRESS_UPDATED_AT`          | 文字/JSON | 否       | 設為 `true` 時停止單地址及使用者批次的主動保活重新整理，並禁用內建手動和定時不活躍地址清理。地址初始時間、密碼操作及其他清理規則不變     | `false`         | `true` |
| `ADDRESS_CHECK_REGEX`                 | 文字      | 否       | `邮箱名称` 的正規表示式，只用於檢查                                                                                                | 空，不檢查      | `^(?!.*admin).*`                          |
| `ADDRESS_REGEX`                       | 文字      | 否       | `邮箱名称` 替換非法符號的正規表示式，不在其中的符號將被替換；需謹慎使用，有些符號可能導致無法收件                                 | `[^a-z0-9]`     | `[^a-z0-9]`                               |
| `DEFAULT_DOMAINS`                     | JSON      | 否       | 預設使用者可用的域名（未登入或未分配角色的使用者）                                                                                    | 回退到 `DOMAINS` | `["awsl.uk", "dreamhunter2333.xyz"]`     |
| `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` | 文字/JSON | 否       | 建立新地址時是否優先使用預設域名；開啟後，未指定域名時使用第一個域名，主要用於 Telegram Bot 場景                                  | `false`         | `true`                                    |
| `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` | 文字/JSON | 否     | 是否允許建立郵箱 API 使用“基礎域名字尾匹配”。開啟後，如果允許域名裡有 `example.com`，則 `/api/new_address` 與 `/admin/new_address` 可以接受 `foo.example.com`、`a.b.example.com` 這類子域名 | `false`（後臺也未設定時） | `true` |
| `RANDOM_SUBDOMAIN_DOMAINS`            | JSON      | 否       | 允許使用隨機或手動子域名的基礎域名列表，隨機模式可把 `name@abc.com` 建立成 `name@随机串.abc.com`                                  | `[]`，禁用      | `["abc.com"]`                            |
| `RANDOM_SUBDOMAIN_LENGTH`             | 數字      | 否       | 隨機子域名長度，範圍 `1-63`                                                                                                       | `8`             | `8`                                       |
| `DOMAIN_LABELS`                       | JSON      | 否       | 對於中文域名，可以使用 DOMAIN_LABELS 顯示域名的中文展示名稱                                                                       | `[]`，顯示原域名 | `["中文.awsl.uk", "dreamhunter2333.xyz"]` |
| `ENABLE_AUTO_REPLY`                   | 文字/JSON | 否       | 允許自動回覆郵件。發件人過濾（`source_prefix`）支援三種模式：留空匹配所有發件人、填寫字首進行 `startsWith` 匹配、使用 `/regex/` 語法進行正則匹配（如 `/@example\.com$/`） | `false` | `true` |
| `DEFAULT_SEND_BALANCE`                | 數字/文字 | 否       | 預設傳送郵件餘額；當值大於 `0` 時，使用者開啟前端設定頁或首次傳送郵件時會自動初始化該額度                                            | `0`             | `1`                                       |
| `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE` | 文字/JSON | 否 | 只向已綁定註冊帳號的信箱發放預設寄信額度。 | `false` | `true` |
| `ENABLE_ADDRESS_PASSWORD`             | 文字/JSON | 否       | 啟用郵箱地址密碼功能，啟用後建立新地址時會自動生成密碼，並支援密碼登入和修改                                                      | `false`         | `true`                                    |
| `ADDRESS_PASSWORD_LOGIN_ONLY`         | 文字/JSON | 否       | 僅在 `ENABLE_ADDRESS_PASSWORD=true` 時生效；登入頁僅顯示密碼登入，各建立、登入及授權入口簽發可續期的 30 天郵箱 JWT。舊憑據、登入連結和 API 訪問仍相容。見[郵箱會話](./feature/mail-api#郵箱密碼登入-jwt-的鑑權與續期) | `false` | `true` |
| `ENABLE_AGENT_EMAIL_INFO`             | 文字/JSON | 否       | 是否在前端“地址憑證與連線方式”彈窗中展示 AI Agent 接入資訊（Address JWT、parsed-mail API、skill 連結）                             | `false`         | `true`                                    |
| `SMTP_IMAP_PROXY_CONFIG`              | JSON      | 否       | 在前端“地址憑證與連線方式”彈窗中展示 SMTP/IMAP 代理連線資訊；僅用於展示給使用者，不會啟動代理服務，代理服務仍需單獨部署               | 空，不展示      | 見下方示例                                |
| `SEND_MAIL_DOMAINS`                   | JSON      | 否       | 限制 `SEND_MAIL` binding 可用於哪些發件域名                                                                                        | `[]`，允許所有域名 | `["example.com", "mail.example.com"]`   |

> [!NOTE]
> `DEFAULT_DOMAINS` 未配置或配置為空陣列時，會回退使用 `DOMAINS`。
>
> `RANDOM_SUBDOMAIN_DOMAINS` 定義前端隨機及手動子域名模式共同使用的基礎域名範圍，不會自動幫你
> 建立 Cloudflare 側的子域名路由。
>
> 要讓 `name@<随机>.abc.com` 這種隨機子域名地址真的能收到郵件，**必須在基礎域名的 DNS 中為
> `*` 子域新增通配 MX 記錄**：把基礎域名上現有的每一條 MX 記錄都複製到 `*` 主機名上，
> 並保留 priority 與 target；Email Routing 子域不繼承父域配置，詳見 Cloudflare 的
> [Email Routing — Subdomains](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> 文件、[#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035) 與
> [配置子域名郵箱](/zh-Hant/guide/feature/subdomain)。
>
> 子域名地址通常更適合收件；如果要發件，仍建議優先使用主域名。
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` 與上述前端模式獨立：它允許 API 呼叫方在其他允許的
> 基礎域名下**直接指定** `foo.example.com` 這類子域名。
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` 的優先順序為：當 env 明確設定為 `false` 時，全域性硬禁用；
> 其他情況下優先使用後臺持久化設定，後臺未設定時再回退到 env 值。
>
> 管理後臺提供三種顯式狀態：**跟隨環境變數**、**強制開啟**、**強制關閉**。當你選擇
> “跟隨環境變數”並儲存時，會清空後臺覆蓋，恢復到“未設定”的回退行為。
>
> `SEND_MAIL_DOMAINS` 隻影響 `SEND_MAIL` binding 的兜底發信路徑和 `/admin/send_mail_by_binding`。
> 它不影響 Resend、SMTP、`verifiedAddressList` 等其他發信通道。
>
> `SMTP_IMAP_PROXY_CONFIG` 示例：
>
> ```json
> {
>   "smtp": { "host": "smtp.example.com", "port": 8025, "starttls": true },
>   "imap": { "host": "imap.example.com", "port": 11143, "starttls": true }
> }
> ```
>
> SMTP 與 IMAP 可以使用不同主機名，便於反向代理或不同埠對映。

## 接受郵件相關變數

| 變數名                          | 型別      | 是否必填 | 說明                                                                       | 預設值/未配置時 | 示例                       |
| ------------------------------- | --------- | -------- | -------------------------------------------------------------------------- | --------------- | -------------------------- |
| `BLACK_LIST`                    | 文字      | 否       | 寄件者關鍵字，以逗號分隔。比對 SMTP 信封寄件者和 `From` 中每個地址的子字串，區分大小寫，忽略顯示名稱。符合時預設拒收，也可[移至垃圾郵件](./feature/admin#received-email-sender-blocklist)。 | 空，不攔截 | `gov.cn,edu.cn` |
| `ENABLE_CHECK_JUNK_MAIL`        | 文字/JSON | 否       | 是否啟用垃圾郵件檢查，配合下列兩個列表使用                                 | `false`         | `true`                     |
| `JUNK_MAIL_CHECK_LIST`          | JSON      | 否       | 存在性檢查；已註冊的失敗/錯誤結果判定為垃圾郵件，`none` 和 SPF/DKIM `neutral` 按不存在處理 | `[]` | `["spf", "dkim", "dmarc"]` |
| `JUNK_MAIL_FORCE_PASS_LIST`     | JSON      | 否       | 強制透過檢查；每一項都必須明確返回 `pass`，否則判定為垃圾郵件              | `[]`            | `["spf", "dkim", "dmarc"]` |
| `FORWARD_ADDRESS_LIST`          | JSON      | 否       | 全域性轉發地址列表，僅支援外部地址，透過 Cloudflare 轉發，不走站內收件流程   | `[]`，不轉發    | `["xxx@xxx.com"]`          |
| `REMOVE_EXCEED_SIZE_ATTACHMENT` | 文字/JSON | 否       | 如果附件大小超過 2MB，則刪除附件，郵件可能由於解析而丟失一些資訊           | `false`         | `true`                     |
| `REMOVE_ALL_ATTACHMENT`         | 文字/JSON | 否       | 移除所有附件，郵件可能由於解析而丟失一些資訊                               | `false`         | `true`                     |
| `ENABLE_MAIL_GZIP`              | 文字/JSON | 否       | 啟用後新郵件將 Gzip 壓縮儲存到 `raw_blob` 欄位，可節省 D1 資料庫空間。已有明文 `raw` 資料自動相容讀取。**啟用前請先執行資料庫遷移（`Admin -> 快速设置 -> 数据库 -> 升级数据库 Schema` 或 `POST /admin/db_migration`），確保 `raw_blob` 列已建立。該功能會增加壓縮/解壓 CPU 開銷，建議使用 Cloudflare Worker 付費 Plan 再開啟。** | `false` | `true` |
| `ENABLE_RAW_MAIL_CHUNKS`        | 文字/JSON | 否       | 啟用後，原文（或 Gzip 壓縮後）超過 1,000,000 位元組的新郵件分片存入 `raw_mail_chunks` 表，避免超出 D1 單行 2MB 限制而無法儲存。**僅啟用此功能時需要執行資料庫遷移（`Admin -> 快速设置 -> 数据库 -> 升级数据库 Schema` 或 `POST /admin/db_migration`）；遷移前即使開啟也按原方式寫入。** 關閉後新郵件恢復原有寫入方式，已分片的郵件仍可正常讀取 | `false` | `true` |
| `CLEANUP_BATCH_SIZE`            | 數字      | 否       | 內建郵件、發件箱及地址清理任務的單次處理上限，有效範圍 `1-5000`。較小值可降低單次 D1 壓力，較大值可加快積壓資料清理 | `3000` | `3000` |

> [!NOTE]
> 認證結果遵循各自規範：SPF `none` 表示沒有可檢查的域名或 SPF 記錄，SPF `neutral` 必須與 `none` 相同處理；DKIM `none` 表示郵件未簽名，DKIM `neutral` 同樣按未簽名處理；DMARC `none` 表示沒有適用的 DMARC 策略。未註冊結果和不支援的方法版本也會被忽略。`JUNK_MAIL_CHECK_LIST` 將這些結果視為認證方法不存在，`JUNK_MAIL_FORCE_PASS_LIST` 仍只接受明確且受支援的 `pass`
>
> `ENABLE_MAIL_GZIP` 會增加郵件寫入壓縮與讀取解壓的 CPU 消耗，免費版 Worker 更容易觸發 CPU 限制，建議付費 Plan 再開啟
>
> `垃圾邮件检查` 和 `移除附件功能` 需要解析郵件，免費版 CPU 有限，可能會導致大郵件解析超時
>
> 如果你想解析郵件能力更強
>
> 參考 [配置 worker 使用 wasm 解析郵件](/zh-Hant/guide/feature/mail_parser_wasm_worker)

## webhook 相關變數

| 變數名           | 型別      | 是否必填 | 說明                                  | 預設值/未配置時 | 示例               |
| ---------------- | --------- | -------- | ------------------------------------- | --------------- | ------------------ |
| `ENABLE_WEBHOOK` | 文字/JSON | 否       | 是否啟用 webhook                      | `false`         | `true`             |
| `FRONTEND_URL`   | 文字      | 否       | 前端地址，用於傳送 webhook 的郵件 URL | 空              | `https://xxxx.xxx` |
| `BACKEND_URL`    | 文字      | 否       | 後端公網根地址，用於附件簽名連結      | 空，附件 URL 為空 | `https://temp-email-api.example.com` |

> [!NOTE]
> webhook 功能需要解析郵件，免費版 CPU 有限，可能會導致大郵件解析超時
>
> 如果你想解析郵件能力更強
>
> 參考 [配置 worker 使用 wasm 解析郵件](/zh-Hant/guide/feature/mail_parser_wasm_worker)

## 使用者相關變數

| 變數名                                | 型別      | 是否必填 | 說明                                                                     | 預設值/未配置時 | 示例    |
| ------------------------------------- | --------- | -------- | ------------------------------------------------------------------------ | --------------- | ------- |
| `USER_DEFAULT_ROLE` | 文字 | 否 | 新使用者的預設角色，適用於啟用郵件驗證的註冊，也適用於首次 OAuth2 登入。請勿設定為 `ADMIN_USER_ROLE`，以免新使用者直接取得管理權限。 | 空，不分配角色 | `vip` |
| `ADMIN_USER_ROLE` | 文字 | 否 | 啟用使用者系統時，角色等於這個值的帳號可進入管理後台。 | 空，不授予角色管理權限 | `admin` |
| `USER_ROLES`                          | JSON      | 否       | 自定義使用者角色列表；`role` 是自定義名稱，`vip` 和 `admin` 僅為示例       | `[]`            | 見下方  |
| `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` | 文字/JSON | 否       | 禁用匿名使用者建立郵箱；開啟後，使用者只能在登入後建立郵箱地址               | `false`         | `true`  |
| `NO_LIMIT_SEND_ROLE`                  | 文字      | 否       | 可以無限傳送郵件的角色，多個角色使用逗號分隔 `vip,admin`                 | 空，所有角色均檢查額度 | `vip` |

> [!NOTE] USER_ROLES 使用者角色配置說明
>
> - `role` 名稱由部署者自定義；示例中的 `vip`、`admin` 不是固定角色。`USER_DEFAULT_ROLE`、`ADMIN_USER_ROLE` 和 `NO_LIMIT_SEND_ROLE` 透過相同的角色名稱引用這裡的配置
> - 如果 `domains` 為空將使用 `DEFAULT_DOMAINS`；如果 `DEFAULT_DOMAINS` 也為空，則繼續回退到 `DOMAINS`
> - 如果 prefix 為 null 將使用預設字首, 如果 prefix 為空字串將不使用字首
>
> 透過使用者介面部署時 `USER_ROLES` 請配置為此格式 `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`
>
> CLI 部署時 `USER_ROLES` 請參考 `worker/wrangler.toml.template` 配置為此格式 `[{ domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "vip", prefix = "vip" }, { domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "admin", prefix = "" }]`

## 網頁相關變數

| 變數名                     | 型別        | 是否必填 | 說明                                             | 預設值/未配置時 | 示例                  |
| -------------------------- | ----------- | -------- | ------------------------------------------------ | --------------- | --------------------- |
| `DEFAULT_LANG`             | 文字        | 否       | Worker 錯誤資訊預設語言，支援 `zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`          | 通用介面回退 `en`；Telegram 回退 `zh` | `zh` |
| `TITLE`                    | 文字        | 否       | 自定義前端頁面網站標題，支援 HTML                | 使用內建多語言標題 | `Custom Title`      |
| `ANNOUNCEMENT`             | 文字        | 否       | 自定義前端頁面公告，支援 HTML                    | 空，不顯示      | `Custom Announcement` |
| `ALWAYS_SHOW_ANNOUNCEMENT` | 文字/JSON   | 否       | 是否總是顯示公告（即使無更改）                   | `false`         | `true`                |
| `COPYRIGHT`                | 文字        | 否       | 自定義前端介面頁尾文字，支援 HTML                | `Dream Hunter`  | `Custom Copyright`    |
| `ADMIN_CONTACT`            | 文字        | 否       | 管理員聯絡方式，可配置任意字串                 | 空，不顯示      | `xxx@gmail.com`       |
| `DISABLE_SHOW_GITHUB`      | 文字/JSON   | 否       | 是否全域性隱藏 GitHub 連結                         | `false`，顯示   | `true`                |
| `DISABLE_SHOW_GITHUB_FOR_USER` | 文字/JSON | 否     | 是否僅對普通使用者隱藏 GitHub 連結，管理員仍顯示   | `false`，顯示   | `true`                |
| `STATUS_URL`               | 文字        | 否       | 狀態監控頁面 URL，配置後顯示 Status 選單按鈕     | 空，不顯示      | `https://status.example.com` |
| `CF_TURNSTILE_SITE_KEY`    | 文字/Secret | 否       | Turnstile 人機驗證配置（用於新建郵箱、註冊驗證碼等） | 空，關閉相關驗證 | `xxx`              |
| `CF_TURNSTILE_SECRET_KEY`  | 文字/Secret | 否       | Turnstile 人機驗證配置（用於新建郵箱、註冊驗證碼等） | 空，關閉相關驗證 | `xxx`              |
| `ENABLE_GLOBAL_TURNSTILE_CHECK` | 文字/JSON | 否   | 啟用全域性登入表單的 Turnstile 人機驗證（管理員登入、使用者登入、郵箱密碼登入），需同時配置上述 Turnstile 金鑰 | `false` | `true` |

## Telegram Bot 相關變數

| 變數名              | 型別      | 是否必填 | 說明                                                                   | 預設值/未配置時 | 示例  |
| ------------------- | --------- | -------- | ---------------------------------------------------------------------- | --------------- | ----- |
| `TELEGRAM_WEBHOOK_SECRET` | 金鑰 | 否 | 校驗 Telegram Webhook 推送。舊部署可暫不配置。 [Telegram](./feature/telegram.md#webhook-authentication) | — | — |
| `TG_MAX_ADDRESS`    | 數字      | 否       | Telegram Bot 最多繫結郵箱數量                                          | `5`             | `5`   |
| `TG_BOT_INFO`       | 文字      | 否       | 預定義的 Bot 資訊可以降低 webhook 延遲                                 | 空，執行時查詢  | `{}`  |
| `TG_ALLOW_USER_LANG`| 文字/JSON | 否       | 是否允許使用者透過 `/lang` 命令切換語言                                 | `false`         | `true`|
| `ENABLE_TG_PUSH_ATTACHMENT`| 文字/JSON | 否 | 是否啟用 Telegram 推送郵件附件，單檔案限制 50MB                       | `false`         | `true`|

> [!NOTE]
> Telegram 功能需要解析郵件，免費版 CPU 有限，可能會導致大郵件解析超時
>
> 如果你想解析郵件能力更強
>
> 參考 [配置 worker 使用 wasm 解析郵件](/zh-Hant/guide/feature/mail_parser_wasm_worker)

## 郵件轉發相關變數

Admin 或 `SUBDOMAIN_FORWARD_ADDRESS_LIST` 規則將轉發目標設為 `DOMAINS` 中域名下的地址，即可複用收件流程入庫並獨立提取和推送，但不再轉發或自動回覆；未知地址仍按原收件配置決定是否拒收。預設保留原郵件；規則可開啟“轉發成功後刪除原郵件”，在收件流程最後刪除本次原件。`FORWARD_ADDRESS_LIST` 僅支援透過 Cloudflare 轉發到外部地址，不走站內收件流程。無需資料庫遷移。

| 變數名                            | 型別 | 是否必填 | 說明                                                                                                       | 預設值/未配置時 | 示例   |
| --------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------------------------- | --------------- | ------ |
| `SUBDOMAIN_FORWARD_ADDRESS_LIST`  | JSON | 否       | 子域名/規則轉發配置，支援按域名和來源地址正則過濾轉發                                                       | `[]`，不轉發    | 見下方 |

> [!NOTE] SUBDOMAIN_FORWARD_ADDRESS_LIST 配置說明
>
> v1.2.0 新增 `sourcePatterns` 和 `sourceMatchMode` 欄位，支援按發件人地址正則過濾轉發：
>
> - `domains`: 目標域名列表，為空則匹配所有域名
> - `forward`: 轉發目標地址
> - `deleteOriginal`: 該規則轉發成功後，在收件流程最後刪除原郵件（可選，預設 `false`；自轉發或失敗不刪除，刪除後原郵件及其附件連結失效）
> - `sourcePatterns`: 來源地址正規表示式列表（可選）
> - `sourceMatchMode`: 匹配模式，`any`(任一匹配，預設) 或 `all`(全部匹配)
> - `recipientPatterns`、`recipientMatchMode`: 可選的收件人正則列表和 `any`（預設）/ `all` 匹配模式，沿用來源正則的行為
>
> 域名、發件人和收件人條件需同時滿足，空條件不限制。正則不區分大小寫，匹配完整信封地址，而非 MIME 郵件頭。例如 `{"domains":["example.com"],"forward":"admin@example.com","recipientPatterns":["^[^@]*admin[^@]*@"]}` 可將收件地址包含 `admin` 的郵件轉發至站內管理員郵箱；原收件地址未註冊時，需關閉“禁止接收未知地址郵件”。既有拒收、轉發和刪除行為不變，無需資料庫遷移。
>
> 轉發正則最長 200 字元。仍應檢查正則是否存在高開銷回溯，長度限制本身無法防止 ReDoS。
>
> ```toml
> SUBDOMAIN_FORWARD_ADDRESS_LIST = """
> [
>     {"domains":[""],"forward":"xxx1@xxx.com"},
>     {"domains":["subdomain-1.domain.com","subdomain-2.domain.com"],"forward":"xxx2@xxx.com"},
>     {"domains":["example.com"],"forward":"admin@xxx.com","sourcePatterns":[".*@github.com",".*@gitlab.com"],"sourceMatchMode":"any"}
> ]
> """
> ```

## 其他變數

| 變數名                  | 型別      | 是否必填 | 說明                                                                                                                                                                              | 預設值/未配置時 | 示例    |
| ----------------------- | --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ------- |
| `ENABLE_ANOTHER_WORKER` | 文字/JSON | 否       | 是否開啟其他 Worker 處理郵件                                                                                                                                                      | `false`         | `true`  |
| `ANOTHER_WORKER_LIST`   | JSON      | 否       | - 其他 Worker 處理郵件的配置，可以配置多個其他 Worker <br/> - 透過關鍵詞篩選，呼叫對應繫結的 Worker 方法（預設方法名為 `rpcEmail`）<br/> - `keywords` 必填，否則 Worker 不會被觸發 | `[]` | 見下方 |

> [!NOTE]
> `ANOTHER_WORKER_LIST` 的配置示例
>
> ```toml
> #ANOTHER_WORKER_LIST ="""
> #[
> #    {
> #        "binding":"AUTH_INBOX",
> #        "method":"rpcEmail",
> #        "keywords":[
> #            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
> #            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
> #        ]
> #    }
> #]
> #
> ```
