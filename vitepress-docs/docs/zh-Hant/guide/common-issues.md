# 常見問題 (FAQ)

> [!NOTE] 注意
> 如果你的問題沒有在這裡找到解決方案，請到 `Github Issues` 中搜尋或者提問, 或者到 Telegram 群組中提問。

## 通用

| 問題                                               | 解決方案                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------- |
| 使用 Cloudflare Workers 給已認證的轉發郵箱傳送郵件 | 使用 cf 的 API 進行傳送，只支援繫結到 CF 上的收件地址，即 CF EMAIL 轉發目的地址 |
| 繫結多個域名                                       | 每個域名都需要設定 email 轉發到 worker                                          |
| 子域名收不到郵件                                   | 參閱[郵件路由](./email-routing)中的固定與隨機子域名配置。Catch-all 適用於根域名。 |
| 重新建立以前用過的郵箱提示地址已存在 | 這個地址可能在過期釋放或解綁後已經被其他使用者重新建立或繫結，普通使用者不能直接搶回。若你有 admin 許可權，可以在 admin 地址列表中找到該地址並獲取郵箱地址憑據，然後用憑據重新繫結到目標使用者 |

## Worker 相關

| 問題                                                               | 解決方案                                                                    |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Uncaught Error: No such module "path". imported from "worker.js"` | [參考](/zh-Hant/guide/ui/worker)                                                 |
| `No such module "node:stream". imported from "worker.js"`          | [參考](/zh-Hant/guide/ui/worker)                                                 |
| `二级域名无法发送邮件`                                             | [參考](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515) |
| `Failed to send verify code: No balance`                           | admin 後臺設定無限制郵件或者發件許可權頁面增加額度                            |
| `GitHub OAuth 无法获取到邮箱` / `[400]: 从 Oauth2 提供商获取用户邮箱失败` | GitHub 模板會從 `https://api.github.com/user` 的 `email` 欄位讀取郵箱。GitHub 賬號如果隱藏公開郵箱，該欄位會是 `null`。可以在 GitHub 個人資料中選擇 `Public email`，或把 `User Info URL` 改為 `https://api.github.com/user/emails`、`User Email Key` 改為 `$[?(@.primary==true)].email`、`Scope` 改為 `user:email` |
| 頁面初始化時報 `Cannot read properties of undefined (reading 'map')` | 先看 `/open_api/settings` 返回是否正常。如果是 Worker 直連部署，通常是 worker 變數沒有設定成功，請檢查 `DOMAINS`、`ADMIN_PASSWORDS` 等 JSON 格式變數是否正確配置；如果是 Pages 前端部署並且請求打到了錯誤地址，則繼續看下方 Pages 相關排障 |
| 後端 Worker 頁面開啟是 `OK`，但前端所有請求都是 `Network Error` | 先在瀏覽器無痕模式開啟前端，排除舊前端包快取。再確認 Cloudflare 沒有對 API 域名開啟 Under Attack、Bot Fight、Managed Challenge 等需要瀏覽器挑戰的安全策略；這些挑戰會攔截 XHR/API 請求並表現為 `Network Error` |
| 郵件突然收不到，刪除幾封郵件後恢復，Worker 日誌出現 `D1_ERROR: Exceeded maximum DB size` | D1 單資料庫達到容量上限後無法繼續寫入 `raw_mails`。請清理舊郵件、開啟 admin 後臺自動清理，並確認 Worker 的 `Settings -> Trigger Events -> Cron Triggers` 已新增定時觸發器，否則後臺清理配置不會自動執行 |

## Pages 相關

| 問題            | 解決方案                                 |
| --------------- | ---------------------------------------- |
| `Network Error` | 先使用無痕模式或者清空瀏覽器快取、DNS 快取；再開啟瀏覽器 DevTools 的 Network 面板確認失敗請求的實際 URL、狀態碼和響應內容 |
| Pages 部署後頁面報 `map` 錯誤，或 `/admin/users`、`/admin/new_address` 等介面返回 `405 Method Not Allowed` | 通常是前端後端地址配置錯誤。請檢查 `VITE_API_BASE`、UI 頁面生成 zip 時填寫的地址或 `FRONTEND_ENV`：前後端分離直連 Worker 時，應填寫後端 Worker API 根地址，並且以 `https://` 開頭、末尾不要帶 `/`；如果使用 `PAGE_TOML` 透過 Page Functions 反代後端，則可保持 `VITE_API_BASE` 為空走同域請求。詳見 [Pages 前端部署](/zh-Hant/guide/ui/pages) |
| 重新整理頁面或直接訪問 `/admin`、`/user` 返回 404 | 檢查上傳包根目錄是否有 `404.html`。若路徑沒有對應資源或自定義 404 頁面，Pages 會回退到 `index.html`。[Pages 前端部署](./ui/pages) |
| 管理員登入後報 `Network Error`，請求為 `/open_api/admin_login` | 檢查前端生成 zip 時填寫的後端 API 根地址是否就是 Worker 域名，不要填 Pages 域名、不要帶 `/admin` 或 `/api`、不要帶結尾 `/`。同時確認請求響應不是 Cloudflare 安全挑戰頁 |

## 傳送郵件相關

| 問題            | 解決方案                                 |
| --------------- | ---------------------------------------- |
| 設定了 `DEFAULT_SEND_BALANCE` 但仍提示 `No balance` | 先重新整理前端設定頁或重試傳送。當 `DEFAULT_SEND_BALANCE > 0` 時，系統只會為**尚無 `address_sender` 記錄**的地址自動初始化預設額度；已有記錄（包括歷史 `balance = 0 且 enabled = 0` 的行、管理員禁用或手動設定的行）不會被 runtime 修改，需要管理員在後臺手動啟用並設定餘額。也可以將地址加入「無限制傳送地址列表」或配置 `NO_LIMIT_SEND_ROLE` |
| 提示 `请先为此域名启用 resend 或 smtp` | 需要先配置 `RESEND_TOKEN` 或 `SMTP_CONFIG`，詳見 [配置傳送郵件](/zh-Hant/guide/config-send-mail) |
| `SMTP_CONFIG` 配置了但傳送失敗 | 請確認 JSON 中的 key 是**你自己的發信域名**（如 `your-domain.com`），不要直接複製示例 key。詳見 [配置傳送郵件](/zh-Hant/guide/config-send-mail#使用-smtp-傳送郵件) |

## 郵件客戶端相關

| 問題            | 解決方案                                 |
| --------------- | ---------------------------------------- |
| 設定了 `ENABLE_ADDRESS_PASSWORD` 但 Foxmail/Outlook 等客戶端無法登入 | `ENABLE_ADDRESS_PASSWORD` 只是開啟「地址密碼登入」Web 介面，**不等於**提供標準 IMAP/SMTP 服務。要使用郵件客戶端收發郵件，需要額外部署 [SMTP/IMAP 代理服務](/zh-Hant/guide/feature/config-smtp-proxy) |

## Telegram Bot

| 問題                                                           | 解決方案                                           |
| -------------------------------------------------------------- | -------------------------------------------------- |
| `Telgram Bot获取邮件失败：400：Bad Request:BUTTON_URL_INVALID` | tg mini app 的 URL 填寫錯誤，需要填寫 pages 的 URL |
| `Telegram bot bind error: bind adress count reach the limit`   | 需要設定 worker 變數 `TG_MAX_ADDRESS`              |

## Github Actions

| 問題                                       | 解決方案                                                                          |
| ------------------------------------------ | --------------------------------------------------------------------------------- |
| `Upstream Sync` 報錯 `workflow scope or permission to merge` | Token 缺少同步 workflow 檔案所需的許可權。可配置 `UPSTREAM_SYNC_TOKEN`，授予自己 Fork 的 `Contents: Read and write` 和 `Workflows: Read and write`，步驟見[自動更新配置](/zh-Hant/guide/actions/auto-update)；也可在倉庫主頁點選 `Sync fork` 手動同步 |
| Github Action部署後，cf裡始終是preview分支 | 到 cf pages 頁面的設定中確認 前端的分支 和 Github Action 的 前端部署分支 是否相同 |
| 想用 GitHub Actions 自動更新，同時透過 Page Functions 轉發後端請求 | 啟用 `Deploy Frontend with page function` workflow，並配置 `PAGE_TOML` secret；`PAGE_TOML` 複製 `pages/wrangler.toml` 內容後把 `service` 改成你的 Worker 後端名稱。這個 workflow 走同域請求，不需要 `FRONTEND_ENV` |
