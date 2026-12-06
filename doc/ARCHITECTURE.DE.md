# Technische Architektur

[English](ARCHITECTURE.md) | [简体中文](ARCHITECTURE.ZH-CN.md) | [日本語](ARCHITECTURE.JA.md) | [Español](ARCHITECTURE.ES.md) | [Português (Brasil)](ARCHITECTURE.PT-BR.md) | [Deutsch](ARCHITECTURE.DE.md)

← [README.DE.md](../docs/readme/README.DE.md)

Das Vue-Frontend läuft auf Cloudflare Pages. Cloudflare Workers verarbeiten E-Mails, Cloudflare Email Routing stellt eingehende Nachrichten zu und D1 speichert die Postfachdaten.

## Infrastruktur

- Primäre Datenbank: Cloudflare D1.
- Weboberfläche auf Cloudflare Pages.
- Backend auf Cloudflare Workers.
- E-Mail-Routing mit Cloudflare Email Routing.

## Technologien

- **Frontend**: Vue 3 + Vite + TypeScript
- **Backend**: TypeScript + Cloudflare Workers
- E-Mail-Parser: Rust WASM (`mail-parser-wasm`).
- Datenbank: Cloudflare D1 (SQLite).
- Speicher: Cloudflare KV und R2, optional S3.
- SMTP/IMAP-Proxy in Python.

## Komponenten

- **Worker** – Backend-Dienst.
- **Frontend** – Weboberfläche mit Vue 3.
- **Mail Parser WASM** – E-Mail-Parser in Rust.
- **SMTP Proxy Server** – Mailproxy in Python.
- **Pages Functions** – Middleware für Cloudflare Pages.
- **Dokumentation** – Website auf Basis von VitePress.
