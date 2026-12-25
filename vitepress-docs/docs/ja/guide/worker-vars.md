# Worker の環境変数 {#worker-variables}

> [!NOTE] 注意
> CLIデプロイメントの構文については、`worker/wrangler.toml.template`を参照してください。

## デフォルト値と例値 {#defaults-and-example-values}

各表は**必須**、**デフォルト／設定なし時**、**例**を分けています。 デプロイには必要な変数を設定する必要があります。 その他のデフォルト値は、変数が設定されていない場合のWorkerの実際の実行時動作を説明しています。これらは`wrangler.toml.template`からの例設定ではありません。

エントリやその注釈に別のフォールバックが記載されていない限り、`Text/JSON`ブール値は`true`のブール値または`"true"`の文字列によってのみ有効になり、設定されていない値は`false`とみなされます。 したがって、設定されていない`ENABLE_*`機能はデフォルトで無効になっており、設定されていない`DISABLE_*`制限は適用されません。 文字列、数値、配列、オブジェクトについては、各項目で記載されているunset動作を使用してください。

## コア変数 {#core-variables}

| 変数名              | タイプ        | 必要です | 説明                                                            | デフォルト / 設定されていない場合 | 例                              |
| -------------------------- | ----------- | -------- | ---------------------------------------------------------------------- | -------------------- | ------------------------------------ |
| `DOMAINS`                  | JSON        | はい      | 一時的なメール用のドメインがすべて対応し、複数のドメインをサポート             | なし                 | `["awsl.uk", "dreamhunter2333.xyz"]` |
| `JWT_SECRET`               | テキスト/シークレット | はい      | ログインや認証で使用されるJWTの署名に使用される秘密キーです。`openssl rand -hex 32`で生成されたようなランダムな文字列を使用してください。 | なし | `a1b2c3d4...` |
| `ADMIN_PASSWORDS`          | JSON        | いいえ       | 管理コンソールのパスワード；管理パスワードログインは設定されていない場合、無効になります   | `[]`                 | `["123", "456"]`                     |
| `DISABLE_USER_SYSTEM`      | テキスト/JSON   | いいえ       | ユーザーシステムAPIをブロックし、ユーザーインターフェースを隠す                        | `false`              | `true` |
| `ENABLE_USER_CREATE_EMAIL` | テキスト/JSON   | いいえ       | ユーザーがメールボックスを作成できるかどうか                             | `false`              | `true` |
| `ENABLE_USER_DELETE_EMAIL` | テキスト/JSON   | いいえ       | ユーザーがメールを削除できるかどうか                                | `false`              | `true` |
| `ENABLE_MAIL_READ_STATUS`  | テキスト/JSON   | いいえ       | 読んだ/未読のメール状態を有効にする。有効にする前にデータベーススキーマをアップグレードする | `false` | `true` |
| `ENABLE_WEB_PUSH` | Text/JSON | いいえ | [新着メール通知](./feature/mailbox#web-push) · D1 `v0.0.13` | `false` | `true` |
| `VAPID_PUBLIC_KEY` | Text | いいえ | Web Push · 公開鍵 | — | Base64url |
| `VAPID_PRIVATE_KEY` | Secret | いいえ | Web Push · 秘密鍵 | — | Base64url |
| `VAPID_SUBJECT` | Text | いいえ | Web Push · 連絡先 | — | `mailto:admin@example.com` |
| `ENABLE_MAIL_PROCESSING`   | テキスト/JSON   | いいえ       | [サイトAIサービス](./feature/ai-extract#mail-processing)を通じて、自動抽出とは独立して、オンデマンドの要約や翻訳を有効にする | `false` | `true` |
| `ENABLE_CUSTOM_MAIL_PROCESSING` | テキスト/JSON | いいえ | すべてのメールボックスで[ブラウザで設定するモデル](./feature/ai-extract#custom-mail-models)を許可する | `false` | `true` |
| `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER` | テキスト/JSON | いいえ | ブラウザが提供する内容を受け取るのではなく、保存されたメールを読み取り、要約や翻訳を行う | `false` | `true` |
| `MAIL_PROCESSING_MAX_INPUT_LENGTH` | テキスト/JSON | いいえ | 両モードのモデル入力文字数の制限は最大120,000です。モデル自身の制限も引き続き適用されます。 | `24000` | `36000` |
| `MAIL_PROCESSING_PROVIDER` | テキスト        | 有効にすると | オンデマンドの要約や翻訳用のサイトモデルプロバイダー | なし | `workers-ai` |
| `MAIL_PROCESSING_MODEL`    | テキスト        | 外部APIについて | オンデマンドメール処理用のモデル名 | Workers AIのデフォルト設定のみ | `@cf/meta/llama-3.1-8b-instruct-fast` |
| `MAIL_PROCESSING_BASE_URL` | テキスト        | いいえ       | 選択した外部プロバイダ向けのオプション的なHTTPS APIプレフィックス | プロバイダーデフォルト | `https://api.openai.com/v1` |
| `MAIL_PROCESSING_API_KEY`  | 秘密      | 外部APIについて | 設定されたプロバイダーのAPIキー | なし | ワーカーシークレットとして設定 |
| `MAIL_PROCESSING_SUMMARY_PROMPT` | テキスト | いいえ | 要約のためのカスタム指示 | 内蔵説明書 | `Highlight deadlines.` |
| `MAIL_PROCESSING_TRANSLATION_PROMPT` | テキスト | いいえ | 翻訳のためのカスタム指示 | 内蔵説明書 | `Preserve paragraph breaks.` |
| `ENABLE_AI_SEND_REVIEW` | テキスト/JSON   | いいえ       | [AI による送信メール審査](./feature/ai-extract#send-review) | `false` | `true` |
| `AI_SEND_REVIEW_PROVIDER` | テキスト | いいえ | 審査プロバイダー | `workers-ai` | `openai-chat` |
| `AI_SEND_REVIEW_MODEL` | テキスト | 外部APIについて | 審査モデル | `@cf/cloudflare/clef-flash` (Workers AI) | `@cf/cloudflare/clef` |
| `AI_SEND_REVIEW_BASE_URL` | テキスト        | いいえ       | 選択した外部プロバイダ向けのオプション的なHTTPS APIプレフィックス | プロバイダーデフォルト | `https://api.openai.com/v1` |
| `AI_SEND_REVIEW_API_KEY`  | 秘密      | 外部APIについて | 設定されたプロバイダーのAPIキー | なし | ワーカーシークレットとして設定 |
| `AI_SEND_REVIEW_PROMPT` | テキスト | いいえ | 追加の審査ルール | — | `Flag fake support notices.` |
| `ENABLE_ADDRESS_EXPIRY`    | テキスト/JSON   | いいえ       | アドレスごとの選択可能な有効期限設定（`expiresAt`）、有効期限の厳格な適用、cronによるクリーンアップ機能を有効にできます。有効にする前にデータベースを`v0.0.11`にアップグレードしてください。保存された期限を削除せずに、厳格な適用やクリーンアップ機能を無効にすること | `false` | `true` |
| `ENABLE_REDEEM_CODE`       | テキスト/JSON   | いいえ       | 還元ページ、公開還元API、および管理者による還元管理を有効にする | `false` | `true` |
| `REDEEM_CODE_URL`          | テキスト        | いいえ       | 還元コードを取得するための外部URL                           | 空の状態；リンクは隠されている   | `https://example.com/redeem-codes` |

> [!IMPORTANT] `DOMAINS`と`DEFAULT_DOMAINS`は、既にCloudflareで設定されている必要があります。
> ここに入力するすべてのドメイン（`DEFAULT_DOMAINS`、`USER_ROLES.domains`、`RANDOM_SUBDOMAIN_DOMAINS`を含む）は、**Cloudflare Email Routingが有効であり、メールDNSレコードが設定されている必要があります**。 Workerがデプロイされた後、ドメインのCatch-allルールをそのWorkerに結びつけます。そうしないと、受信メールは決してWorkerに届きません。
> 設定手順については、[Cloudflare Email Routing](/ja/guide/email-routing)を参照してください。

## コンソール関連変数 {#console-related-variables}

| 変数名                  | タイプ      | 必要です | 説明                                             | デフォルト / 設定されていない場合 | 例          |
| ------------------------------ | --------- | -------- | ------------------------------------------------------- | -------------------- | ---------------- |
| `PASSWORDS`                    | JSON      | いいえ       | ウェブサイトのプライベートパスワードは、文字列配列でなければなりません（Secretsの場合はJSON配列を使用します）。有効でない設定では、パスワード保護が無効になる代わりに`500 / Invalid PASSWORDS configuration`と表示されます。 | 設定されていない、空文字、または非空のパスワードがない：公開アクセス | `["123", "456"]` |
| `ADMIN_API_IP_WHITELIST`       | JSON      | いいえ       | 管理APIのIPホワイトリスト。設定されている場合、リストに掲載されたIPのみが `/admin/*` にアクセスできる。 | `[]`; IP制限なし | `["203.0.113.10"]` |
| `DISABLE_ADMIN_PASSWORD_CHECK` | テキスト/JSON | いいえ       | 警告：Adminコンソールのパスワードやユーザー確認をスキップする     | `false`              | `true`           |

`ADMIN_API_IP_WHITELIST`が設定されていないか空の場合、ソースIPは制限されません。設定された後は、adminパスワードおよびAdminユーザートークンによるアクセスにも適用され、Cloudflareの`CF-Connecting-IP`ヘッダーのみを信頼し、そのヘッダーがないリクエストは拒否されます。

## メール関連変数 {#email-related-variables}

| 変数名                         | タイプ      | 必要です | 説明                                                                                                                                                                                                       | デフォルト / 設定されていない場合 | 例                                   |
| ------------------------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------- |
| `PREFIX`                              | テキスト      | いいえ       | 新しい`email address`名のデフォルトプレフィックス                                                                                                                                                                      | 空の状態；プレフィックスなし     | `tmp`                                     |
| `MIN_ADDRESS_LEN`                     | 数値    | いいえ       | `email address`名の最小長                                                                                                                                                                            | `1`                  | `1`                                       |
| `MAX_ADDRESS_LEN`                     | 数値    | いいえ       | `email address`名の最大長                                                                                                                                                                            | `30`                 | `30`                                      |
| `DISABLE_CUSTOM_ADDRESS_NAME`         | テキスト/JSON | いいえ       | カスタムメールアドレス名の設定を無効にする。有効にすると、ユーザーはカスタム名を入力できず、自動的に生成される。                                                                                            | `false`              | `true`                                    |
| `DISABLE_ADDRESS_UPDATED_AT`          | テキスト/JSON | いいえ       | 個別およびユーザー全体のアドレス機能の維持アップデートを停止し、内蔵の手動およびスケジュールされた非活動アドレスクリーニングを無効化します。初期のアドレスタイムスタンプ、パスワード操作、その他のクリーニング規則は変更なしです。 | `false` | `true` |
| `ADDRESS_CHECK_REGEX`                 | テキスト      | いいえ       | `email address`名の正規表現。検証用のみ使用                                                                                                                                             | 空の状態；チェックなし      | `^(?!.*admin).*`                          |
| `ADDRESS_REGEX`                       | テキスト      | いいえ       | `email address`名に含まれる違法な記号を置き換えるために使用される正規表現。一部の記号がメールの受信を妨げる可能性があるため、注意して使用する必要があります。                                                                     | `[^a-z0-9]`          | `[^a-z0-9]`                               |
| `DEFAULT_DOMAINS`                     | JSON      | いいえ       | ユーザーが利用できるデフォルトドメイン（ログインしていない、または割り当てられた役割のないユーザー）                                                                                                                                | `DOMAINS`に戻る | `["awsl.uk", "dreamhunter2333.xyz"]`   |
| `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` | テキスト/JSON | いいえ       | 明示的なドメインがない場合にアドレスを作成する際は、最初のデフォルトドメインを優先する。主にTelegram Botのシナリオ向けである。                                                                                        | `false`              | `true`                                    |
| `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` | テキスト/JSON | いいえ     | create-address APIがベースドメイン接尾辞マッチングを使用できるようにする。有効にすると、`example.com`が許可されている場合、`/api/new_address`および `/admin/new_address`は`foo.example.com`や`a.b.example.com`も受け入れることができる。 | 管理者のオーバーライドが存在しない場合は`false` | `true` |
| `RANDOM_SUBDOMAIN_DOMAINS`            | JSON      | いいえ       | ランダムまたは手動のサブドメインを許可する基本ドメイン。ランダムモードでは `name@abc.com` が `name@<random>.abc.com` になる。                                                                                              | `[]`; 無効化       | `["abc.com"]`                            |
| `RANDOM_SUBDOMAIN_LENGTH`             | 数値    | いいえ       | ランダムなサブドメイン長、有効範囲 `1-63`                                                                                                                                                                       | `8`                  | `8`                                       |
| `DOMAIN_LABELS`                       | JSON      | いいえ       | 中国語ドメインの場合は、DOMAIN_LABELSを使用してローカライズされた名前を表示します。                                                                                                                                                 | `[]`; 元の名前 | `["中文.awsl.uk", "dreamhunter2333.xyz"]` |
| `ENABLE_AUTO_REPLY`                   | テキスト/JSON | いいえ       | 自動でメール返信を許可する。送信者フィルター（`source_prefix`）は3つのモードをサポートする：すべての送信者に合致する場合は空値、`startsWith`のマッチングには接頭辞、regexマッチングには`/regex/`構文（例：`/@example\.com$/`） | `false` | `true` |
| `DEFAULT_SEND_BALANCE`                | 数値/テキスト | いいえ     | デフォルトのメール送信残高。 `0` より大きい場合、ユーザーが設定ページを開いたときや初めてメールを送信する際に自動的に初期化されます。                                                                   | `0`                  | `1`                                       |
| `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE` | テキスト/JSON | いいえ | 登録アカウントに連携したメールボックスにのみ初期送信枠を付与します。 | `false` | `true` |
| `ENABLE_ADDRESS_PASSWORD`             | テキスト/JSON | いいえ       | アドレスパスワード機能を有効にする。パスワードは新しいアドレス用に生成され、ログインや変更に使用できる。                                                                                            | `false`              | `true`                                    |
| `ADDRESS_PASSWORD_LOGIN_ONLY`         | テキスト/JSON | いいえ       | `ENABLE_ADDRESS_PASSWORD=true`で有効です。パスワードログインのみを表示し、作成時、ログイン時、認可されたアクセス時に30日間有効なメールボックスJWTを発行します。旧式の認証情報、リンク、APIアクセスは引き続き利用可能です。[メールボックスセッション](./feature/mail-api#mailbox-password-jwt-validation-and-renewal)を参照してください。 | `false` | `true` |
| `ENABLE_AGENT_EMAIL_INFO`             | テキスト/JSON | いいえ       | フロントエンドの「アドレス認証情報と接続方法」ダイアログにAIエージェントのアクセス情報を表示する（Address JWT、解析されたメールAPI、スキルリンク）                                                                           | `false`              | `true`                                    |
| `SMTP_IMAP_PROXY_CONFIG`              | JSON      | いいえ       | フロントエンドの「アドレス認証情報と接続方法」ダイアログにSMTP/IMAPプロキシ接続情報を表示する。表示用のみで、プロキシサービスは起動されず、これは別途配備する必要がある。                         | 空の状態；隠された        | 以下の例を参照してください                         |
| `SEND_MAIL_DOMAINS`                   | JSON      | いいえ       | `SEND_MAIL`バインドを使用できる送信者ドメインを制限する                                                                                                                                                     | `[]`; すべてのドメインが許可される | `["example.com", "mail.example.com"]` |

> [!NOTE]
> `DEFAULT_DOMAINS`が設定されていないか、空の配列として設定されている場合、代わりに`DOMAINS`が使用されます。
>
> `RANDOM_SUBDOMAIN_DOMAINS`は、フロントエンドのランダムおよび手動機能で共有されるベースドメインの範囲を定義します。
> サブドメインモード。Cloudflare側のサブドメインルーティングを自動で作成することはありません。
>
> `name@<random>.abc.com`のようなアドレスに実際にメールを受信するには、**ワイルドカードを追加する必要があります
> `*` DNSにおけるベースドメイン下のMXレコード** - アペックスの既存のMXレコードをコピーすることで
> ホスト `*`（各レコードの優先度とターゲットを保持）。Cloudflare Email Routingは対応していない
> サブドメインにApex設定を継承する — 参照してください
> [Cloudflareメールルーティング — サブドメイン](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> ドキュメント
> [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035) と
> [サブドメインのメール設定](/ja/guide/feature/subdomain)。
>
> サブドメインアドレスは通常、受信用に最適です。送信する場合はメインドメインを使用することをおすすめします。
> ドメイン。
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH`は、それらのフロントエンドモードとは独立しています。APIを利用可能にします。
> 呼び出し側は、他の許可されたベースドメインの下で、`foo.example.com`のようなサブドメインを**直接指定**します。
>
> 環境変数で `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` を明示的に `false` にすると、この機能はサイト全体で無効になります。
> それ以外の場合は管理画面で保存した設定が優先されます。
> 管理画面で設定していなければ、環境変数の値が使われます。
>
> 管理画面には **環境変数に従う**、**強制的に有効化**、**強制的に無効化** の 3 つの選択肢があります。
> **環境変数に従う** を保存すると管理画面での上書きが解除され、
> 未設定時の動作に戻ります。
>
> `SEND_MAIL_DOMAINS`は`SEND_MAIL`バインドのフォールバックパスにのみ影響します。
> `/admin/send_mail_by_binding`。これはResend、SMTP、または`verifiedAddressList`には影響しません。
>
> `SMTP_IMAP_PROXY_CONFIG` 例:
>
> ```json
> {
>   "smtp": { "host": "smtp.example.com", "port": 8025, "starttls": true },
>   "imap": { "host": "imap.example.com", "port": 11143, "starttls": true }
> }
> ```
>
> SMTPとIMAPは異なるホスト名を使用でき、これはリバースプロキシや別々のポートマッピングに役立ちます。

## メール受信に関連する変数 {#email-reception-related-variables}

| 変数名                   | タイプ      | 必要です | 説明                                                                                                            | デフォルト / 設定されていない場合 | 例                    |
| ------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------- | -------------------------- |
| `BLACK_LIST`                    | テキスト      | いいえ       | 送信者のキーワードをカンマ区切りで指定します。SMTP エンベロープ送信者と `From` の全アドレスを大文字と小文字を区別して部分一致で照合し、表示名は無視します。既定では受信を拒否しますが、[迷惑メールへの移動](./feature/admin#received-email-sender-blocklist)も選べます。 | 空の状態；ブロッキングなし | `gov.cn,edu.cn` |
| `ENABLE_CHECK_JUNK_MAIL`        | テキスト/JSON | いいえ       | ジャンクメールチェックを有効にするかどうか。以下の2つのリストと共に使用される。                                                | `false`              | `true`                     |
| `JUNK_MAIL_CHECK_LIST`          | JSON      | いいえ       | 存在確認；登録された失敗/エラー結果は無効となり、`none`およびSPF/DKIMの`neutral`は存在しないとみなされる  | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `JUNK_MAIL_FORCE_PASS_LIST`     | JSON      | いいえ       | 厳格なパスチェック。すべての項目は明示的に `pass` を返す必要があり、そうでなければ無効とみなされます。                           | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `FORWARD_ADDRESS_LIST`          | JSON      | いいえ       | Cloudflareを通じたグローバルな外部のみ転送；内部メールボックス送信は使用しない                                | `[]`; 無効化       | `["xxx@xxx.com"]`          |
| `REMOVE_EXCEED_SIZE_ATTACHMENT` | テキスト/JSON | いいえ       | 添付ファイルが2MBを超える場合は削除してください。解析のため、メール内の情報が一部失われる可能性があります。                                   | `false`              | `true`                     |
| `REMOVE_ALL_ATTACHMENT`         | テキスト/JSON | いいえ       | すべての添付ファイルを削除してください。解析のため、メールに一部の情報が失われる可能性があります。                                                 | `false`              | `true`                     |
| `ENABLE_MAIL_GZIP`              | テキスト/JSON | いいえ       | 有効にすると、新しいメールはgzip圧縮され、`raw_blob`列に保存されることでD1データベースのスペースを節約します。既存のテキスト形式の`raw`データは自動的に読み取り可能です。**有効にする前に、まずデータベース移行を実行してください（`Admin -> Quick Setup -> Database -> Migrate Database`または`POST /admin/db_migration`）ことで、`raw_blob`列が存在することを確認しましょう。この機能は圧縮/解圧にCPUオーバーヘッドを発生させるため、有料のCloudflare Workerプランで有効にすることを推奨します。** | `false` | `true` |
| `ENABLE_RAW_MAIL_CHUNKS`        | テキスト/JSON | いいえ       | 有効にすると、原始内容（またはgzipデータ）が1,000,000バイトを超える新しいメールが`raw_mail_chunks`テーブル内のチャンクとして保存されるため、D1の2MBの行数制限に引っかからなくなります。**分割書き込みを有効にする前にデータベースを移行してください（`Admin -> Quick Setup -> Database -> Migrate Database`または`POST /admin/db_migration`）；移行前は、有効にしていてもメールは以前の方法で保存されます。** 有効を解除すると、新しいメールは従来の方法で保存され、チャンク化されたメールは読み取り可能な状態が保たれます。 | `false` | `true` |
| `CLEANUP_BATCH_SIZE`            | 数値    | いいえ       | 内蔵のメール処理、送信メール処理、アドレスクリーニングタスクの毎回の制限値は `1-5000` の有効範囲です。値が小さいほど毎回のD1圧力が低減し、値が大きいほどバックログがより迅速に解消されます。 | `3000` | `3000` |

> [!NOTE]
> 認証結果は標準に従います。SPF `none`とは利用可能なドメインやSPFレコードが見つからなかったことを意味し、SPF `neutral`も`none`と同様に扱われる必要があります。 DKIM `none`はメッセージが署名されていないことを意味し、DKIM `neutral`も同様に署名されていないとみなされます。 DMARC `none`は、適用可能なDMARCポリシーが見つからないことを意味します。 登録されていない結果やサポートされていないメソッドバージョンは無視されます。`JUNK_MAIL_CHECK_LIST`ではこれらの結果は存在しないと扱われるが、`JUNK_MAIL_FORCE_PASS_LIST`では明示的なサポートされた`pass`が必要です。
>
> `ENABLE_MAIL_GZIP`は、書き込み時のgzip圧縮と読み込み時の解圧にCPUコストをかける。無料プランを利用しているワーカーはCPU制限に達する可能性が高いため、有料プランを利用することをお勧めします。
>
> `Junk mail checking`および`attachment removal`は電子メールのparsing、自由な層CPUが限られるです、大きい電子メールのparsingのタイムアウトを引き起こすかもしれません
>
> より強力なメール解析機能が必要な場合
>
> [メール解析にWASMを使用するWorkerの設定](/ja/guide/feature/mail_parser_wasm_worker)を参照してください。

## Webhook関連変数 {#webhook-related-variables}

| 変数名    | タイプ      | 必要です | 説明                                       | デフォルト / 設定されていない場合 | 例            |
| ---------------- | --------- | -------- | ------------------------------------------------- | -------------------- | ------------------ |
| `ENABLE_WEBHOOK` | テキスト/JSON | いいえ       | Webhookを有効にするかどうか                         | `false`              | `true`             |
| `FRONTEND_URL`   | テキスト      | いいえ       | フロントエンドURL。WebhookメールURLの送信に使用される | 空                | `https://xxxx.xxx` |
| `BACKEND_URL`    | テキスト      | いいえ       | 署名された添付ファイルリンクの公開バックエンド基準URL | 空の状態；添付ファイルのURLは省略 | `https://temp-email-api.example.com` |

> [!NOTE]
> Webhook機能にはメール解析が必要で、無料トierのCPU制限があり、大規模なメール解析のタイムアウトが発生する可能性があります。
>
> より強力なメール解析機能が必要な場合
>
> [メール解析にWASMを使用するWorkerの設定](/ja/guide/feature/mail_parser_wasm_worker)を参照してください。

## ユーザー関連変数 {#user-related-variables}

| 変数名                         | タイプ      | 必要です | 説明                                                                                          | デフォルト / 設定されていない場合 | 例   |
| ------------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `USER_DEFAULT_ROLE` | テキスト | いいえ | メール検証を有効にした登録と、初回の OAuth2 ログインで付与する既定ロール。 `ADMIN_USER_ROLE` と同じ値にしないでください。 | 空の状態；ロールが割り当てられていない | `vip` |
| `ADMIN_USER_ROLE`                     | テキスト      | いいえ       | `ADMIN_USER_ROLE`と同じ役割のユーザーは、管理コンソールにアクセスできます。                               | 空の状態；どの役割もAdminアクセス権を与えられない | `admin` |
| `USER_ROLES`                          | JSON      | いいえ       | カスタムユーザーロールリスト。`role`はカスタム名であり、`vip`と`admin`は例に過ぎません。             | `[]`                 | 以下をご覧ください |
| `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` | テキスト/JSON | いいえ       | 匿名ユーザーのメールボックスの作成を無効にする。有効にすると、ユーザーはログイン後にのみアドレスを作成できる。   | `false`              | `true`    |
| `NO_LIMIT_SEND_ROLE`                  | テキスト      | いいえ       | 無制限のメールを送信できる役割、カンマで区切られた複数の役割                             | 空の状態；すべてのロールがバランスチェックを実行する | `vip,admin` |

> [!NOTE] USER_ROLES ユーザー役割設定
>
> - ロール名はデプロイヤーによって定義されます。例での`vip`と`admin`は内蔵ロールではありません。`USER_DEFAULT_ROLE`、`ADMIN_USER_ROLE`、`NO_LIMIT_SEND_ROLE`は、同じロール名でこれらの設定を指します。
> - `domains`が空の場合は`DEFAULT_DOMAINS`が使用されます。また`DEFAULT_DOMAINS`も空の場合は`DOMAINS`に切り替えられます。
> - プレフィックスがnullの場合はデフォルトのプレフィックスが使用され、空文字列の場合はプレフィックスは使用されません。
>
> UIを通じてデプロイする場合、以下の形式で`USER_ROLES`を設定します: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`
>
> CLIを使用してデプロイする場合は、`worker/wrangler.toml.template`を参照し、以下の形式で`USER_ROLES`を設定します： `[{ domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "vip", prefix = "vip" }, { domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "admin", prefix = "" }]`

## Web関連変数 {#web-related-variables}

| 変数名              | タイプ        | 必要です | 説明                                                              | デフォルト / 設定されていない場合 | 例               |
| -------------------------- | ----------- | -------- | ------------------------------------------------------------------------ | -------------------- | --------------------- |
| `DEFAULT_LANG`             | テキスト        | いいえ       | ワーカーエラーメッセージのデフォルト言語で、`zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`をサポートする                | 一般APIは`en`にフォールバックし、Telegramは`zh`にフォールバックする | `zh` |
| `TITLE`                    | テキスト        | いいえ       | カスタムフロントエンドページウェブサイトタイトル、HTML対応                        | 内蔵のローカライズされたタイトル | `Custom Title`    |
| `ANNOUNCEMENT`             | テキスト        | いいえ       | カスタムフロントエンドページの告知、HTML対応                         | 空の状態；隠された        | `Custom Announcement` |
| `ALWAYS_SHOW_ANNOUNCEMENT` | テキスト/JSON   | いいえ       | 変更されない場合でも常に告知を表示するか               | `false`              | `true`                |
| `COPYRIGHT`                | テキスト        | いいえ       | カスタムフロントエンドのフッターテキスト、HTML対応                               | `Dream Hunter`       | `Custom Copyright`    |
| `ADMIN_CONTACT`            | テキスト        | いいえ       | 管理者連絡先情報は、任意の文字列で構成可能                             | 空の状態；隠された        | `xxx@gmail.com`       |
| `DISABLE_SHOW_GITHUB`      | テキスト/JSON   | いいえ       | GitHubリンクを全体的に隠す                                            | `false`; 表示可能     | `true`                |
| `DISABLE_SHOW_GITHUB_FOR_USER` | テキスト/JSON | いいえ     | 通常ユーザーにはGitHubリンクを隠し、管理者ユーザーには表示を保つ | `false`; 表示可能 | `true` |
| `STATUS_URL`               | テキスト        | いいえ       | ステータス監視ページのURL。設定されている場合はステータスメニューボタンが表示される     | 空の状態；隠された        | `https://status.example.com` |
| `CF_TURNSTILE_SITE_KEY`    | テキスト/シークレット | いいえ       | トゥルンスティルCAPTCHA設定（新しいアドレス作成、登録コードなど用） | 空の状態；関連するチェックが無効 | `xxx` |
| `CF_TURNSTILE_SECRET_KEY`  | テキスト/シークレット | いいえ       | トゥルンスティルCAPTCHA設定（新しいアドレス作成、登録コードなど用） | 空の状態；関連するチェックが無効 | `xxx` |
| `ENABLE_GLOBAL_TURNSTILE_CHECK` | テキスト/JSON | いいえ   | すべてのログインフォーム（管理者ログイン、ユーザーログイン、住所パスワードログイン）でグローバルなTurnstile CAPTCHAを有効にするには、上記のTurnstileキーが必要です。 | `false` | `true` |

## Telegram Bot関連変数 {#telegram-bot-related-variables}

| 変数名        | タイプ      | 必要です | 説明                                                                 | デフォルト / 設定されていない場合 | 例 |
| -------------------- | --------- | -------- | --------------------------------------------------------------------------- | -------------------- | ------- |
| `TELEGRAM_WEBHOOK_SECRET` | シークレット | いいえ | Telegram Webhook の配信を認証します。従来の設定では未設定にできます。 [Telegram](./feature/telegram.md#webhook-authentication) | — | — |
| `TG_MAX_ADDRESS`     | 数値    | いいえ       | Telegram Botに結びつけられる最大メールボックス数           | `5`                  | `5`     |
| `TG_BOT_INFO`        | テキスト      | いいえ       | 事前定義されたボット情報により、Webhookの遅延を減らすことができる                              | 空の状態；実行時でクエリされる | `{}` |
| `TG_ALLOW_USER_LANG` | テキスト/JSON | いいえ       | ユーザーが `/lang`コマンドを使って言語を切り替えることができる                          | `false`              | `true`  |
| `ENABLE_TG_PUSH_ATTACHMENT` | テキスト/JSON | いいえ | Telegramプッシュを通じてメール添付ファイルを送信する機能を有効にする。ファイルあたり50MBの制限あり | `false` | `true` |

> [!NOTE]
> Telegramの機能にはメール解析が必要で、無料トierのCPU制限があり、大規模なメール解析のタイムアウトが発生する可能性があります。
>
> より強力なメール解析機能が必要な場合
>
> [メール解析にWASMを使用するWorkerの設定](/ja/guide/feature/mail_parser_wasm_worker)を参照してください。

## メール転送に関連する変数 {#email-forwarding-related-variables}

`DOMAINS`に記載されたドメインのアドレスを対象とするAdminまたは`SUBDOMAIN_FORWARD_ADDRESS_LIST`ルールは、保存、抽出、通知のための受信処理を再利用しますが、再び転送や自動応答は行いません。 不明なアドレスは、既存の受信者拒否設定に従います。 デフォルトでは元データが保持されます。送信が成功した後にメール処理の終了時に現在の元データを削除するため、ルールで「転送後に元データを削除」を有効にしてください。`FORWARD_ADDRESS_LIST`はCloudflareを通じて外部アドレスにのみ転送し、内部メールボックスの配送は使用しません。 データベースの移行は不要です。

| 変数名                     | タイプ | 必要です | 説明                                                                              | デフォルト / 設定されていない場合 | 例   |
| --------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------- | -------------------- | --------- |
| `SUBDOMAIN_FORWARD_ADDRESS_LIST`  | JSON | いいえ       | サブドメイン/ルール転送設定。ドメインとソースの正規表現によるフィルタリングが可能  | `[]`; 無効化       | 以下をご覧ください |

> [!NOTE] SUBDOMAIN_FORWARD_ADDRESS_LISTの構成
>
> v1.2.0では、送信者アドレスの正規表現によるフィルタリングのために、`sourcePatterns`と`sourceMatchMode`フィールドが追加されました。
>
> - `domains`: 対象ドメインリスト。空の場合はすべてのドメインに該当する
> - `forward`: 転送先アドレス
> - `deleteOriginal`: このルールが成功した後、メール処理の最後に元のメールを削除する（オプション、デフォルトは`false`）。自己転送や失敗は削除されない。削除後、元のメールや添付ファイルのリンクは機能しなくなる。
> - `sourcePatterns`: ソースアドレスの正規表現リスト（オプション）
> - `sourceMatchMode`: マッチモード。`any`（任意のものをマッチする、デフォルト）または`all`（全てをマッチする）
> - `recipientPatterns`, `recipientMatchMode`: 受信者用の正規表現リストと、`any`（デフォルト）/`all`のマッチングモード。送信者フィルターと同じ動作を使用します。
>
> ドメイン、送信者、受信者のフィルターはすべて一致する必要があります。空のフィルターは無視されます。 正規表現のマッチングは、MIMEヘッダーではなく、完全な住所について大文字小文字を区別しない。 例えば、`{"domains":["example.com"],"forward":"admin@example.com","recipientPatterns":["^[^@]*admin[^@]*@"]}`は、`admin`が含まれる受信者を内部のadminメールボックスにルーティングします。 元受信者が登録されたメールボックスではない場合は、「未知のアドレスからのメールの受信をブロックする」機能を無効にする。 既存の拒否、転送、削除機能は変更なし。データベースの移行は不要です。
>
> 転送用の正規表現は最大 200 文字です。文字数だけでは ReDoS を防げないため、計算量の大きいバックトラックがないか確認してください。
>
> ```toml
> SUBDOMAIN_FORWARD_ADDRESS_LIST = """
> [
>     {"domains":[""],"forward":"xxx1@xxx.com"},
>     {"domains":["subdomain-1.domain.com","subdomain-2.domain.com"],"forward":"xxx2@xxx.com"},
>     {"domains":["example.com"],"forward":"admin@xxx.com","sourcePatterns":[".*@github.com",".*@gitlab.com"],"sourceMatchMode":"any"}
> ]
> """
> ```

## その他の変数 {#other-variables}

| 変数名           | タイプ      | 必要です | 説明                                                                                                                                                                                                                                                   | デフォルト / 設定されていない場合 | 例   |
| ----------------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `ENABLE_ANOTHER_WORKER` | テキスト/JSON | いいえ       | 他のWorkerがメールを処理できるようにするか                                                                                                                                                                                                             | `false`              | `true`    |
| `ANOTHER_WORKER_LIST`   | JSON      | いいえ       | - メールを処理する他のWorkerの設定；複数のWorkerを設定可能 <br/> - キーワードでフィルタリングし、バインドされたWorkerのメソッドを呼び出す（デフォルトのメソッド名は`rpcEmail`）<br/> - `keywords`は必須；そうでないとワーカーはトリガーされない | `[]` | 以下をご覧ください |

> [!NOTE]
> `ANOTHER_WORKER_LIST`設定例
>
> ```toml
> #ANOTHER_WORKER_LIST ="""
> #[
> #    {
> #        "binding":"AUTH_INBOX",
> #        "method":"rpcEmail",
> #        "keywords":[
> #            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
> #            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
> #        ]
> #    }
> #]
> #
> ```
