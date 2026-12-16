# Cloudflare Pages 前端

你也可以試試社群開發的 [Miuix 三欄前端](../miuix_frontend)。

> [!warning] 注意
> 下面幾種方式選擇一種即可

在倉庫根目錄執行所選的 Pages 部署方式。

## 部署帶有前端資源的 Worker

如將前端資源隨 Worker 部署，請從完整的[部署 Worker 指南](./worker)開始，完成其中的可選前端構建後，回到 `worker` 目錄執行部署。

## 前後端分離部署

> [!NOTE] SPA
> 當請求路徑（例如 `/admin`）沒有匹配的靜態資源或自定義 404 頁面時，Pages 會回退到根目錄的 `index.html`。根目錄存在 `404.html` 時不會回退。 [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

第一次部署會提示建立專案, `production` 分支請填寫 `production`

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

修改 `.env.prod` 檔案

將 `VITE_API_BASE` 修改為上一步建立的 `worker` 的 `url`, 不要在末尾加 `/`

例如: `VITE_API_BASE=https://xxx.xxx.workers.dev`

使用 `VITE_DEFAULT_LANG` 設定前端預設語言。可用的語言代碼：`zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`。未設定或值無效時使用 `zh`。

例如: `VITE_DEFAULT_LANG=en`

其他配置項請檢視 [前端變數說明](/zh-Hant/guide/frontend-vars)。

```bash
pnpm build --emptyOutDir
# 第一次部署会提示创建项目, production 分支请填写 production
pnpm run deploy
```

部署完成之後你可以在 Cloudflare 控制檯看到你的專案, 可以為 `pages` 配置自定義域名

![pages](/readme_assets/pages.png)

## 透過 page functions 轉發後端請求

從 page functions 轉發請求到 worker 後端, 可以獲取更快的響應速度

第一次部署會提示建立專案, `production` 分支請填寫 `production`

如果後端 Worker 不叫 `cloudflare_temp_email`，請將 `pages/wrangler.toml` 的 `service` 設為實際的名稱。若要部署至現有 Pages 專案，也請將 `name` 設為該專案名稱，或在部署命令中傳入 `--project-name <專案名稱>`。

如需設定預設語言，在 `frontend/.env.pages.local` 中新增 `VITE_DEFAULT_LANG=en`。同域請求不需要設定 `VITE_API_BASE`，其他配置項請檢視 [前端變數說明](/zh-Hant/guide/frontend-vars)。

```bash
cd frontend
pnpm install
# 如果你要启用 Cloudflare Zero Trust, 需要使用 pnpm build:pages:nopwa 来禁用缓存
pnpm build:pages
cd ../pages
pnpm run deploy
```
