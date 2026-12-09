# 透過 Github Actions 部署

::: warning 注意
目前只支援 worker 和 pages 的部署。
有問題請透過 `Github Issues` 反饋，感謝。

`worker.dev` 域名在中國無法訪問，請自定義域名
:::

## 部署步驟

### Fork 倉庫並啟用 Actions

- 在 GitHub fork 本倉庫
- 開啟倉庫的 `Actions` 頁面
- 找到 `Deploy Backend` 點選 `enable workflow` 啟用 `workflow`
- 如果需要前後端分離並直連 Worker, 找到 `Deploy Frontend` 點選 `enable workflow` 啟用 `workflow`
- 如果需要透過 Page Functions 轉發後端請求的 Pages 部署, 找到 `Deploy Frontend with page function` 點選 `enable workflow` 啟用 `workflow`

### 配置 Secrets

然後在倉庫頁面 `Settings` -> `Secrets and variables` -> `Actions` -> `Repository secrets`, 新增以下 `secrets`:

- 公共 `secrets`

   | 名稱                    | 說明                                                                                                            |
   | ----------------------- | --------------------------------------------------------------------------------------------------------------- |
   | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare 賬戶 ID, [參考文件](https://developers.cloudflare.com/workers/wrangler/ci-cd/#cloudflare-account-id) |
   | `CLOUDFLARE_API_TOKEN`  | Cloudflare API Token, [參考文件](https://developers.cloudflare.com/workers/wrangler/ci-cd/#api-token)           |
   | `UPSTREAM_SYNC_TOKEN`  | (可選) 僅用於 `Upstream Sync`。使用僅授權自己 Fork 的 Fine-grained PAT，授予 `Contents: Read and write` 和 `Workflows: Read and write`；未配置時使用預設 `GITHUB_TOKEN`，詳見[自動更新配置](./auto-update.md) |

- worker 後端 `secrets`

   | 名稱                           | 說明                                                                                                                                    |
   | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
   | `BACKEND_TOML`                 | 後端配置檔案，[參考此處](/zh-Hant/guide/cli/worker.html#修改-wrangler-toml-配置檔案)                                                         |
   | `DEBUG_MODE`                   | (可選) 是否開啟除錯模式，配置為 `true` 開啟, 預設 worker 部署日誌不會輸出到 Github Actions 頁面，開啟後會輸出                           |
   | `BACKEND_USE_MAIL_WASM_PARSER` | (可選) 是否使用 wasm 解析郵件，配置為 `true` 開啟, 功能參考 [配置 worker 使用 wasm 解析郵件](/zh-Hant/guide/feature/mail_parser_wasm_worker) |
   | `USE_WORKER_ASSETS`            | (可選) 部署帶有前端資源的 Worker, 配置為 `true` 開啟                                                                                    |

只要對應的 Secret 非空，後端工作流就會啟用 `BACKEND_USE_MAIL_WASM_PARSER` 或 `USE_WORKER_ASSETS`。關閉時請刪除或留空對應的 Secret。

- pages 前端 `secrets`

   > [!warning] 注意
   > 如果選擇部署帶有前端資源的 Worker, 則無須配置這些 `secrets`

   | 名稱               | 說明                                                                                                                                                                                      |
   | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `FRONTEND_ENV`     | `Deploy Frontend` workflow 使用的前端配置檔案，請複製 `frontend/.env.example` 的內容，並參考 [前端變數說明](/zh-Hant/guide/frontend-vars) 修改 |
   | `FRONTEND_NAME`    | 你在 Cloudflare Pages 建立的專案名稱，可透過 [使用者介面](https://temp-mail-docs.awsl.uk/zh/guide/ui/pages.html) 或者 [命令列](https://temp-mail-docs.awsl.uk/zh/guide/cli/pages.html) 建立 |
   | `FRONTEND_BRANCH`  | (可選) pages 部署的分支，可不配置，預設 `production`                                                                                                                                      |
   | `PAGE_TOML`        | (可選) 僅供 `Deploy Frontend with page function` workflow 使用。透過 page functions 轉發後端請求時需要配置，請複製 `pages/wrangler.toml` 的內容，並根據實際情況修改 `service` 欄位為你的 worker 後端名稱。這個 workflow 會以 Pages 模式構建前端並走同域請求，因此不會讀取 `FRONTEND_ENV` |
   | `TG_FRONTEND_NAME` | (可選) 你在 Cloudflare Pages 建立的專案名稱，同 `FRONTEND_NAME`，如果需要 Telegram Mini App 功能，請填寫                                                                                  |

請將 `PAGE_TOML` 頂層的 `name` 設定為 Cloudflare Pages 專案名，將 `service` 設定為 Worker 名稱。

### 部署

- 開啟倉庫的 `Actions` 頁面
- 找到 `Deploy Backend` 點選 `Run workflow` 選擇分支手動部署
- 如果需要前後端分離並直連 Worker, 找到 `Deploy Frontend`，點選 `Run workflow` 選擇分支手動部署
- 如果需要透過 Page Functions 轉發後端請求的 Pages 部署, 找到 `Deploy Frontend with page function`，點選 `Run workflow` 手動部署

測試收件前，請開啟郵件路由並將 Catch-all 規則指向已部署的 Worker。[配置郵件路由](../email-routing)

### 自動更新與 Page Functions 轉發

如果你既想透過 `Upstream Sync` 自動更新，又想讓 Pages 透過 Page Functions 轉發後端請求，請使用 `Deploy Frontend with page function` workflow，而不是 `Deploy Frontend`。

- 先啟用 `Upstream Sync`、`Deploy Backend` 和 `Deploy Frontend with page function`
- 在倉庫 `Secrets` 中配置 `PAGE_TOML`，內容複製 `pages/wrangler.toml`
- 將 `PAGE_TOML` 裡的 `service` 改成你的 Worker 後端名稱
- 這個 workflow 會執行 `pnpm build:pages`，前端走同域請求，不讀取 `FRONTEND_ENV`
- 每次 `Upstream Sync` 完成後，如果 `PAGE_TOML` 已配置，`Deploy Frontend with page function` 會自動部署前端

## 如何配置自動更新

1. 開啟倉庫的 `Actions` 頁面，找到 `Upstream Sync`，點選 `enable workflow` 啟用 `workflow`
2. 如果 `Upstream Sync` 失敗，在倉庫主頁用 `Sync fork` 手動同步，然後從 `Actions` 手動執行後端和你正在使用的前端部署工作流程。手動同步本身不會觸發依賴 `Upstream Sync` 成功的部署。

（可選）配置 `UPSTREAM_SYNC_TOKEN` 可自動同步包含 workflow 變更的提交；未配置時仍使用預設 Token。所需許可權和配置步驟見[自動更新配置](./auto-update.md)。
