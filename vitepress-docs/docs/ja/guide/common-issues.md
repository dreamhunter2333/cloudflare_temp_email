# よくある質問 {#faq}

> [!NOTE] 注意
> ここで解決策が見つからない場合は、`Github Issues`で検索したり質問したり、Telegramグループで相談してください。

## 一般 {#general}

| 問題                                                  | 解決策                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Cloudflare Workersを使用して認証された転送アドレスにメールを送信する | CFのAPIを使用して送信する。CFに紐付けられた受信者アドレス、つまりCF EMAIL転送先アドレスのみがサポートされます。 |
| 複数のドメインを結合する                               | 各ドメインは、ワーカーへのメール転送を設定する必要があります                                         |
| サブドメインはメールを受信できません                         | サブドメインは、独自のDNSレコードとCatch-allルールを持つ形で、Cloudflare上で**個別に**Email Routingを有効にする必要があります。apexドメインのみで有効にしてもサブドメインには適用されません。[Email Routing](/ja/guide/email-routing)をご参照ください。 |
| 以前使用したメールボックスを再作成すると、そのアドレスが既に存在することがわかります。 | アドレスは有効期限が切れたり、他のユーザーによって再作成されたり結合されたりした可能性があるため、通常のユーザーは直接回復することはできません。管理者アクセス権がある場合は、管理者アドレスリストでアドレスを探し、そのアドレス認証情報を取得してから、再度対象ユーザーに結合してください。 |

## ワーカー関連 {#worker-related}

| 問題                                                              | 解決策                                                                    |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Uncaught Error: No such module "path". imported from "worker.js"` | [参照](/ja/guide/ui/worker)                                            |
| `No such module "node:stream". imported from "worker.js"`          | [参照](/ja/guide/ui/worker)                                            |
| `Subdomain cannot send emails`                                     | [参照](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515) |
| `Failed to send verify code: No balance`                           | 管理コンソールで無制限のメールを設定するか、送信権限ページでクォータを増やす |
| `GitHub OAuth unable to get email` / `[400]: Failed to get user email from OAuth2 provider` | GitHubテンプレートは `https://api.github.com/user` から `email` フィールドを読み取ります。GitHubアカウントが公開のメールアドレスを隠している場合、このフィールドは `null` になります。GitHubプロフィールで `Public email` を選択するか、 `User Info URL` を `https://api.github.com/user/emails`、`User Email Key` を `$[?(@.primary==true)].email`、そして `Scope` を `user:email` に変更してください。 |
| ページ初期化中に`Cannot read properties of undefined (reading 'map')`が発生しました | まず、`/open_api/settings`が有効なデータを返しているかを確認してください。直接Workerデプロイメントの場合、これは通常、Worker変数が正しく設定されていないことを意味します。そのため、`DOMAINS`や`ADMIN_PASSWORDS`などのJSON形式の変数を確認してください。もしPagesデプロイメントでこのような問題が発生する場合は、リクエストが間違ったバックエンドアドレスに送られるため、以下のPagesトラブルシューティングセクションに進んでください。 |
| Worker バックエンドは`OK`となりますが、すべてのフロントエンドリクエストで`Network Error`が表示されます。 | まず、キャッシュされた古いフロントエンドバンドルを排除するために、インコグニ토ウィンドウでフロントエンドを開きます。次に、Cloudflareのセキュリティモード（Under Attack、Bot Fight、Managed Challengeなど）がAPIドメインに適用されていないことを確認してください。これらのブラウザの挑戦はXHR/APIリクエストをブロックし、`Network Error`として表示されます。 |
| メールが急に到着し、いくつかのメールを削除しても再び動作し、ワーカーログは`D1_ERROR: Exceeded maximum DB size`を示しています | D1データベースはサイズ制限に達し、`raw_mails`の書き込みができなくなりました。古いメールを削除し、管理コンソールで自動クリーンアップを有効にし、Workerに`Settings -> Trigger Events -> Cron Triggers`のスケジュールを設定してください。そうしないと、管理者によるクリーンアップ設定が自動的に実行されません。 |

## 関連ページ {#pages-related}

| 問題           | 解決策                                                  |
| --------------- | --------------------------------------------------------- |
| `Network Error` | 最初にインコグニ토モードを使用するか、ブラウザのキャッシュとDNSキャッシュをクリアしてください。その後、ブラウザのDevToolsネットワークパネルで失敗したリクエストのURL、ステータスコード、応答内容を確認してください。 |
| ページのデプロイでは`map`エラーが表示され、また `/admin/users` / `/admin/new_address`などのAPIリクエストでは`405 Method Not Allowed`が返されます。 | これは通常、正しいフロントエンド/バックエンドのアドレスが指定されていないことによって起こります。UIガイドでZIPを生成する際に入力されるURLである`VITE_API_BASE`、または`FRONTEND_ENV`を確認してください。フロントエンドとバックエンドが別々にデプロイされ、直接Workerに接続する場合は、バックエンドWorker APIのルートURLであり、`https://`で始まり、末尾に`/`がないものであるべきです。もし`PAGE_TOML`を使用してPage Functionsを通じてバックエンドのリクエストをプロキシする場合、`VITE_API_BASE`は空のままにして、同じオリジンでのリクエストを使用できます。詳細は[Pagesフロントエンドデプロイメント](/ja/guide/ui/pages)を参照してください。 |
| ページをリフレッシュするか、直接 `/admin` や `/user` にアクセスすると 404 が返される | このプロジェクトはシングルページアプリケーション（SPA）です。UIを通じてPagesをデプロイする際、詳細オプションで「Not Found handling」を`Single-page application (SPA)`に設定してください。[Pages Frontend Deployment](/ja/guide/ui/pages)を参照してください。 |
| 管理者ログイン時、`Network Error`が表示され、リクエストは`/open_api/admin_login`です。 | フロントエンドのzipを生成する際に使用されるバックエンドAPIルートURLは、ワーダードメインではなく、Pagesドメインです。 `/admin`、`/api`、または`/`を追跡する必要はありません。 また、応答がCloudflareセキュリティチャレンジページではないことを確認してください |

## メール送信に関する {#email-sending-related}

| 問題           | 解決策                                                  |
| --------------- | --------------------------------------------------------- |
| `DEFAULT_SEND_BALANCE`を設定したが、依然として`No balance`が表示される | 設定ページをリフレッシュするか、最初に再度送信してください。 `DEFAULT_SEND_BALANCE > 0`、システムが持っているアドレスのデフォルトクォータを自動初期化するだけ **`address_sender`行はまだありません**; レガシーを含む既存の行 — `balance = 0 && enabled = 0` 行、管理者無効な行、および管理者編集された行は、ランタイムによって変更されず、管理者(enable + set Balance)によって手動で復元する必要があります。また、管理者コンソールの「No Limit Send Address List」にアドレスを追加したり、設定したりします。 `NO_LIMIT_SEND_ROLE` |
| エラー: `Please enable resend or smtp for this domain` | まず `RESEND_TOKEN` または `SMTP_CONFIG` を設定する必要があります。[メール送信の設定](/ja/guide/config-send-mail)を参照してください。 |
| `SMTP_CONFIG`は設定済みだが、送信が失敗する | JSONキーが**自分の送信ドメイン**であること（例: `your-domain.com`）を確認してください。例の`awsl.uk`ではありません。[メール送信の設定](/ja/guide/config-send-mail#send-emails-using-smtp)を参照してください。 |

## メールクライアント関連 {#mail-client-related}

| 問題           | 解決策                                                  |
| --------------- | --------------------------------------------------------- |
| `ENABLE_ADDRESS_PASSWORD`を設定したが、Foxmail/Outlookではログインできない | `ENABLE_ADDRESS_PASSWORD`は「アドレスパスワードログイン」Web APIのみを有効にします。**免責事項**は標準のIMAP / SMTPサービスを提供しています。メールクライアントを使用するには、[SMTP/IMAP プロキシサービス](/ja/guide/feature/config-smtp-proxy)をデプロイする必要があります |

## Telegram Bot {#telegram-bot}

| 問題                                                                      | 解決策                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Telgram Bot failed to get email: 400: Bad Request:BUTTON_URL_INVALID`    | tgミニアプリのURLが間違っています。ページのURLであるべきです。          |
| `Telegram bot bind error: bind adress count reach the limit`               | Worker変数 `TG_MAX_ADDRESS` を設定する必要があります。                   |

## Github Actions {#github-actions}

| 問題                                                      | 解決策                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Upstream Sync`は`workflow scope or permission to merge`を報告します | このトークンはワークフローファイルを同期する権限がありません。フォーク用に`UPSTREAM_SYNC_TOKEN`を`Contents: Read and write`および`Workflows: Read and write`に設定してください。[自動更新設定](/ja/guide/actions/auto-update)を参照してください。または、リポジトリのホームページで`Sync fork`を使用して手動で同期することもできます。 |
| Github Actionのデプロイ後、CFは常にプレビューブランチを表示します | フロントエンドブランチがGithub Actionのフロントエンドデプロイブランチと一致しているか確認するには、CFページ設定に移動してください。 |
| Page Functionsを通じてバックエンドリクエストを転送しながら、GitHub Actions の自動更新を利用する | `Deploy Frontend with page function`ワークフローを有効にし、`PAGE_TOML`シークレットを設定します。`pages/wrangler.toml`を`PAGE_TOML`にコピーし、`service`を自分のWorkerバックエンド名に変更します。このワークフローは同じオリジンリクエストを使用し、`FRONTEND_ENV`は不要です。 |
