# 管理画面の使い方 {#admin-walkthrough}

管理パスワードや管理ロールを持つアカウントを使用して `/admin` から管理コンソールを開く。[管理アクセスと権限](./admin)

## メールボックス、ユーザー、役割 {#mailboxes-users-and-roles}

- **メールボックス管理**では、アドレスを検索または並べ替え、メール数を確認し、バッチでアドレスを作成し、既存のメールボックスを管理します。
- **メール**セクションを使用して、受信したメール、宛先不明のメール、送信されたメールを確認します。
- 送信権限を付与または制限するには、送信者アクセス設定を使用します。

[メールボックス管理とバッチエクスポート](./admin) · [送信設定](../config-send-mail)

[![アドレスごとの操作機能付き管理メールボックス一覧](/screenshots/addresses-ja.webp)](/screenshots/addresses-ja.webp)

- **User**では、アカウントの結合されたアドレスを確認したり、役割を割り当てたり、アクセスを管理したりします。
- ロールごとの制限は、ユーザーが結びつけるアドレスの数をどのように制御するかを決定します。
- Workerの設定では、役割によってドメインやプレフィックスを制限することも可能です。

[ユーザー管理](./admin-user-management) · [Worker変数](../worker-vars)

[![管理コンソール内のアカウント一覧](/screenshots/users-ja.webp)](/screenshots/users-ja.webp)

[![2つの例の役割におけるアドレス制限](/screenshots/roles-ja.webp)](/screenshots/roles-ja.webp)

- **ユーザー**タブの**OAuth2**設定を使用してプロバイダを登録し、コールバックを設定します。

[OAuth2ガイド](./user-oauth2)

[![OAuth2プロバイダーの設定](/screenshots/oauth-ja.webp)](/screenshots/oauth-ja.webp)

## 悪用対策とAI {#abuse-controls-and-ai}

- メールボックス管理には、IPとASNの制限、指紋ブロック、リクエスト制限、送信者アクセス機能が含まれます。
- オペレーターは、サイトパスワード、Turnstile、スパム規則、転送設定も行うことができます。

[管理者アクセス制御](./admin) · [ワーカー設定](../worker-vars) · [受信メールの送信者ブロックリスト](./admin#received-email-sender-blocklist)

[![IPとリクエスト制限設定](/screenshots/access-ja.webp)](/screenshots/access-ja.webp)

- AI抽出許可リストでは、受信したコードやリンクを処理できるメールボックスを選択できます。
- 抽出はローカルルールや設定されたAIモデルをサポートします。
- オンデマンドの要約や翻訳には別々の設定があります。

[AI設定](./ai-extract)

[![AI抽出アドレス許可リスト](/screenshots/ai-ja.webp)](/screenshots/ai-ja.webp)

## 引換コード {#redemption-codes}

- メリットタイプを選択し、コードをバッチで生成した後、検索、無効化、または必要に応じてコードをエクスポートします。
- ユーザーは権利を請求する前にコードを確認することができます。

[レンディングコードガイド](./redeem-code)

[![リワードコードの種類とバッチ操作](/screenshots/redeem-ja.webp)](/screenshots/redeem-ja.webp)

## データベース、統計情報、クリーニング {#database-statistics-and-cleanup}

- **クイック設定 → データベース**では、実行中のスキーマと期待されるスキーマバージョンが表示されます。
- 必要に応じてデータベースの初期化や移行を行うには、このページを使用してください。
- 使用量と容量を比較するためにD1プランを選択します。
- アドレス有効期限やチャンク化された生のメールなどのオプション機能では、スキーマの移行が必要になることがあります。

[D1設定](../ui/d1) · [Worker機能フラグ](../worker-vars)

[![スキーマバージョンとD1ストレージ容量](/screenshots/database-ja.webp)](/screenshots/database-ja.webp)

- **統計**では、メール、住所、アカウントの総数および日次傾向が表示されます。
- 受信メール、送信メール、登録、新しい住所の変化を調べるために、時間範囲を選択してください。

[統計情報の詳細](./admin#statistics)

[![サンプルデータからの日次トレンドを含む管理画面統計](/screenshots/statistics-ja.webp)](/screenshots/statistics-ja.webp)

- **メンテナンス**で、クリーンアップのカテゴリと年齢制限を選択します。
- クリーンアップを実行する前やスケジュールタスクを有効にする前に、確認してください。
- スケジュールされたクリーンアップには、Workerのcronトリガーが必要です。
- ポリシーは、古いメール、非活動中または未バウンドのメールボックス、および有効期限が切れたアドレスを対象としています。

[Cron設定](../worker-vars)

[![スケジュールされたまたは手動でのクリーニングのメンテナンス制御](/screenshots/cleanup-ja.webp)](/screenshots/cleanup-ja.webp)
