# 接続と外部連携 {#connections-and-integrations}

## Webhookとメッセージフィルター {#webhooks-and-message-filters}

- **メールボックス → Webhook設定**を開く。
- プリセットを選択するか、宛先、HTTPメソッド、ボディテンプレートを指定してください。
- 視覚フィルターまたはJSONフィルターを使用して選択したメッセージをマッチさせ、フィルターをメッセージに対してチェックした後、保存前に通知をテストします。
- 管理者は、グローバルなWebhookやアドレス許可リストも設定できます。

[フィールド、演算子、テンプレート](./webhook)

[![プリセットとビジュアルフィルターを備えたWebhookエディタ](/screenshots/webhook-ja.webp)](/screenshots/webhook-ja.webp)

## Telegram {#telegram}

- **Admin → Telegramボット**でボットを接続し、通知対象を設定します。
- ユーザーはメールボックスを結びつけ、Telegramで受信メッセージを読み取り、設定された場合はMini Appを開くことができます。

[ボットの設定、コマンド、Mini App](./telegram)

[![Telegramボット接続と通知設定](/screenshots/telegram-ja.webp)](/screenshots/telegram-ja.webp)

## メールクライアント、API、AIエージェント {#mail-clients-the-api-and-ai-agents}

| 接続 | 使い方 |
| --- | --- |
| SMTPとIMAP | プロキシをデプロイし、ホスト、ポート、TLSを設定します。その後、メールクライアントにメールボックスを追加します。SMTPがメッセージを送信し、IMAPがそれらを読み取ります。[プロキシの設定](./config-smtp-proxy) |
| メールボックスAPI | [アドレスを作成する](./new-address-api)、その認証情報を使って[メールを読む](./mail-api)または[メールを送信する](./send-mail-api)ことができ、使用後は[アドレスを削除する](./delete-address)ことができます。 |
| AIエージェント | **メールボックス設定**で、認証パネルを開きます。解析されたメッセージを読み取ったり、返信を送信したりするために、APIベースURLとメールボックスの認証情報をバンドルされたスキルに入力してください。[エージェントの設定](./agent-email) |

`ENABLE_AGENT_EMAIL_INFO` を有効にすると、認証情報ダイアログに AI エージェントの接続手順が表示されます。

[![AI エージェントの設定とサンプル認証情報](/screenshots/agent-ja.webp)](/screenshots/agent-ja.webp)

![メールクライアントにおけるIMAPおよびSMTPアカウント設定](/feature/imap.png)

## ルーティング、パーサリング、拡張 {#routing-parsing-and-extensions}

- Workerに受信メッセージを送信するために、[Cloudflare Email Routing](../email-routing)を設定します。オペレーターは、[Worker設定](../worker-vars)でグローバル転送先や、ドメイン、送信者、受信者に合致するルールを設定できます。
- Rust/WASMパーサーはMIMEメッセージと添付ファイルを処理します。別のパーサーが必要な統合環境の場合は、[パーサーWorkerの設定](./mail_parser_wasm_worker)に従ってください。
- 追加のWorkerは、Webhookステップの後でRPCサービスバインドを通じてメッセージを処理することができる。[Worker拡張機能](./another-worker-enhanced)
- フロントエンドデプロイ設定には、Google Adsと分析オプションが含まれます。[Google Adsの設定](./google-ads) · [フロントエンド変数](../frontend-vars)

[![ドメイン・送信者・宛先に基づく転送ルール](/screenshots/forwarding-ja.webp)](/screenshots/forwarding-ja.webp)
