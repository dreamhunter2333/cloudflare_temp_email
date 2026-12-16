# cloudflare_temp_email_miuix_frontend

一个独立前后端分离的 [`cloudflare_temp_email`](https://github.com/dreamhunter2333/cloudflare_temp_email) 现代化三栏式 Web 客户端，融合 [**Miuix**](https://github.com/compose-miuix-ui/miuix) 视觉风格与 **MiSans** 界面字体，支持一键部署至 **Vercel**（推荐同源反代零跨域）或 **Cloudflare Pages / Workers**。

<img width="1273" height="611" alt="image" src="https://github.com/user-attachments/assets/9adf7a28-9458-4f4f-978c-83ed9eafa22b" />

<img width="1269" height="617" alt="image" src="https://github.com/user-attachments/assets/b18e59bd-8586-4f96-a4c8-54811b57bb62" />

## 核心特性

- **现代三栏式邮箱工作台**
  - 左侧可折叠导航栏：账号信息、邮箱切换器、快捷邮箱列表、深浅主题（浅色 / 深色 / 跟随系统）与语言切换（简体中文 / English）。
  - 中间邮件列表栏：即时搜索、全部/未读筛选、**30 秒倒计时自动刷新**（可手动暂停/开启）、**无限分页加载更多**（每页 50 封）。
  - 右侧邮件阅读器：安全 HTML 沙箱渲染（保留邮件自身原始字体）、纯文本切换、页面缩放（70%–150%）、全屏阅读、下载原始 `.eml`、点击复制 **邮件 ID**、AI 验证码提取与 AI 摘要/翻译。
- **单用户多邮箱管理与聚合收件箱**
  - 完整对接 `/user_api/*`：用户登录/注册、绑定/解绑/转移邮箱、**查看与复制地址凭证（JWT 与 `/?jwt=...` 快捷登录链接）**。
  - 左侧邮箱选择器支持切换至 **「全部邮箱（聚合收件箱）」**，直接在三栏界面汇总查看名下全部绑定邮箱的收件与已发送记录，回复/转发时自动获取对应收件邮箱凭证。
- **三栏式已发送视图 & 快捷回复/转发**
  - 「已发送」与收件箱保持一致的三栏阅读体验与分页加载。
  - 支持快捷回复与转发，自动填充收件人、主题与原文引用内容（注：当前默认 Worker 不会向外发邮件头写入 `In-Reply-To` / `References` 字段，邮件会话归并取决于后端配置）。
- **与前台外观统一的独立管理后台（`/admin`）**
  - 数据概览（收发统计与 7 日趋势图）、邮箱地址管理（新建、直接进入、查看/复制地址凭证、重置密码、删除）、**三栏式全部收件 / 未建地址邮件管理**、**三栏式全局发件箱与管理员发信**、发件额度管理、用户与角色管理、手动数据清理与服务端运行时配置查看。
- **前后端完全分离 & 零跨域反代**
  - 支持通过 `vercel.json` 将所有后端接口同源代理至源站（浏览器不产生跨域请求，也不暴露后端直连流量），或通过 `VITE_API_BASE` / 界面「偏好与邮箱设置」动态指定后端地址（兼容 `x-custom-auth` 站点密码）。

## 技术栈

- React 19 + TypeScript 5 + Vite 6
- `postal-mime`（客户端 MIME 与附件解析）+ `dompurify`（HTML 邮件安全清洗）
- `lucide-react` 图标库 + 小米 MiSans 界面字体

## 本地开发

在仓库根目录执行：

```bash
cd miuix_frontend

cp .env.example .env.local
# 在 .env.local 中填写你的后端 API 地址，例如：
# VITE_API_BASE=https://your-backend.example.com

npm install
npm run dev
```

生产构建与类型检查：

```bash
npm run typecheck
npm run build
```

## 部署指南

### 方式一：Vercel 部署（推荐，同源反向代理无跨域）

1. 编辑 `miuix_frontend/vercel.json`，将全部 `https://your-backend.example.com` 替换为你的 `cloudflare_temp_email` 后端地址：
   - `/open_api/:path*`
   - `/api/:path*`
   - `/user_api/:path*`
   - `/admin/:path+`（注意 `/admin` 与 `/admin/` 已指向 `/index.html` 供前端路由加载）
   - `/external/:path*`
   - `/redeem_api/:path*`
   - `/health_check`
2. 保持环境变量 `VITE_API_BASE` 为空，这样浏览器只会请求当前 Vercel 域名，由 Vercel 服务端透传回源。
3. **通过 Vercel 控制台导入部署**：请先暂存 `miuix_frontend/vercel.json`，再提交并推送（`git add miuix_frontend/vercel.json && git commit -m "chore: configure vercel backend proxy" && git push`）到你准备导入的远程仓库和分支（Vercel 控制台会基于远程提交构建），然后在控制台导入该仓库并将 **Root Directory** 设置为 `miuix_frontend`。
4. **或使用 Vercel CLI 部署**（CLI 会直接打包本地修改，无需暂存或推送到远程）：

```bash
cd miuix_frontend
npm i -g vercel
vercel --prod
```

### 方式二：Cloudflare Pages / Workers Static Assets

- **Cloudflare Pages**
  - Root directory：`miuix_frontend`
  - Build command：`npm run build`
  - Build output directory：`dist`
  - Environment variable：`VITE_API_BASE=https://your-backend.example.com`
  - 内置 `public/_redirects` 已配置 SPA 路由回退（后端需开启对应前端域名的 CORS 允许）。
- **Cloudflare Workers Static Assets**
  - 在 `miuix_frontend` 目录设置 `VITE_API_BASE` 后执行 `npm run build && npx wrangler deploy`（使用内置 `wrangler.jsonc`）。

## 环境变量说明

| 变量名 | 说明 | 默认值 |
| --- | --- | --- |
| `VITE_API_BASE` | 后端 API 根地址；使用 Vercel 同源反代时留空 | `""`（同源） |
| `VITE_APP_TITLE` | 可选，自定义浏览器标签页标题 | 后端站点标题或 `Miuix Mail` |

## 致谢

- 后端项目：[dreamhunter2333/cloudflare_temp_email](https://github.com/dreamhunter2333/cloudflare_temp_email)
- 设计灵感：[compose-miuix-ui/miuix](https://github.com/compose-miuix-ui/miuix)（Miuix / HyperOS 视觉语言）

## License

MIT
