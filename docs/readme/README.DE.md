<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email – Kostenloser Dienst für temporäre E-Mail-Adressen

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

<p align="center">
  <a href="../../README.md">English</a> |
  <a href="../../README.ZH-CN.md">简体中文</a> |
  <a href="README.JA.md">日本語</a> |
  <a href="README.ES.md">Español</a> |
  <a href="README.PT-BR.md">Português (Brasil)</a> |
  <strong>Deutsch</strong> |
  <a href="README.AR.md">العربية</a> |
  <a href="README.ZH-HANT.md">繁體中文</a> |
  <a href="README.FR.md">Français</a> |
  <a href="README.RU.md">Русский</a> |
  <a href="README.IT.md">Italiano</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/de/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#de-guide"><img src="../assets/readme/buttons.svg#de-guide" width="196" height="36" alt="Bereitstellungsanleitung"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#de-demo"><img src="../assets/readme/buttons.svg#de-demo" width="114" height="36" alt="Live-Demo"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#de-telegram"><img src="../assets/readme/buttons.svg#de-telegram" width="180" height="36" alt="Telegram-Community"></picture></a>
</p>

> Dieses Projekt ist für Lernzwecke und den persönlichen Gebrauch bestimmt. Eine rechtswidrige Verwendung ist untersagt. Für die Folgen bist du selbst verantwortlich.

**Ein voll ausgestatteter Dienst für temporäre E-Mail-Adressen!**

- **Selbsthosting** – Betreibe mit Cloudflare Workers einen temporären E-Mail-Dienst auf deiner eigenen Domain.
- **E-Mail-Versand und -Empfang** – Sende und empfange E-Mails mit Anhängen. Du kannst auch per SMTP senden und per IMAP abrufen.
- **[Telegram-Bot](https://temp-mail-docs.awsl.uk/de/guide/feature/telegram)** – Verwalte deine Adressen, lies E-Mails und erhalte Benachrichtigungen über neue Nachrichten direkt in Telegram.
- **Kostenlos** – Läuft mit den kostenlosen Diensten von Cloudflare.
- **Schnell** – Rust und WebAssembly übernehmen die Nachrichtenanalyse.
- **Responsive Oberfläche** – Funktioniert sowohl auf Mobilgeräten als auch am Computer und unterstützt mehrere Sprachen.
- **Postfachpasswort** – Jede Adresse lässt sich mit einem eigenen Passwort schützen.
- **KI-Agenten** – Über den mitgelieferten [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md) können Agenten auf Postfächer zugreifen.
- **Mobile Verwaltung** – Mit [CloudMail](https://github.com/Lur1N77777/CloudMail) lassen sich Dienst und Postfächer unter Android verwalten.

<details>
<summary>GitHub-Sterne im Zeitverlauf</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="GitHub-Sterne im Zeitverlauf" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary>Inhalt</summary>

- [Cloudflare Temp Email – Kostenloser Dienst für temporäre E-Mail-Adressen](#cloudflare-temp-email--kostenloser-dienst-für-temporäre-e-mail-adressen)
  - [Bereitstellung](#bereitstellung)
  - [Live-Demo](#live-demo)
  - [Funktionen](#funktionen)
  - [Technische Architektur](#technische-architektur)
  - [Änderungsprotokoll](#änderungsprotokoll)

</details>

## Bereitstellung

### Mit einem KI-Agenten bereitstellen

Kopiere diesen Prompt in deinen KI-Agenten:

```text
Hilf mir bei der Bereitstellung von Cloudflare Temp Email nach dieser Anleitung: Liste zuerst die Voraussetzungen auf und nenne mir danach die URLs von Frontend und API sowie die Prüfergebnisse.
https://temp-mail-docs.awsl.uk/de/guide/quick-start
```

<p>
  <a href="https://temp-mail-docs.awsl.uk/de/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#de-terminal"><img src="../assets/readme/buttons.svg#de-terminal" width="170" height="36" alt="Per CLI bereitstellen"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/de/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#de-cloudflare"><img src="../assets/readme/buttons.svg#de-cloudflare" width="285" height="36" alt="Per Cloudflare-Dashboard bereitstellen"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/de/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#de-github-actions"><img src="../assets/readme/buttons.svg#de-github-actions" width="243" height="36" alt="Mit GitHub Actions bereitstellen"></picture></a>
</p>

[Dokumentation](https://temp-mail-docs.awsl.uk/de/) | [Funktionsübersicht](https://temp-mail-docs.awsl.uk/de/guide/features/overview)

## Live-Demo

Postfach ausprobieren → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Posteingang mit einer Beispielnachricht](../../vitepress-docs/docs/public/screenshots/inbox-de.webp)

<details>
<summary>Dienststatus</summary>

[Aktuellen Dienststatus anzeigen](https://uptime.aks.awsl.icu/status/temp-email)

| Dienst | Überwachung |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![Backend-Bereitstellung](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![Verfügbarkeit](https://uptime.aks.awsl.icu/api/badge/10/status) ![Uptime](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![Latenz](https://uptime.aks.awsl.icu/api/badge/10/ping) ![Mittlere Antwortzeit](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![Ablauf des TLS-Zertifikats](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![Antwortzeit](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![Frontend-Bereitstellung](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![Verfügbarkeit](https://uptime.aks.awsl.icu/api/badge/12/status) ![Uptime](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![Latenz](https://uptime.aks.awsl.icu/api/badge/12/ping) ![Mittlere Antwortzeit](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![Ablauf des TLS-Zertifikats](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![Antwortzeit](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## Funktionen

- **E-Mail** — Nachrichten mit Anhängen lesen, suchen, weiterleiten und senden. KI kann Codes extrahieren, Nachrichten zusammenfassen und übersetzen.
- **Adressen und Benutzerkonten** — Postfächer auf eigenen Domains erstellen, mit Passwörtern schützen und mit Konten verknüpfen, die OAuth2 oder Passkeys unterstützen.
- **Verwaltung** — Rollen, Versandberechtigungen, Spamschutz und geplante Bereinigung konfigurieren.
- **Integrationen** — Anbindung per SMTP, IMAP, Telegram, Webhooks, S3-kompatiblem Speicher oder KI-Agenten.
- Die Weboberfläche und die Meldungen der Worker-API unterstützen elf Sprachen: Englisch, vereinfachtes Chinesisch, traditionelles Chinesisch, Japanisch, Spanisch, brasilianisches Portugiesisch, Deutsch, Arabisch, Französisch, Russisch und Italienisch.
- Bei einem nicht unterstützten Sprachcode verwendet die Worker-API Englisch.

[Alle Funktionen](../features/FEATURES.DE.md) · [Bebilderte Funktionsübersicht](https://temp-mail-docs.awsl.uk/de/guide/features/overview)

## Technische Architektur

- **Weboberfläche** — Posteingang und Adminbereich verwenden Vue 3, Vite und TypeScript und laufen auf Cloudflare Pages. Pages Functions leiten API-Anfragen an den Worker weiter.
- **E-Mail und API** — Cloudflare Email Routing stellt eingehende Nachrichten an den in TypeScript geschriebenen Worker zu. Der Worker verwaltet Postfächer, Benutzerkonten und die Admin-API.
- **Daten und Speicher** — D1 speichert Nachrichten und Postfacheinträge. KV hält Einstellungen wie globale Absenderfilter vor. Bei entsprechender Konfiguration lassen sich Anhänge über einen S3-kompatiblen Speicher wie R2 herunterladen.
- **Parsing und E-Mail-Clients** — Das Rust-WebAssembly-Modul liest MIME-Nachrichten. Ein optionaler Python-Proxy verbindet standardkonforme SMTP- und IMAP-Clients mit der Worker-API.

[Systemarchitektur, Technologien und Komponenten](../architecture/ARCHITECTURE.DE.md)

## Änderungsprotokoll

Die letzten Änderungen stehen im [Änderungsprotokoll](../changelog/CHANGELOG.DE.md).
