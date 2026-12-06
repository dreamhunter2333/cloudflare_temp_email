# 技术架构

[English](ARCHITECTURE.md) | [简体中文](ARCHITECTURE.ZH-CN.md) | [日本語](ARCHITECTURE.JA.md) | [Español](ARCHITECTURE.ES.md) | [Português (Brasil)](ARCHITECTURE.PT-BR.md) | [Deutsch](ARCHITECTURE.DE.md)

← [README.ZH-CN.md](../../README.ZH-CN.md)

Vue 前端部署在 Cloudflare Pages，后端由 Cloudflare Workers 处理邮件。Cloudflare Email Routing 接收来信，D1 存储邮箱数据。

## 系统架构

- **数据库**: Cloudflare D1 作为主数据库
- **前端部署**: 使用 Cloudflare Pages 部署前端
- **后端部署**: 使用 Cloudflare Workers 部署后端
- **邮件转发**: 使用 Cloudflare Email Routing

## 技术栈

- **前端**: Vue 3 + Vite + TypeScript
- **后端**: TypeScript + Cloudflare Workers
- **邮件解析**: Rust WASM (mail-parser-wasm)
- **数据库**: Cloudflare D1 (SQLite)
- **存储**: Cloudflare KV + R2 (可选 S3)
- **代理服务**: Python SMTP/IMAP Proxy Server

## 主要组件

- **Worker**: 核心后端服务
- **Frontend**: Vue 3 用户界面
- **Mail Parser WASM**: Rust 邮件解析模块
- **SMTP Proxy Server**: Python 邮件代理服务
- **Pages Functions**: Cloudflare Pages 中间件
- **Documentation**: VitePress 文档站点
