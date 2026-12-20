<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare 一時メール - 無料で構築できる一時メールサービス

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/ja/" target="_blank">
    <img alt="ドキュメント" src="https://img.shields.io/badge/docs-grey?logo=vitepress">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest" target="_blank">
    <img alt="GitHub リリース" src="https://img.shields.io/github/v/release/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/LICENSE" target="_blank">
    <img alt="MIT License" src="https://img.shields.io/github/license/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/graphs/contributors" target="_blank">
   <img alt="コントリビューター" src="https://img.shields.io/github/contributors/dreamhunter2333/cloudflare_temp_email">
  </a>
  <img alt="主な使用言語" src="https://img.shields.io/github/languages/top/dreamhunter2333/cloudflare_temp_email">
  <img alt="最終コミット" src="https://img.shields.io/github/last-commit/dreamhunter2333/cloudflare_temp_email">
</p>

<p align="center">
  <a href="https://hellogithub.com/repository/2ccc64bb1ba346b480625f584aa19eb1" target="_blank">
    <img src="https://abroad.hellogithub.com/v1/widgets/recommend.svg?rid=2ccc64bb1ba346b480625f584aa19eb1&claim_uid=FxNypXK7UQ9OECT" alt="Featured｜HelloGitHub" height="30"/>
  </a>
</p>

<p align="center">
  <a href="../../README.md">English</a> |
  <a href="../../README.ZH-CN.md">简体中文</a> |
  <strong>日本語</strong> |
  <a href="README.ES.md">Español</a> |
  <a href="README.PT-BR.md">Português (Brasil)</a> |
  <a href="README.DE.md">Deutsch</a> |
  <a href="README.AR.md">العربية</a> |
  <a href="README.ZH-HANT.md">繁體中文</a> |
  <a href="README.FR.md">Français</a> |
  <a href="README.RU.md">Русский</a> |
  <a href="README.IT.md">Italiano</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/ja/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#ja-guide"><img src="../assets/readme/buttons.svg#ja-guide" width="140" height="36" alt="デプロイガイド"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#ja-demo"><img src="../assets/readme/buttons.svg#ja-demo" width="114" height="36" alt="ライブデモ"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#ja-telegram"><img src="../assets/readme/buttons.svg#ja-telegram" width="187" height="36" alt="Telegram コミュニティ"></picture></a>
</p>

> 本プロジェクトは学習および個人利用のみを目的としています。違法行為には使用しないでください。使用した場合、その結果については利用者自身が責任を負うものとします。

**ひと通りの機能がそろった一時メールサービス！**

- **セルフホスティング** - Cloudflare Workers と独自ドメインで一時メールサービスを運用できます
- **メールの送受信** - 添付ファイル付きのメールを送受信でき、SMTP での送信と IMAP での受信にも対応しています
- **[Telegram Bot](https://temp-mail-docs.awsl.uk/ja/guide/feature/telegram)** - Telegram でアドレスを管理し、メールの閲覧や新着通知の受け取りができます
- **完全無料** - Cloudflare の無料サービス上に構築され、運用コストはかかりません
- **高性能** - Rust WASM によるメール解析で極めて高速に応答します
- **モダンな UI** - 多言語対応のレスポンシブデザインで、簡単に操作できます
- **アドレスパスワード** - メールアドレスごとに個別のパスワードを設定し、セキュリティを強化できます
- **Agent フレンドリー** - AI agent がメールボックスを利用できる組み込みの [`skill`](../../skills/cf-temp-mail-agent-mail/SKILL.md) を提供します
- **モバイル管理** - Android の管理画面とメールボックス管理に対応したコミュニティクライアント [CloudMail](https://github.com/Lur1N77777/CloudMail) を利用できます

<details>
<summary>GitHub スターの推移</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="GitHub スターの推移" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary>目次</summary>

- [Cloudflare 一時メール - 無料で構築できる一時メールサービス](#cloudflare-一時メール---無料で構築できる一時メールサービス)
  - [デプロイドキュメント - クイックスタート](#デプロイドキュメント---クイックスタート)
  - [ライブデモ](#ライブデモ)
  - [主な機能](#主な機能)
  - [技術アーキテクチャ](#技術アーキテクチャ)
  - [変更履歴](#変更履歴)

</details>

## デプロイドキュメント - クイックスタート

### AI エージェントでデプロイ

次のプロンプトを AI エージェントに貼り付けてください。

```text
このガイドに沿って Cloudflare Temp Email をデプロイするために、まず準備するものを挙げ、完了後にフロントエンドと API の URL および動作確認の結果を教えてください。
https://temp-mail-docs.awsl.uk/ja/guide/quick-start
```

<p>
  <a href="https://temp-mail-docs.awsl.uk/ja/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#ja-terminal"><img src="../assets/readme/buttons.svg#ja-terminal" width="137" height="36" alt="CLI でデプロイ"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/ja/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#ja-cloudflare"><img src="../assets/readme/buttons.svg#ja-cloudflare" width="273" height="36" alt="Cloudflare ダッシュボードでデプロイ"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/ja/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#ja-github-actions"><img src="../assets/readme/buttons.svg#ja-github-actions" width="209" height="36" alt="GitHub Actions でデプロイ"></picture></a>
</p>

[ドキュメント](https://temp-mail-docs.awsl.uk/ja/) | [機能ガイド](https://temp-mail-docs.awsl.uk/ja/guide/features/overview)

## ライブデモ

今すぐ試す → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![日本語の受信トレイとサンプルメール](../../vitepress-docs/docs/public/screenshots/inbox-ja.webp)

<details>
<summary>サービス稼働状況</summary>

[現在のサービス稼働状況を見る](https://uptime.aks.awsl.icu/status/temp-email)

| サービス | 監視 |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![デプロイ状態（バックエンド）](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![稼働状況](https://uptime.aks.awsl.icu/api/badge/10/status) ![稼働率](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![遅延](https://uptime.aks.awsl.icu/api/badge/10/ping) ![平均応答時間](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![TLS 証明書の有効期限](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![応答時間](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![デプロイ状態（フロントエンド）](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![稼働状況](https://uptime.aks.awsl.icu/api/badge/12/status) ![稼働率](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![遅延](https://uptime.aks.awsl.icu/api/badge/12/ping) ![平均応答時間](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![TLS 証明書の有効期限](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![応答時間](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## 主な機能

- **メール** — 添付付きの送受信、検索、転送に加え、AI による認証コード抽出、要約、翻訳が使えます。
- **アドレスとアカウント** — 独自ドメインにパスワード付きのメールボックスを作成し、OAuth2 やパスキーでログインできるアカウントに紐付けます。
- **管理** — ロール、送信権限、スパム対策、定期クリーンアップを設定できます。
- **連携** — SMTP、IMAP、Telegram、Webhook、S3 互換ストレージ、AI エージェントに対応します。
- Web 画面と Worker API のメッセージは、英語、簡体字中国語、繁体字中国語、日本語、スペイン語、ブラジルポルトガル語、ドイツ語、アラビア語、フランス語、ロシア語、イタリア語の 11 言語に対応します。
- 未対応の言語コードが指定された場合、Worker API は英語のメッセージを返します。

[すべての機能](../features/FEATURES.JA.md) · [画面付きの機能ガイド](https://temp-mail-docs.awsl.uk/ja/guide/features/overview)

## 技術アーキテクチャ

- **Web インターフェース** — Vue 3、Vite、TypeScript で構築した受信トレイと管理画面は Cloudflare Pages で動作します。Pages Functions が API リクエストを Worker に転送します。
- **メール処理と API** — Cloudflare Email Routing が受信メールを TypeScript 製の Worker に配信します。Worker はメールボックス操作、ユーザーアカウント、管理 API を処理します。
- **データストレージ** — D1 はメールとメールボックスのレコードを保存し、KV は全体に適用する送信者ブロックなどの設定を保持します。設定すると、R2 などの S3 互換ストレージ経由で添付ファイルをダウンロードできます。
- **メール解析とクライアント** — Rust WebAssembly モジュールが MIME メールを解析します。オプションの Python プロキシを使うと、標準の SMTP・IMAP クライアントを Worker API に接続できます。

[システム構成・技術スタック・コンポーネント](../architecture/ARCHITECTURE.JA.md)

## 変更履歴

最新の更新内容については [変更履歴](../changelog/CHANGELOG.JA.md) を参照してください。
