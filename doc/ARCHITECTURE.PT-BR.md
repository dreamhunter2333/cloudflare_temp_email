# Arquitetura técnica

[English](ARCHITECTURE.md) | [简体中文](ARCHITECTURE.ZH-CN.md) | [日本語](ARCHITECTURE.JA.md) | [Español](ARCHITECTURE.ES.md) | [Português (Brasil)](ARCHITECTURE.PT-BR.md) | [Deutsch](ARCHITECTURE.DE.md)

← [README.PT-BR.md](../docs/readme/README.PT-BR.md)

O frontend em Vue roda no Cloudflare Pages. O Cloudflare Workers processa os e-mails, o Cloudflare Email Routing entrega as mensagens recebidas e o D1 armazena os dados das caixas postais.

## Infraestrutura

- Banco de dados principal: Cloudflare D1.
- Interface web hospedada no Cloudflare Pages.
- Backend hospedado no Cloudflare Workers.
- Roteamento de e-mails com Cloudflare Email Routing.

## Tecnologias

- **Frontend**: Vue 3 + Vite + TypeScript
- **Backend**: TypeScript + Cloudflare Workers
- Análise de e-mail: Rust WASM (`mail-parser-wasm`).
- Banco de dados: Cloudflare D1 (SQLite).
- Armazenamento: Cloudflare KV e R2, com S3 opcional.
- Proxy SMTP/IMAP em Python.

## Componentes

- **Worker** — Serviço de backend.
- **Frontend** — Interface web em Vue 3.
- **Mail Parser WASM** — Analisador de e-mail escrito em Rust.
- **SMTP Proxy Server** — Proxy de e-mail em Python.
- **Pages Functions** — Middleware do Cloudflare Pages.
- **Documentação** — Site criado com VitePress.
