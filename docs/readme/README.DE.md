<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email – Kostenloser Dienst für temporäre E-Mail-Adressen

**Mit Cloudflare kannst du unter deiner eigenen Domain temporäre E-Mails senden und empfangen.**

<p>
  <a href="https://temp-mail-docs.awsl.uk/de/guide/quick-start"><img alt="Bereitstellungsanleitung" src="https://img.shields.io/badge/Bereitstellungsanleitung-AC4200?style=for-the-badge&amp;logo=cloudflare&amp;logoColor=white"></a>
  <a href="https://mail.awsl.uk/"><img alt="Live-Demo" src="https://img.shields.io/badge/%E2%96%B6%20Live--Demo-176B57?style=for-the-badge"></a>
  <a href="https://t.me/cloudflare_temp_email"><img alt="Telegram-Community" src="https://img.shields.io/badge/Telegram--Community-147DA5?style=for-the-badge&amp;logo=telegram&amp;logoColor=white"></a>
</p>

⌨️ [Kommandozeile](https://temp-mail-docs.awsl.uk/de/guide/cli/pre-requisite) · ☁️ [Cloudflare-Dashboard](https://temp-mail-docs.awsl.uk/de/guide/ui/d1) · ⚙️ [GitHub Actions](https://temp-mail-docs.awsl.uk/de/guide/actions/pre-requisite)

<p align="center">
  <a href="../../README.md">English</a> |
  <a href="../../README.ZH-CN.md">简体中文</a> |
  <a href="README.JA.md">日本語</a> |
  <a href="README.ES.md">Español</a> |
  <a href="README.PT-BR.md">Português (Brasil)</a> |
  <a href="README.DE.md">Deutsch</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/de/" target="_blank">
    <img alt="Dokumentation" src="https://img.shields.io/badge/docs-grey?logo=vitepress">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest" target="_blank">
    <img alt="GitHub-Release" src="https://img.shields.io/github/v/release/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/LICENSE" target="_blank">
    <img alt="MIT License" src="https://img.shields.io/github/license/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/graphs/contributors" target="_blank">
   <img alt="Mitwirkende" src="https://img.shields.io/github/contributors/dreamhunter2333/cloudflare_temp_email">
  </a>
  <img alt="Vorwiegende Programmiersprache" src="https://img.shields.io/github/languages/top/dreamhunter2333/cloudflare_temp_email">
  <img alt="Letzter Commit" src="https://img.shields.io/github/last-commit/dreamhunter2333/cloudflare_temp_email">
</p>

<p align="center">
  <a href="https://hellogithub.com/repository/2ccc64bb1ba346b480625f584aa19eb1" target="_blank">
    <img src="https://abroad.hellogithub.com/v1/widgets/recommend.svg?rid=2ccc64bb1ba346b480625f584aa19eb1&claim_uid=FxNypXK7UQ9OECT" alt="Featured｜HelloGitHub" height="30"/>
  </a>
</p>

<details>
<summary>Inhalt</summary>

- [Cloudflare Temp Email – Kostenloser Dienst für temporäre E-Mail-Adressen](#cloudflare-temp-email--kostenloser-dienst-für-temporäre-e-mail-adressen)
  - [Bereitstellung](#bereitstellung)
  - [Live-Demo](#live-demo)
  - [Auf einen Blick](#auf-einen-blick)
  - [Funktionen](#funktionen)
  - [Technische Architektur](#technische-architektur)
  - [Änderungsprotokoll](#änderungsprotokoll)

</details>

## Bereitstellung

[Dokumentation](https://temp-mail-docs.awsl.uk/de/) | [Funktionsübersicht](https://temp-mail-docs.awsl.uk/de/guide/features/overview) | [Bereitstellung mit GitHub Actions](https://temp-mail-docs.awsl.uk/de/guide/actions/github-action)

<a href="https://temp-mail-docs.awsl.uk/de/guide/actions/github-action">
  <img src="https://deploy.workers.cloudflare.com/button" alt="Auf Cloudflare Workers bereitstellen" height="32">
</a>

## Live-Demo

Postfach ausprobieren → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Posteingang mit einer Beispielnachricht](../../vitepress-docs/docs/public/screenshots/inbox-de.webp)

<details>
<summary>Dienststatus</summary>

| Dienst | Überwachung |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![Backend-Bereitstellung](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![](https://uptime.aks.awsl.icu/api/badge/10/status) ![](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![](https://uptime.aks.awsl.icu/api/badge/10/ping) ![](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![Frontend-Bereitstellung](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![](https://uptime.aks.awsl.icu/api/badge/12/status) ![](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![](https://uptime.aks.awsl.icu/api/badge/12/ping) ![](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## Auf einen Blick

- **Kostenlos** – Läuft mit den kostenlosen Diensten von Cloudflare.
- **Schnell** – Rust und WebAssembly übernehmen die Nachrichtenanalyse.
- **Responsive Oberfläche** – Funktioniert sowohl auf Mobilgeräten als auch am Computer und unterstützt mehrere Sprachen.
- **Postfachpasswort** – Jede Adresse lässt sich mit einem eigenen Passwort schützen.
- **KI-Agenten** – Über den mitgelieferten [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md) können Agenten auf Postfächer zugreifen.
- **Mobile Verwaltung** – Mit [CloudMail](https://github.com/Lur1N77777/CloudMail) lassen sich Dienst und Postfächer unter Android verwalten.

> Dieses Projekt ist für Lernzwecke und den persönlichen Gebrauch bestimmt. Eine rechtswidrige Verwendung ist untersagt. Für die Folgen bist du selbst verantwortlich.

## Funktionen

- **E-Mail** — Nachrichten mit Anhängen lesen, suchen, weiterleiten und senden. KI kann Codes extrahieren, Nachrichten zusammenfassen und übersetzen.
- **Adressen und Benutzerkonten** — Postfächer auf eigenen Domains erstellen, mit Passwörtern schützen und mit Konten verknüpfen, die OAuth2 oder Passkeys unterstützen.
- **Verwaltung** — Rollen, Versandberechtigungen, Spamschutz und geplante Bereinigung konfigurieren.
- **Integrationen** — Anbindung per SMTP, IMAP, Telegram, Webhooks, S3-kompatiblem Speicher oder KI-Agenten.
- Die Oberfläche unterstützt sechs Sprachen: Englisch, vereinfachtes Chinesisch, Japanisch, Spanisch, brasilianisches Portugiesisch und Deutsch.
- Die Worker-API liefert Meldungen auf Englisch und vereinfachtem Chinesisch. Für andere Sprachen verwendet sie Englisch.

[Alle Funktionen](../features/FEATURES.DE.md) · [Bebilderte Funktionsübersicht](https://temp-mail-docs.awsl.uk/de/guide/features/overview)

## Technische Architektur

Das Vue-Frontend läuft auf Cloudflare Pages. Cloudflare Workers verarbeiten E-Mails, Cloudflare Email Routing stellt eingehende Nachrichten zu und D1 speichert die Postfachdaten.

[Systemarchitektur, Technologien und Komponenten](../architecture/ARCHITECTURE.DE.md)

## Änderungsprotokoll

Die letzten Änderungen stehen im [Änderungsprotokoll](../changelog/CHANGELOG.DE.md).

<details>
<summary>GitHub-Sterne im Zeitverlauf</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="GitHub-Sterne im Zeitverlauf" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>
