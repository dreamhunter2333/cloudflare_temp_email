# 快速開始

## 使用 AI Agent 部署 {#deploy-with-an-ai-agent}

把下面這段話複製給你的 AI Agent：

```text
請依照官方部署指南幫我部署 dreamhunter2333/cloudflare_temp_email：
https://temp-mail-docs.awsl.uk/zh-Hant/guide/quick-start
先確認我的 Cloudflare 帳號、收件網域，以及這是全新部署還是升級。
列出部署計畫與會變更的資源，等我確認後再執行。不要在聊天或 Git 提交中揭露金鑰。
部署後驗證前端與後端，並把存取網址傳給我。
```

## 開始之前

> [!IMPORTANT] 必須先準備一個域名
> 本專案依賴 Cloudflare Email Routing 接收郵件，**域名是部署前提條件**。
> 開啟 Cloudflare Email Routing，配置所需 DNS 記錄。部署 Worker 後，將郵件路由指向它。根域名和子域名的配置方式參見[郵件路由](./email-routing)。
> 詳細配置見 [Cloudflare Email Routing](/zh-Hant/guide/email-routing)。

需要 `良好的网络环境` 和 `cloudflare 账号`， 開啟 [cloudflare控制檯](https://dash.cloudflare.com/)

請選擇下面三種方式之一進行部署

- [透過命令列部署](/zh-Hant/guide/cli/pre-requisite)
- [透過使用者介面部署](/zh-Hant/guide/ui/d1)
- [透過Github Actions 部署](/zh-Hant/guide/actions/pre-requisite)

### 也可以參考網友提供的詳細的小白教程

- [【教程】小白也能看懂的自建Cloudflare臨時郵箱教程（域名郵箱）](https://linux.do/t/topic/316819/1)

## 升級流程

首先確認當前的版本，然後訪問 [Release 頁面](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) 和 [CHANGELOG 頁面](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.ZH-CN.md) 中找到當前的版本

> [!WARNING] 注意
> 需要注意 `Breaking Changes` 是必須進行 `数据库 sql 执行` 或者 `变量配置` 的

然後檢視從當前版本往後的所有更改，需要注意 `Breaking Changes` 是必須進行 `数据库 sql 执行` 或者 `变量配置` 的, 其他的功能更新按需配置即可

然後參考下面的文件使用 `CLI` 或者 `UI` 覆蓋部署之前的 `worker` 和 `pages` 即可

升級不是修改 Cloudflare 控制檯裡已經執行的舊程式碼，而是用新版本產物重新覆蓋部署：

- 若使用網頁介面部署，從最新版本下載與現有部署相同的發佈產物：標準版使用 `worker.js` 和 `frontend.zip`；WASM 解析版使用 `worker-with-wasm-mail-parser.zip`，Telegram Mini App 使用 `telegram-frontend.zip`。按原部署方式更新。
- 如果使用 GitHub Actions 部署，請先同步 fork 倉庫，再重新執行對應 workflow。
- 如果 changelog 標註了資料庫變更，請在 admin 後臺的 `快速设置 -> 数据库` 執行升級，或按 D1 文件執行對應 SQL。
- 升級後如果前端仍顯示舊錯誤，請用無痕視窗測試或清理瀏覽器快取，避免繼續載入舊前端資源。

### CLI 部署

- [命令列更新 d1](/zh-Hant/guide/cli/d1)
- [命令列部署 worker](/zh-Hant/guide/cli/worker)
- [命令列部署 pages](/zh-Hant/guide/cli/pages)

### UI 部署

- [使用者介面更新 d1](/zh-Hant/guide/ui/d1)
- [使用者介面部署 worker](/zh-Hant/guide/ui/worker)
- [使用者介面部署 pages](/zh-Hant/guide/ui/pages)

### Github Actions 部署

- [Github Actions 部署如何配置自動更新](/zh-Hant/guide/actions/auto-update)
