# 配置 Telegram Bot

試用地址：[@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning 注意
worker 預設的 `worker.dev` 域名的證書是不被 telegram 支援的，配置 Telegram Bot 請使用自定義域名
:::

> [!NOTE]
> 如果要使用 Telegram Bot, 請先繫結 `KV`
>
> 如果不需要 Telegram Bot, 可跳過此步驟
>
> 如果你想 Telegram 的解析郵件能力更強，參考 [配置 worker 使用 wasm 解析郵件](./mail_parser_wasm_worker)

## Telegram Bot 配置

請先建立一個 Telegram Bot，然後獲取 `token`，然後執行下面的命令，將 `token` 新增到 secrets 中

> [!NOTE]
> 如果你覺得麻煩，也可以直接明文放在 `wrangler.toml` 中 `[vars]` 下面，但是不推薦這樣做

如果你是透過 UI 部署的，可以在 Cloudflare 的 UI 介面中新增到 `Variables and Secrets` 下面

```bash
# 切换到 worker 目录
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### Webhook 請求校驗 {#webhook-authentication}

將獨立的 `TELEGRAM_WEBHOOK_SECRET` 儲存為 Worker Secret。金鑰長度為 1–256 個字元，只允許英文字母、數字、下劃線和連字元，可以用 32 位元組隨機值的十六進位制表示。新 Bot 先配置金鑰，再點選 **初始化**。

未設定此 Secret 或值為空字串時，已有 Bot 按原流程執行。要啟用校驗，請設定 Worker Secret，再點選 **初始化**。也可以先透過 Telegram 的 `setWebhook` 用同一個 `secret_token` 重新註冊現有 URL，再設定 Worker Secret。請保留待推送訊息，不設定 `drop_pending_updates`。切換期間，金鑰缺失或不匹配的推送可能收到 HTTP 401。Telegram 會重試失敗的推送，未送達的更新最多保留 24 小時。

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## Bot

- 可設定白名單使用者
- 點選`初始化`即可完成配置。
- 點選`查看状态`，可以檢視當前配置的狀態。

![telegram](/feature/telegram.png)

## 語言切換功能

> [!NOTE]
> 此功能從 v1.2.0 版本開始支援

輸入 `/lang <語言代碼>` 選擇語言。可用的語言代碼：`zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`。

### 啟用語言切換

需要在 worker 變數中配置 `TG_ALLOW_USER_LANG = true` 才能啟用此功能。

### 使用方法

- `/lang zh` - 切換為中文
- `/lang en` - 切換為英文
- `/lang` - 檢視當前語言設定

語言偏好會儲存到 KV 中，每個使用者可以獨立設定。

## 每使用者郵件推送

Telegram Bot 支援 **每使用者獨立推送**，使用者繫結地址後，該地址收到的郵件會自動推送給對應使用者。

### 使用者操作流程

1. 在 Telegram 中找到你部署的 Bot
2. 使用 `/new [name@domain]` 建立新郵箱地址，或使用 `/bind <credential>` 繫結已有地址
3. 繫結後，該地址收到郵件時會 **自動推送通知給你**
4. 使用 `/address` 檢視已繫結的地址列表
5. 使用 `/unbind <address>` 解綁地址

> [!TIP]
> 每個使用者最多可繫結 `TG_MAX_ADDRESS`（預設 5）個地址

### 全域性推送

管理員可以在後臺 `设置` -> `Telegram` 頁面開啟 **全域性郵件推送**，將所有郵件推送給指定的 Telegram 使用者 ID 列表。

- `enableGlobalMailPush`: 是否開啟全域性推送
- `globalMailPushList`: 接收全域性推送的 Telegram 使用者 ID 列表

> [!NOTE]
> 全域性推送和每使用者推送可以同時生效。如果某地址已繫結使用者，同時該使用者也在全域性推送列表中，則會收到兩條通知。

### 附件推送

> [!NOTE]
> 此功能從 v1.5.0 版本開始支援

設定 `ENABLE_TG_PUSH_ATTACHMENT = true` 後，符合大小限制的附件會以群組傳送到 Telegram。使用中的群組傳送介面需要至少兩個附件，只有一個附件的信件或最後一批僅剩一個的附件目前不會送出。

- 單個附件大小限制 50MB（Telegram Bot API 限制），超過的附件會被跳過
- 多附件透過 `sendMediaGroup` 批次傳送，每批最多 6 個
- 第一個附件會附帶郵件發件人和主題資訊作為 caption

## Mini App

可以透過命令列部署，或者 UI 介面部署

### UI 部署

修改下方的 `telegram-frontend.zip` 後，參照 [Pages 控制檯上傳步驟](/zh-Hant/guide/ui/pages) 部署該壓縮包。

> [!NOTE]
> 從這裡下載 zip, [telegram-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip)
>
> 修改壓縮包裡面的 index-xxx.js 檔案 ，xx 是隨機的字串
>
> 搜尋 `https://temp-email-api.xxx.xxx` ，替換成你worker 的域名，然後部署新的zip檔案

### 命令列部署

```bash
cd frontend
pnpm install
```

首次部署時，從 `.env.example` 建立 `frontend` 中的 `.env.prod`。請選擇適合當前終端的命令。

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

構建前編輯 `.env.prod`，設定 `VITE_IS_TELEGRAM=true`，並將示例 `VITE_API_BASE` 替換為已部署 Worker 的 HTTPS 地址，末尾不加斜槓。

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

將 `YOUR_TELEGRAM_PAGES_PROJECT` 替換為小程式專用的 Pages 專案名。 將小程式專用 Pages 專案的生產分支設為 `production`。下面兩種部署命令都指向該分支。

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> Windows 使用者請注意：`npm scripts` 中的 `VITE_IS_TELEGRAM=true` 內聯環境變數寫法在 Windows 上不生效。
> 請在 `.env.prod` 檔案中手動設定 `VITE_IS_TELEGRAM=true`，然後使用普通的 build 命令代替：
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- 部署完成後，請在 admin 後臺的 `设置` -> `电报小程序` 頁面 `电报小程序 URL` 中填寫網頁 URL。
- 請在 `@BotFather` 處執行 `/setmenubutton`，然後輸入你的網頁地址，設定左下角的 `Open App` 按鈕。
- 請在 `@BotFather` 處執行 `/newapp` 新建 app 來註冊 mini app。
