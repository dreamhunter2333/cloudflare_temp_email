# Technical Architecture

[English](ARCHITECTURE.md) | [简体中文](ARCHITECTURE.ZH-CN.md) | [日本語](ARCHITECTURE.JA.md) | [Español](ARCHITECTURE.ES.md) | [Português (Brasil)](ARCHITECTURE.PT-BR.md) | [Deutsch](ARCHITECTURE.DE.md)

← [README.md](../../README.md)

The Vue frontend runs on Cloudflare Pages. Cloudflare Workers handle mail, Cloudflare Email Routing delivers incoming messages, and D1 stores mailbox data.

## System Architecture

- **Database**: Cloudflare D1 as the main database
- **Frontend Deployment**: Deploy frontend using Cloudflare Pages
- **Backend Deployment**: Deploy backend using Cloudflare Workers
- **Email Routing**: Use Cloudflare Email Routing

## Tech Stack

- **Frontend**: Vue 3 + Vite + TypeScript
- **Backend**: TypeScript + Cloudflare Workers
- **Email Parsing**: Rust WASM (mail-parser-wasm)
- **Database**: Cloudflare D1 (SQLite)
- **Storage**: Cloudflare KV + R2 (optional S3)
- **Proxy Service**: Python SMTP/IMAP Proxy Server

## Main Components

- **Worker**: Core backend service
- **Frontend**: Vue 3 user interface
- **Mail Parser WASM**: Rust email parsing module
- **SMTP Proxy Server**: Python email proxy service
- **Pages Functions**: Cloudflare Pages middleware
- **Documentation**: VitePress documentation site
