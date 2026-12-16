# Cloudflare Pages 前端

你也可以试试社区开发的 [Miuix 三栏前端](../miuix_frontend)。

> [!warning] 注意
> 下面几种方式选择一种即可

在仓库根目录执行所选的 Pages 部署方式。

## 部署带有前端资源的 Worker

如将前端资源随 Worker 部署，请从完整的[部署 Worker 指南](./worker)开始，完成其中的可选前端构建后，回到 `worker` 目录执行部署。

## 前后端分离部署

> [!NOTE] SPA
> 当请求路径（例如 `/admin`）没有匹配的静态资源或自定义 404 页面时，Pages 会回退到根目录的 `index.html`。根目录存在 `404.html` 时不会回退。 [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

第一次部署会提示创建项目, `production` 分支请填写 `production`

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

修改 `.env.prod` 文件

将 `VITE_API_BASE` 修改为上一步创建的 `worker` 的 `url`, 不要在末尾加 `/`

例如: `VITE_API_BASE=https://xxx.xxx.workers.dev`

可通过 `VITE_DEFAULT_LANG` 设置前端默认语言，支持 `zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`，未配置或配置无效时使用 `zh`。

例如: `VITE_DEFAULT_LANG=en`

其他配置项请查看 [前端变量说明](/zh/guide/frontend-vars)。

```bash
pnpm build --emptyOutDir
# 第一次部署会提示创建项目, production 分支请填写 production
pnpm run deploy
```

部署完成之后你可以在 Cloudflare 控制台看到你的项目, 可以为 `pages` 配置自定义域名

![pages](/readme_assets/pages.png)

## 通过 page functions 转发后端请求

从 page functions 转发请求到 worker 后端, 可以获取更快的响应速度

第一次部署会提示创建项目, `production` 分支请填写 `production`

如果你的 worker 后端 名称不为 `cloudflare_temp_email` 请修改 `pages/wrangler.toml`

如需设置默认语言，在 `frontend/.env.pages.local` 中添加 `VITE_DEFAULT_LANG=en`。同域请求不需要设置 `VITE_API_BASE`，其他配置项请查看 [前端变量说明](/zh/guide/frontend-vars)。

```bash
cd frontend
pnpm install
# 如果你要启用 Cloudflare Zero Trust, 需要使用 pnpm build:pages:nopwa 来禁用缓存
pnpm build:pages
cd ../pages
pnpm run deploy
```
