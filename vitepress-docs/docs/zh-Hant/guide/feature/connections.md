# 連線與整合

## Webhook 與郵件篩選 {#webhooks-and-message-filters}

- 開啟 **郵箱 → Webhook 設定**，選用模板或填寫目標地址、HTTP 方法和請求體。
- 可用視覺化或 JSON 編輯器配置條件，選郵件檢查匹配結果，再測試通知並儲存。
- 管理員還可以配置全域性 Webhook 或郵箱白名單。

[欄位、運算子與模板](./webhook)

[![Webhook 模板與視覺化郵件篩選器](/screenshots/webhook-zh.webp)](/screenshots/webhook-zh.webp)

## Telegram {#telegram}

- 在 **管理後臺 → 電報機器人** 中連線 Bot，配置通知目標。
- 使用者可以繫結郵箱、在 Telegram 閱讀來信，站點配置小程式後也可直接開啟。

[Bot 配置、命令與小程式](./telegram)

[![Telegram 機器人連線與推送設定](/screenshots/telegram-zh.webp)](/screenshots/telegram-zh.webp)

## 郵件客戶端、API 與 AI Agent {#mail-clients-the-api-and-ai-agents}

| 接入方式 | 使用方法 |
| --- | --- |
| SMTP 和 IMAP | 部署代理，配置主機、埠和 TLS，再在郵件客戶端中新增郵箱。SMTP 用於發信，IMAP 用於讀信。[代理配置](./config-smtp-proxy) |
| 郵箱 API | [建立地址](./new-address-api)，用郵箱憑證[讀取郵件](./mail-api)或[傳送郵件](./send-mail-api)，使用完畢後可按需[刪除地址](./delete-address)。 |
| AI Agent | 在 **郵箱設定** 中開啟憑證面板，將 API 地址和郵箱憑證提供給內建 skill，即可讀取解析後的郵件或回覆。[Agent 配置](./agent-email) |

啟用 `ENABLE_AGENT_EMAIL_INFO` 後，憑證彈窗會顯示 AI Agent 接入說明。

[![AI Agent 配置與示例郵箱憑證](/screenshots/agent-zh.webp)](/screenshots/agent-zh.webp)

![郵件客戶端中的 IMAP 和 SMTP 賬戶設定](/feature/imap.png)

## 路由、解析與擴充套件 {#routing-parsing-and-extensions}

- 配置 [Cloudflare Email Routing](../email-routing)，讓來信到達 Worker。運營者可以在 [Worker 配置](../worker-vars) 中設定全域性轉發目標，或按域名、發件人及收件人匹配。
- Rust/WASM 解析 MIME 郵件與附件。需要獨立解析器的整合可參閱[解析 Worker 配置](./mail_parser_wasm_worker)。
- Webhook 處理完成後，還可透過 RPC 服務繫結將郵件交給其他 Worker。[使用其他 Worker 擴充套件](./another-worker-enhanced)
- 前端部署支援設定 Google Ads 和訪問統計。[配置 Google Ads](./google-ads) · [前端變數](../frontend-vars)

[![按域名、發件人和收件人匹配的轉發規則](/screenshots/forwarding-zh.webp)](/screenshots/forwarding-zh.webp)
