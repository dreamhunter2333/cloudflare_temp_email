<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email - Free Temporary Email Service

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/en/" target="_blank">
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
  <strong>English</strong> |
  <a href="README.ZH-CN.md">简体中文</a> |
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
  <a href="https://temp-mail-docs.awsl.uk/en/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#en-guide"><img src="docs/assets/readme/buttons.svg#en-guide" width="162" height="36" alt="Deployment guide"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#en-demo"><img src="docs/assets/readme/buttons.svg#en-demo" width="112" height="36" alt="Live demo"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#en-telegram"><img src="docs/assets/readme/buttons.svg#en-telegram" width="176" height="36" alt="Telegram community"></picture></a>
</p>

> This project is for learning and personal use only. Please do not use it for any illegal activities, or you will be responsible for the consequences.

**A fully-featured temporary email service!**

- **Self-hosting** - Run a temporary email service on your own domain with Cloudflare Workers
- **Send and receive email** - Supports attachments, SMTP for sending, and IMAP for reading messages
- **[Telegram Bot](https://temp-mail-docs.awsl.uk/en/guide/feature/telegram)** - Manage addresses, read email, and get new mail notifications right in Telegram
- **Completely Free** - Built on Cloudflare's free services with zero cost
- **High Performance** - Rust WASM email parsing for extremely fast response
- **Modern UI** - Responsive design with multi-language support and easy operation
- **Address Password** - Support setting individual passwords for email addresses to enhance security
- **Agent-friendly** - Built-in mailbox [`skill`](skills/cf-temp-mail-agent-mail/SKILL.md) for AI agents
- **Mobile admin** - Community client [CloudMail](https://github.com/Lur1N77777/CloudMail) for Android admin and mailbox management

<details>
<summary>Star History</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary>Table of Contents</summary>

- [Cloudflare Temp Email - Free Temporary Email Service](#cloudflare-temp-email---free-temporary-email-service)
  - [Deployment Documentation - Quick Start](#deployment-documentation---quick-start)
  - [Live Demo](#live-demo)
  - [Core Features](#core-features)
  - [Technical Architecture](#technical-architecture)
  - [Changelog](#changelog)

</details>

## Deployment Documentation - Quick Start

### Deploy with an AI agent

Copy this prompt into your AI agent:

```text
Help me deploy Cloudflare Temp Email using this guide: list what I need first, then share the frontend and API URLs and the verification results after deployment.
https://temp-mail-docs.awsl.uk/en/guide/quick-start
```

<p>
  <a href="https://temp-mail-docs.awsl.uk/en/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#en-terminal"><img src="docs/assets/readme/buttons.svg#en-terminal" width="168" height="36" alt="Deploy with the CLI"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/en/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#en-cloudflare"><img src="docs/assets/readme/buttons.svg#en-cloudflare" width="259" height="36" alt="Deploy with Cloudflare Dashboard"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/en/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/buttons-dark.svg#en-github-actions"><img src="docs/assets/readme/buttons.svg#en-github-actions" width="217" height="36" alt="Deploy with GitHub Actions"></picture></a>
</p>

[Documentation](https://temp-mail-docs.awsl.uk/en/) | [Feature guide](https://temp-mail-docs.awsl.uk/en/guide/features/overview)

## Live Demo

Try it now → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Inbox with a sample message in English](vitepress-docs/docs/public/screenshots/inbox-en.webp)

<details>
<summary>Service Status Monitoring</summary>

[Live service status](https://uptime.aks.awsl.icu/status/temp-email)

| Service | Monitoring |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![Deploy Backend Production](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![Availability status](https://uptime.aks.awsl.icu/api/badge/10/status) ![Uptime](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![Latency](https://uptime.aks.awsl.icu/api/badge/10/ping) ![Average response time](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![TLS certificate expiration](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![Response time](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![Deploy Frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![Availability status](https://uptime.aks.awsl.icu/api/badge/12/status) ![Uptime](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![Latency](https://uptime.aks.awsl.icu/api/badge/12/ping) ![Average response time](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![TLS certificate expiration](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![Response time](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## Core Features

- **Mail** — Read, search, forward and send mail with attachments. Use AI to extract codes, summarize or translate messages.
- **Addresses and accounts** — Create mailboxes on your domains, protect them with passwords, and link them to accounts with OAuth2 or passkey sign-in.
- **Administration** — Manage roles, sending permissions, spam controls and scheduled cleanup.
- **Integrations** — Use SMTP and IMAP, Telegram, webhooks, S3-compatible storage or an AI agent.
- Web interface and Worker API messages (11): English, Simplified Chinese, Traditional Chinese, Japanese, Spanish, Brazilian Portuguese, German, Arabic, French, Russian, and Italian.
- The Worker API returns English messages for an unsupported language code.

[Full feature list](docs/features/FEATURES.md) · [Illustrated feature guide](https://temp-mail-docs.awsl.uk/en/guide/features/overview)

## Technical Architecture

- **Web interface** — Vue 3, Vite and TypeScript power the inbox and admin console on Cloudflare Pages. Pages Functions forward API requests to the Worker.
- **Mail and API** — Cloudflare Email Routing delivers incoming messages to the TypeScript Worker. The Worker handles mailbox operations, user accounts and admin APIs.
- **Storage** — D1 stores mail and mailbox records. KV holds settings such as global sender filters, and attachment downloads can use S3-compatible storage such as R2 when configured.
- **Parsing and mail clients** — The Rust WebAssembly module parses MIME messages. An optional Python proxy connects standard SMTP and IMAP clients to the Worker API.

[System architecture, tech stack and components](docs/architecture/ARCHITECTURE.md)

## Changelog

See [CHANGELOG](CHANGELOG.md) for the latest updates.
