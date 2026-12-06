# Arquitectura técnica

[English](ARCHITECTURE.md) | [简体中文](ARCHITECTURE.ZH-CN.md) | [日本語](ARCHITECTURE.JA.md) | [Español](ARCHITECTURE.ES.md) | [Português (Brasil)](ARCHITECTURE.PT-BR.md) | [Deutsch](ARCHITECTURE.DE.md)

← [README.ES.md](../docs/readme/README.ES.md)

El frontend de Vue se ejecuta en Cloudflare Pages. Cloudflare Workers procesa el correo, Cloudflare Email Routing entrega los mensajes entrantes y D1 almacena los datos de los buzones.

## Infraestructura

- Base de datos principal: Cloudflare D1.
- Interfaz web desplegada en Cloudflare Pages.
- Backend desplegado en Cloudflare Workers.
- Enrutamiento de correo con Cloudflare Email Routing.

## Tecnologías

- **Frontend**: Vue 3 + Vite + TypeScript
- **Backend**: TypeScript + Cloudflare Workers
- Análisis de correo: Rust WASM (`mail-parser-wasm`).
- Base de datos: Cloudflare D1 (SQLite).
- Almacenamiento: Cloudflare KV y R2, con S3 opcional.
- Proxy SMTP/IMAP en Python.

## Componentes

- **Worker** — Servicio de backend.
- **Frontend** — Interfaz web en Vue 3.
- **Mail Parser WASM** — Analizador de correo escrito en Rust.
- **SMTP Proxy Server** — Proxy de correo en Python.
- **Pages Functions** — Middleware de Cloudflare Pages.
- **Documentación** — Sitio creado con VitePress.
