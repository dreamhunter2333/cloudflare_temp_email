---
layout: home

hero:
  name: "一時メールのドキュメント"
  tagline: "Cloudflare と独自ドメインで、一時メールを送受信できます。"
  actions:
    - theme: brand
      text: "デモを試す"
      link: https://mail.awsl.uk/
    - theme: alt
      text: "CLI でデプロイ"
      link: /ja/guide/cli/pre-requisite
    - theme: alt
      text: "管理画面でデプロイ"
      link: /ja/guide/ui/d1
    - theme: alt
      text: "GitHub Actions でデプロイ"
      link: /ja/guide/actions/pre-requisite
    - theme: alt
      text: "機能ガイド"
      link: /ja/guide/features/overview

features:
  - title: "メールの送受信"
    details: "一覧と本文を並べて読み、添付ファイルを確認できます。Web、API、SMTP でテキストや HTML を送信でき、DKIM にも対応します。"
    link: /ja/guide/features/mailbox
  - title: "メールアドレス"
    details: "ドメインを選んでアドレスを作成し、認証情報やパスワードで再度開けます。メールはメールボックス設定から管理できます。"
    link: /ja/guide/features/addresses
  - title: "ユーザーアカウント"
    details: "メールでアカウントを登録し、OAuth2 やパスキーでログインできます。複数のメールボックスを紐付けて切り替えられます。"
    link: /ja/guide/features/accounts
  - title: "メール解析と AI"
    details: "Rust/WASM で MIME メールと添付ファイルを解析します。認証コードやリンクの抽出、本文の要約・翻訳も利用できます。"
    link: /ja/guide/features/ai-extract
  - title: "転送と通知"
    details: "自動返信、転送ルール、Webhook の条件を設定し、Telegram への通知や Mini App を利用できます。"
    link: /ja/guide/features/connections
  - title: "メールクライアント、API、エージェント"
    details: "IMAP・SMTP でメールクライアントに接続し、API や付属の AI エージェント用スキルからメールボックスを操作できます。"
    link: /ja/guide/features/agent-email
  - title: "管理とアクセス制御"
    details: "アクセスパスワードで非公開サイトを運用し、ユーザー、ロール、引換コード、レート制限、統計、クリーンアップを管理できます。"
    link: /ja/guide/features/operations
  - title: "Cloudflare へのデプロイとストレージ"
    details: "独自ドメインと Cloudflare の無料枠で Workers、Pages、D1、Email Routing を使って構築できます。添付ファイルは S3 または R2 に保存できます。"
    link: /ja/guide/quick-start
---
