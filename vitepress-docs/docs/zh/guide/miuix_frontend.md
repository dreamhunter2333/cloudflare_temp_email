# Miuix 三栏邮箱

Miuix 把邮箱导航、邮件列表和正文放在同一屏，支持聚合收件箱和独立管理页（`/admin`）。界面支持简体中文和英文。

[![Miuix 三栏邮箱](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

复用现有 Worker，或按[快速开始](./quick-start)部署后端。在 Cloudflare Pages 新建项目并导入仓库，填写以下配置：

- 根目录：`miuix_frontend`
- 构建命令：`npm run build`
- 输出目录：`dist`
- 环境变量：`VITE_API_BASE=https://your-backend.example.com`

将示例地址替换为后端的 HTTPS 地址（不含 `/api`）。部署后，在浏览器开发者工具中打开“网络”面板，刷新首页，确认发往后端的 `/open_api/settings` 请求返回 HTTP 200 和 JSON 数据。
