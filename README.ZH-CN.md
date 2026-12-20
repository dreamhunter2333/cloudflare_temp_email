<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare 临时邮箱 - 免费搭建临时邮件服务

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/zh/" target="_blank">
    <img alt="docs" src="https://img.shields.io/badge/docs-grey?logo=vitepress">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest" target="_blank">
    <img alt="GitHub release" src="https://img.shields.io/github/v/release/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/LICENSE" target="_blank">
    <img alt="MIT License" src="https://img.shields.io/github/license/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/graphs/contributors" target="_blank">
   <img alt="GitHub contributors" src="https://img.shields.io/github/contributors/dreamhunter2333/cloudflare_temp_email">
  </a>
  <img alt="GitHub top language" src="https://img.shields.io/github/languages/top/dreamhunter2333/cloudflare_temp_email">
  <img alt="GitHub commit" src="https://img.shields.io/github/last-commit/dreamhunter2333/cloudflare_temp_email">
</p>

<p align="center">
  <a href="https://hellogithub.com/repository/2ccc64bb1ba346b480625f584aa19eb1" target="_blank">
    <img src="https://abroad.hellogithub.com/v1/widgets/recommend.svg?rid=2ccc64bb1ba346b480625f584aa19eb1&claim_uid=FxNypXK7UQ9OECT" alt="Featured｜HelloGitHub" height="30"/>
  </a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <strong>简体中文</strong> |
  <a href="docs/readme/README.JA.md">日本語</a> |
  <a href="docs/readme/README.ES.md">Español</a> |
  <a href="docs/readme/README.PT-BR.md">Português (Brasil)</a> |
  <a href="docs/readme/README.DE.md">Deutsch</a> |
  <a href="docs/readme/README.AR.md">العربية</a> |
  <a href="docs/readme/README.ZH-HANT.md">繁體中文</a> |
  <a href="docs/readme/README.FR.md">Français</a> |
  <a href="docs/readme/README.RU.md">Русский</a> |
  <a href="docs/readme/README.IT.md">Italiano</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/zh/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#zh-guide"><img src="docs/assets/readme/buttons.svg#zh-guide" width="101" height="36" alt="部署指南"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#zh-demo"><img src="docs/assets/readme/buttons.svg#zh-demo" width="101" height="36" alt="在线体验"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#zh-telegram"><img src="docs/assets/readme/buttons.svg#zh-telegram" width="135" height="36" alt="Telegram 社群"></picture></a>
</p>

> 本项目仅供学习和个人用途，请勿将其用于任何违法行为，否则后果自负。

**一个功能完整的临时邮箱服务！**

- **自建邮箱** - 基于 Cloudflare Workers，用自己的域名搭建临时邮箱
- **邮件收发** - 支持收发带附件的邮件，可通过 SMTP 发件、IMAP 收件
- **[Telegram Bot](https://temp-mail-docs.awsl.uk/zh/guide/feature/telegram)** - 在 Telegram 中管理邮箱、查看邮件，支持新邮件自动推送
- **完全免费** - 基于 Cloudflare 免费服务构建，零成本运行
- **高性能** - Rust WASM 邮件解析，响应速度极快
- **现代化界面** - 响应式设计，支持多语言，操作简便
- **地址密码** - 支持为邮箱地址设置独立密码，增强安全性
- **Agent 友好** - 内置邮箱 [`skill`](skills/cf-temp-mail-agent-mail/SKILL.md)，方便 AI agent 使用邮箱
- **移动端管理** - 社区客户端 [CloudMail](https://github.com/Lur1N77777/CloudMail)，支持 Android 管理后台和邮箱管理

<details>
<summary>Star History</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary>目录</summary>

- [Cloudflare 临时邮箱 - 免费搭建临时邮件服务](#cloudflare-临时邮箱---免费搭建临时邮件服务)
  - [部署文档 - 快速开始](#部署文档---快速开始)
  - [在线体验](#在线体验)
  - [核心功能](#核心功能)
  - [技术架构](#技术架构)
  - [更新日志](#更新日志)

</details>

## 部署文档 - 快速开始

### 使用 AI Agent 部署

把下面这段话复制给你的 AI Agent：

```text
请按指南部署 Cloudflare 临时邮箱：先列出准备事项，完成后给我前端和 API 地址及验证结果。
https://temp-mail-docs.awsl.uk/zh/guide/quick-start
```

<p>
  <a href="https://temp-mail-docs.awsl.uk/zh/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#zh-terminal"><img src="docs/assets/readme/buttons.svg#zh-terminal" width="140" height="36" alt="使用命令行部署"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/zh/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#zh-cloudflare"><img src="docs/assets/readme/buttons.svg#zh-cloudflare" width="211" height="36" alt="使用 Cloudflare 控制台部署"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/zh/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#zh-github-actions"><img src="docs/assets/readme/buttons.svg#zh-github-actions" width="199" height="36" alt="使用 GitHub Actions 部署"></picture></a>
</p>

[部署文档](https://temp-mail-docs.awsl.uk/zh/) | [功能介绍](https://temp-mail-docs.awsl.uk/zh/guide/features/overview)

## 在线体验

立即体验 → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![简体中文收件箱和示例邮件](vitepress-docs/docs/public/screenshots/inbox-zh.webp)

<details>
<summary>服务状态监控</summary>

[查看服务状态详情](https://uptime.aks.awsl.icu/status/temp-email)

| 服务 | 监控 |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![Deploy Backend Production](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![服务状态](https://uptime.aks.awsl.icu/api/badge/10/status) ![可用率](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![延迟](https://uptime.aks.awsl.icu/api/badge/10/ping) ![平均响应时间](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![TLS 证书到期时间](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![响应时间](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![Deploy Frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![服务状态](https://uptime.aks.awsl.icu/api/badge/12/status) ![可用率](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![延迟](https://uptime.aks.awsl.icu/api/badge/12/ping) ![平均响应时间](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![TLS 证书到期时间](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![响应时间](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## 核心功能

- **邮件收发** · 搜索、转发和发送带附件的邮件，支持 AI 提取验证码、摘要和翻译。
- **邮箱与账号** · 用自己的域名创建邮箱，设置邮箱密码，并通过 OAuth2 或通行密钥登录账号、绑定邮箱。
- **管理后台** · 配置角色、发信权限、反垃圾规则和定时清理。
- **集成** · 支持 SMTP、IMAP、Telegram、Webhook、S3 兼容存储和 AI Agent。
- 前端界面和 Worker API 提示均支持 11 种语言：英语、简体中文、繁体中文、日语、西班牙语、巴西葡萄牙语、德语、阿拉伯语、法语、俄语和意大利语。
- 请求不支持的语言代码时，Worker API 返回英语提示。

[完整功能清单](docs/features/FEATURES.ZH-CN.md) · [功能图解](https://temp-mail-docs.awsl.uk/zh/guide/features/overview)

## 技术架构

- **网页界面** — 收件箱和管理后台使用 Vue 3、Vite 与 TypeScript，部署在 Cloudflare Pages。Pages Functions 将 API 请求转发给 Worker。
- **邮件与 API** — Cloudflare Email Routing 将入站邮件交给 TypeScript Worker，由 Worker 处理邮箱操作、用户账号和管理 API。
- **数据存储** — D1 存储邮件和邮箱记录，KV 保存全局发件人屏蔽等设置。配置后可通过兼容 S3 的存储（例如 R2）下载附件。
- **邮件解析与客户端** — Rust WebAssembly 模块解析 MIME 邮件。可选的 Python 代理让标准 SMTP 和 IMAP 客户端通过 Worker API 使用邮箱。

[系统架构、技术栈与组件](docs/architecture/ARCHITECTURE.ZH-CN.md)

## 更新日志

查看 [CHANGELOG](CHANGELOG.ZH-CN.md) 了解最新更新内容。
