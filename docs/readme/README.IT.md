<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email - Servizio di posta elettronica temporaneo gratuito

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/it/" target="_blank">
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
  <a href="README.ZH-HANT.md">繁體中文</a> |
  <a href="README.FR.md">Français</a> |
  <a href="README.RU.md">Русский</a> |
  <strong>Italiano</strong>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/it/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-guide"><img src="../assets/readme/buttons.svg#en-guide" width="162" height="36" alt="Deployment guide"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-demo"><img src="../assets/readme/buttons.svg#en-demo" width="112" height="36" alt="Live demo"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-telegram"><img src="../assets/readme/buttons.svg#en-telegram" width="176" height="36" alt="Telegram community"></picture></a>
</p>

> Questo progetto è solo per l'apprendimento e l'uso personale. Si prega di non usarlo per qualsiasi attività illegale, o sarete responsabili delle conseguenze.

**Un servizio di posta elettronica temporaneo completo!**

- **Completamente Gratis** - Costruito su Cloudflare'servizi gratuiti con zero costi
- **Prestazioni elevate** - Rust WASM e-mail parsing per risposta estremamente veloce
- **UI moderna** - Design reattivo con supporto multilingua e facile funzionamento
- **Indirizzo password** - Impostazione del supporto password individuali per indirizzi e-mail per migliorare la sicurezza
- **Amichevole agente** - Cassetta di sicurezza integrata [`skill`](../../skills/cf-temp-mail-agent-mail/SKILL.md) per gli agenti dell'AI
- **Mobile admin** - cliente comunitario [CloudMail](https://github.com/Lur1N77777/CloudMail) per Android amministrazione e gestione mailbox

<details>
<summary> Storia della stella </summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary> Tabella dei contenuti </summary>

- [Cloudflare Temp Email - Servizio e-mail temporaneo gratuito](#cloudflare-temp-email---free-temporary-email-service)
  - [Documentazione di distribuzione - avvio rapido](#deployment-documentation---quick-start)
  - [Demo live](#live-demo)
  - [Caratteristiche del core](#core-features)
  - [Architettura tecnica](#technical-architecture)
  - [Changelog](#changelog)

</details>

## Documentazione di distribuzione - avvio rapido

<p>
  <a href="https://temp-mail-docs.awsl.uk/it/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-terminal"><img src="../assets/readme/buttons.svg#en-terminal" width="168" height="36" alt="Deploy with the CLI"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/it/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-cloudflare"><img src="../assets/readme/buttons.svg#en-cloudflare" width="259" height="36" alt="Deploy with Cloudflare Dashboard"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/it/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-github-actions"><img src="../assets/readme/buttons.svg#en-github-actions" width="217" height="36" alt="Deploy with GitHub Actions"></picture></a>
</p>

[Documentazione](https://temp-mail-docs.awsl.uk/it/) | [Guida alla funzionalità](https://temp-mail-docs.awsl.uk/it/guide/features/overview)

## Demo live

Prova ora → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Posta in arrivo con un messaggio campione in inglese](../../vitepress-docs/docs/public/screenshots/inbox-en.webp)

<details>
<summary>Monitoraggio dello stato di servizio</summary>

[Stato del servizio live](https://uptime.aks.awsl.icu/status/temp-email)

| Servizio | Monitoraggio |
| --- | --- |
| [Indietro](https://temp-email-api.awsl.uk/) | [![Deploy Backend Produzione](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![Stato di disponibilità](https://uptime.aks.awsl.icu/api/badge/10/status) ![Tempo di percorrenza](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![Lattice](https://uptime.aks.awsl.icu/api/badge/10/ping) ![Tempo medio di risposta](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![Espersione del certificato TLS](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![Tempo di risposta](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Fronte](https://mail.awsl.uk/)          | [![Deploy Frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![Stato di disponibilità](https://uptime.aks.awsl.icu/api/badge/12/status) ![Tempo di percorrenza](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![Lattice](https://uptime.aks.awsl.icu/api/badge/12/ping) ![Tempo medio di risposta](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![Espersione del certificato TLS](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![Tempo di risposta](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## Caratteristiche del core

- **Mail** — Leggere, cercare, inoltrare e inviare la posta con gli allegati. Utilizzare l'IA per estrarre i codici, riassumere o tradurre i messaggi.
- **Indirizzi e conti** — Creare caselle di posta sui tuoi domini, proteggerli con password, e collegarli a account con OAuth2 o il segnale passachiave.
- **Amministrazione** — Gestire ruoli, inviare autorizzazioni, controlli spam e pulizia programmata.
- **Integrazioni** — Utilizzazione SMTP e IMAP, Telegram, webhooks, S3- un deposito compatibile o un agente dell'AI.
- Interfaccia web (6): Inglese, Cinese semplificato, Giapponese, Spagnolo, Portoghese brasiliano e Tedesco.
- Messaggi Worker API (2): Inglese e Cinese semplificato. Altre lingue richieste rientrano in inglese.

[Elenco completo delle funzioni](../features/FEATURES.md) · [Guida alle caratteristiche illustrate](https://temp-mail-docs.awsl.uk/it/guide/features/overview)

## Architettura tecnica

- **Interfaccia web** — Vue 3, Vite e TypeScript alimentano la console di posta e di amministrazione su Cloudflare Pages. Pagine Funzioni in avanti API richieste di Worker.
- **Mail e API** — Cloudflare Email Routing invia messaggi in arrivo al TypeScript Worker. Worker gestisce le operazioni di mailbox, gli account utente e le API di amministrazione.
- **Stoccaggio** — D1 memorizza i record di posta e mailbox. KV detiene le impostazioni come i filtri del mittente globale e i download degli allegati possono usare S3- stoccaggio compatibile come R2 quando configurato.
- **Clienti di parsing e mail** — Le parses del modulo Rust WebAssembly MIME messaggi. Un proxy Python opzionale collega standard SMTP e IMAP i clienti per Worker API.

[Architettura di sistema, stack di tecnologia e componenti](../architecture/ARCHITECTURE.md)

## Changelog

Vedi [CAPOG](../changelog/CHANGELOG.IT.md) per gli ultimi aggiornamenti.
