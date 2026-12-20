<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare 臨時郵箱 - 免費搭建臨時郵件服務

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/zh-Hant/" target="_blank">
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
  <a href="../../README.md">English</a> |
  <a href="../../README.ZH-CN.md">简体中文</a> |
  <a href="README.JA.md">日本語</a> |
  <a href="README.ES.md">Español</a> |
  <a href="README.PT-BR.md">Português (Brasil)</a> |
  <a href="README.DE.md">Deutsch</a> |
  <a href="README.AR.md">العربية</a> |
  <strong>繁體中文</strong> |
  <a href="README.FR.md">Français</a> |
  <a href="README.RU.md">Русский</a> |
  <a href="README.IT.md">Italiano</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/zh-Hant/guide/quick-start">部署指南</a> ·
  <a href="https://mail.awsl.uk/">線上體驗</a> ·
  <a href="https://t.me/cloudflare_temp_email">Telegram 社群</a>
</p>

> 本專案僅供學習和個人用途，請勿將其用於任何違法行為，否則後果自負。

**一個功能完整的臨時郵箱服務！**

- **自建信箱** - 使用 Cloudflare Workers 和自己的網域架設臨時信箱
- **郵件收發** - 支援收發含附件的郵件，可透過 SMTP 寄信、IMAP 收信
- **[Telegram Bot](https://temp-mail-docs.awsl.uk/zh-Hant/guide/feature/telegram)** - 在 Telegram 中管理信箱、查看郵件，支援新郵件自動推播
- **完全免費** - 基於 Cloudflare 免費服務構建，零成本執行
- **高效能** - Rust WASM 郵件解析，響應速度極快
- **現代化介面** - 響應式設計，支援多語言，操作簡便
- **地址密碼** - 支援為郵箱地址設定獨立密碼，增強安全性
- **Agent 友好** - 內建郵箱 [`skill`](../../skills/cf-temp-mail-agent-mail/SKILL.md)，方便 AI agent 使用郵箱
- **移動端管理** - 社群客戶端 [CloudMail](https://github.com/Lur1N77777/CloudMail)，支援 Android 管理後臺和郵箱管理

<details>
<summary>Star History</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary>目錄</summary>

- [Cloudflare 臨時郵箱 - 免費搭建臨時郵件服務](#cloudflare-臨時郵箱---免費搭建臨時郵件服務)
  - [部署文件 - 快速開始](#部署文件---快速開始)
  - [線上體驗](#線上體驗)
  - [核心功能](#核心功能)
  - [技術架構](#技術架構)
  - [更新日誌](#更新日誌)

</details>

## 部署文件 - 快速開始

### 使用 AI Agent 部署

把下面這段話複製給你的 AI Agent：

```text
請依照指南部署 Cloudflare 臨時信箱：先列出準備事項，完成後提供前端和 API 網址及驗證結果。
https://temp-mail-docs.awsl.uk/zh-Hant/guide/quick-start
```

<p>
  <a href="https://temp-mail-docs.awsl.uk/zh-Hant/guide/cli/pre-requisite">使用指令列部署</a> ·
  <a href="https://temp-mail-docs.awsl.uk/zh-Hant/guide/ui/d1">使用 Cloudflare 控制台部署</a> ·
  <a href="https://temp-mail-docs.awsl.uk/zh-Hant/guide/actions/github-action">使用 GitHub Actions 部署</a>
</p>

[部署文件](https://temp-mail-docs.awsl.uk/zh-Hant/) | [功能介紹](https://temp-mail-docs.awsl.uk/zh-Hant/guide/features/overview)

## 線上體驗

立即體驗 → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![簡體中文收件箱和示例郵件](../../vitepress-docs/docs/public/screenshots/inbox-zh.webp)

<details>
<summary>服務狀態監控</summary>

[檢視服務狀態詳情](https://uptime.aks.awsl.icu/status/temp-email)

| 服務 | 監控 |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![Deploy Backend Production](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![服務狀態](https://uptime.aks.awsl.icu/api/badge/10/status) ![可用率](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![延遲](https://uptime.aks.awsl.icu/api/badge/10/ping) ![平均響應時間](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![TLS 證書到期時間](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![響應時間](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![Deploy Frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![服務狀態](https://uptime.aks.awsl.icu/api/badge/12/status) ![可用率](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![延遲](https://uptime.aks.awsl.icu/api/badge/12/ping) ![平均響應時間](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![TLS 證書到期時間](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![響應時間](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## 核心功能

- **郵件收發** · 搜尋、轉發和傳送帶附件的郵件，支援 AI 提取驗證碼、摘要和翻譯。
- **郵箱與賬號** · 用自己的域名建立郵箱，設定郵箱密碼，並透過 OAuth2 或通行金鑰登入賬號、繫結郵箱。
- **管理後臺** · 配置角色、發信許可權、反垃圾規則和定時清理。
- **整合** · 支援 SMTP、IMAP、Telegram、Webhook、S3 相容儲存和 AI Agent。
- 網頁介面和 Worker API 訊息均支援 11 種語言：英語、簡體中文、繁體中文、日語、西班牙語、巴西葡萄牙語、德語、阿拉伯語、法語、俄語和義大利語。
- 指定不支援的語言代碼時，Worker API 會傳回英文訊息。

[完整功能清單](../features/FEATURES.ZH-CN.md) · [功能圖解](https://temp-mail-docs.awsl.uk/zh-Hant/guide/features/overview)

## 技術架構

- **網頁介面** — 收件箱和管理後臺使用 Vue 3、Vite 與 TypeScript，部署在 Cloudflare Pages。Pages Functions 將 API 請求轉發給 Worker。
- **郵件與 API** — Cloudflare Email Routing 將入站郵件交給 TypeScript Worker，由 Worker 處理郵箱操作、使用者賬號和管理 API。
- **資料儲存** — D1 儲存郵件和郵箱記錄，KV 儲存全域性發件人遮蔽等設定。配置後可透過相容 S3 的儲存（例如 R2）下載附件。
- **郵件解析與客戶端** — Rust WebAssembly 模組解析 MIME 郵件。可選的 Python 代理讓標準 SMTP 和 IMAP 客戶端透過 Worker API 使用郵箱。

[系統架構、技術棧與元件](../architecture/ARCHITECTURE.ZH-CN.md)

## 更新日誌

檢視 [CHANGELOG](../changelog/CHANGELOG.ZH-HANT.md) 瞭解最新更新內容。
