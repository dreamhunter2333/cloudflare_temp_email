<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email – Kostenloser Dienst für temporäre E-Mail-Adressen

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

**Mit Cloudflare kannst du unter deiner eigenen Domain temporäre E-Mails senden und empfangen.**

<details>
<summary>Inhalt</summary>

- [Cloudflare Temp Email – Kostenloser Dienst für temporäre E-Mail-Adressen](#cloudflare-temp-email--kostenloser-dienst-für-temporäre-e-mail-adressen)
  - [Bereitstellung](#bereitstellung)
  - [Live-Demo](#live-demo)
  - [Auf einen Blick](#auf-einen-blick)
  - [Funktionen](#funktionen)
    - [E-Mail-Verarbeitung](#e-mail-verarbeitung)
    - [Benutzerkonten](#benutzerkonten)
    - [Verwaltung](#verwaltung)
    - [Sprachen und Oberfläche](#sprachen-und-oberfläche)
    - [Integrationen und Erweiterungen](#integrationen-und-erweiterungen)
  - [Technische Architektur](#technische-architektur)
    - [Infrastruktur](#infrastruktur)
    - [Technologien](#technologien)
    - [Komponenten](#komponenten)
  - [Änderungsprotokoll](#änderungsprotokoll)
  - [Community](#community)

</details>

## Bereitstellung

[Dokumentation](https://temp-mail-docs.awsl.uk/de/) | [Funktionsübersicht](https://temp-mail-docs.awsl.uk/de/guide/feature/overview.html) | [Bereitstellung mit GitHub Actions](https://temp-mail-docs.awsl.uk/de/guide/actions/github-action.html)

<a href="https://temp-mail-docs.awsl.uk/de/guide/actions/github-action.html">
  <img src="https://deploy.workers.cloudflare.com/button" alt="Auf Cloudflare Workers bereitstellen" height="32">
</a>

<details>
<summary>DNS-Einträge für Resend</summary>

- Wenn dein DNS-Anbieter die Zone `a.b.com` verwaltet, entferne das Präfix `b` aus dem von Resend vorgeschlagenen Namen. Sonst entsteht `a.b.b.com` und die Verifizierung schlägt fehl. Prüfe den MX-Eintrag nach dem Speichern.

```bash
nslookup -qt="mx" a.b.com 1.1.1.1
```

</details>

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

### E-Mail-Verarbeitung

- [x] Der schnelle Rust/WASM-Parser verarbeitet fast alle Nachrichten, auch solche, an denen Node.js-Parser scheitern.
- [x] Cloudflare Workers AI erkennt Bestätigungscodes, Anmeldelinks, Dienstlinks und weitere wichtige Angaben.
- [x] Für ausgewählte Basisdomains können Postfächer auf zufälligen Subdomains angelegt werden.
- [x] Ausgehende Nachrichten unterstützen DKIM-Signaturen.
- [x] Versand über SMTP oder Resend.
- [x] Anhänge anzeigen und Bilder direkt im Postfach ansehen.
- [x] Anhänge in S3 speichern und löschen.
- [x] Spam erkennen und Zulassungs- oder Sperrlisten konfigurieren.
- [x] Nachrichten an eine globale Zieladresse weiterleiten.

### Benutzerkonten

- [x] Mit den Zugangsdaten erneut auf ein bereits verwendetes Postfach zugreifen.
- [x] Konten registrieren und Adressen verknüpfen. Die JWT-Zugangsdaten für verknüpfte Postfächer werden automatisch abgerufen, damit du zwischen ihnen wechseln kannst.
- [x] OAuth2-Anmeldung mit GitHub, Authentik oder weiteren Anbietern.
- [x] Passwortlose Anmeldung per Passkey.
- [x] Domains und Präfixe je nach Benutzerrolle festlegen.
- [x] Den kontoweiten Posteingang nach Adresse und Stichwort filtern.

### Verwaltung

- [x] Den Dienst über die Administrationskonsole verwalten.
- [x] Postfächer ohne Präfix in der Konsole anlegen.
- [x] Verknüpfte Adressen jedes Benutzers in der Admin-Konsole einsehen.
- [x] Bereinigung nach unterschiedlichen Kriterien planen.
- [x] Eigene Postfachnamen zulassen und eine Sperrliste in der Admin-Konsole verwalten.
- [x] Eine private Instanz mit einem Zugangspasswort schützen.

### Sprachen und Oberfläche

- [x] Die Oberfläche unterstützt sechs Sprachen: Englisch, vereinfachtes Chinesisch, Japanisch, Spanisch, brasilianisches Portugiesisch und Deutsch.
- [x] Die Worker-API liefert Meldungen auf Englisch und vereinfachtem Chinesisch. Für andere Sprachen verwendet sie Englisch.
- [x] Responsive Oberfläche für Mobilgeräte und Desktop.
- [x] Integration mit Google Ads.
- [x] Shadow DOM kapselt die Stile der Nachrichten.
- [x] Automatische Anmeldung per JWT in der URL.

### Integrationen und Erweiterungen

- [x] Telegram-Bot, Push-Benachrichtigungen und Telegram Mini App.
- [x] Über den Proxy können Mailprogramme per SMTP senden und per IMAP lesen.
- [x] Benachrichtigungen und Dienstanbindungen per Webhook.
- [x] Verifizierung mit Cloudflare Turnstile.
- [x] Anfragelimits zum Schutz vor Missbrauch.
- [x] Mit [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md) können KI-Agenten E-Mails lesen und senden. Mehr dazu unter [Agent-Dokumentation](https://temp-mail-docs.awsl.uk/de/guide/feature/agent-email.html).
- [x] [CloudMail](https://github.com/Lur1N77777/CloudMail) ist ein Android-Client der Community auf Basis von Expo und React Native. Er nutzt die kompatible API zur Verwaltung von Adressen sowie empfangenen, gesendeten und nicht zugeordneten Nachrichten. Er bietet eine Kopierfunktion für Codes, ein OLED-Design und lokale Gruppen.

## Technische Architektur

### Infrastruktur

- Primäre Datenbank: Cloudflare D1.
- Weboberfläche auf Cloudflare Pages.
- Backend auf Cloudflare Workers.
- E-Mail-Routing mit Cloudflare Email Routing.

### Technologien

- **Frontend**: Vue 3 + Vite + TypeScript
- **Backend**: TypeScript + Cloudflare Workers
- E-Mail-Parser: Rust WASM (`mail-parser-wasm`).
- Datenbank: Cloudflare D1 (SQLite).
- Speicher: Cloudflare KV und R2, optional S3.
- SMTP/IMAP-Proxy in Python.

### Komponenten

- **Worker** – Backend-Dienst.
- **Frontend** – Weboberfläche mit Vue 3.
- **Mail Parser WASM** – E-Mail-Parser in Rust.
- **SMTP Proxy Server** – Mailproxy in Python.
- **Pages Functions** – Middleware für Cloudflare Pages.
- **Dokumentation** – Website auf Basis von VitePress.

## Änderungsprotokoll

Die letzten Änderungen stehen im [Änderungsprotokoll](../changelog/CHANGELOG.DE.md).

## Community

- [Telegram](https://t.me/cloudflare_temp_email)

<details>
<summary>GitHub-Sterne im Zeitverlauf</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="GitHub-Sterne im Zeitverlauf" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>
