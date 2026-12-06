# 技術アーキテクチャ

[English](ARCHITECTURE.md) | [简体中文](ARCHITECTURE.ZH-CN.md) | [日本語](ARCHITECTURE.JA.md) | [Español](ARCHITECTURE.ES.md) | [Português (Brasil)](ARCHITECTURE.PT-BR.md) | [Deutsch](ARCHITECTURE.DE.md)

← [README.JA.md](../docs/readme/README.JA.md)

Vue のフロントエンドは Cloudflare Pages で動作します。Cloudflare Workers がメールを処理し、Cloudflare Email Routing が受信メールを届け、D1 がメールボックスのデータを保存します。

## システム構成

- **データベース**：メインデータベースとして Cloudflare D1 を使用
- **フロントエンドのデプロイ**：Cloudflare Pages を使用してフロントエンドをデプロイ
- **バックエンドのデプロイ**：Cloudflare Workers を使用してバックエンドをデプロイ
- **メールルーティング**：Cloudflare Email Routing を使用

## 技術スタック

- **フロントエンド**：Vue 3 + Vite + TypeScript
- **バックエンド**：TypeScript + Cloudflare Workers
- **メール解析**：Rust WASM（mail-parser-wasm）
- **データベース**：Cloudflare D1（SQLite）
- **ストレージ**：Cloudflare KV + R2（任意で S3）
- **プロキシサービス**：Python SMTP/IMAP Proxy Server

## 主要コンポーネント

- **Worker**：中核となるバックエンドサービス
- **Frontend**：Vue 3 ユーザーインターフェース
- **Mail Parser WASM**：Rust メール解析モジュール
- **SMTP Proxy Server**：Python メールプロキシサービス
- **Pages Functions**：Cloudflare Pages ミドルウェア
- **Documentation**：VitePress ドキュメントサイト
