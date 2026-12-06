# GitHub Actions でデプロイ {#deploy-via-github-actions}

::: warning 注意
現在はWorkerとPagesのデプロイのみ対応しています。
何か問題が発生した場合は、`GitHub Issues`を通じて報告してください。ありがとうございます。

`worker.dev`ドメインは中国ではアクセスできません。カスタムドメインを使用してください。
:::

## デプロイ手順 {#deployment-steps}

### リポジトリをフォークし、アクションを有効にする {#fork-repository-and-enable-actions}

- GitHubでこのリポジトリをフォークする
- リポジトリの`Actions`ページを開く
- `Deploy Backend` を見つけて `enable workflow` をクリックして `workflow` を有効にします。
- 直接Workerと通信する別々のフロントエンドとバックエンドのデプロイが必要な場合は、`Deploy Frontend`を探し、`enable workflow`をクリックして`workflow`を有効にします。
- Page Functionsがバックエンドリクエストを転送するページデプロイが必要な場合は、`Deploy Frontend with page function`を探し、`enable workflow`をクリックして`workflow`を有効にします。

### Secretsの設定 {#configure-secrets}

次に、リポジトリページの`Settings` -> `Secrets and variables` -> `Actions` -> `Repository secrets`に移動し、以下の`secrets`を追加してください：

- 一般的な `secrets`

   | 名前                    | 説明                                                                                                            |
   | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
   | `CLOUDFLARE_ACCOUNT_ID` | CloudflareアカウントID、[参照ドキュメント](https://developers.cloudflare.com/workers/wrangler/ci-cd/#cloudflare-account-id) |
   | `CLOUDFLARE_API_TOKEN`  | Cloudflare APIトークン、[参照ドキュメント](https://developers.cloudflare.com/workers/wrangler/ci-cd/#api-token)           |
   | `UPSTREAM_SYNC_TOKEN`  | (オプション) `Upstream Sync` でのみ使用。`Contents: Read and write` および `Workflows: Read and write` を使用して、自分のフォークに限定された細かいPATを設定します。設定されていない場合はデフォルトで `GITHUB_TOKEN` が使用されます。[auto-update設定](./auto-update.md)を参照してください。 |

- Worker バックエンド `secrets`

   | 名前                           | 説明                                                                                                                                    |
   | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
   | `BACKEND_TOML`                 | バックエンド設定ファイル、[こちらを参照](/ja/guide/cli/worker.html#modify-wrangler-toml-configuration-file)                                      |
   | `DEBUG_MODE`                   | (オプション)デバッグモードを有効にするかどうか。`true`に設定すると有効になります。デフォルトでは、WorkerのデプロイメントログはGitHub Actionsページに出力されませんが、これを有効にすると出力されます。 |
   | `BACKEND_USE_MAIL_WASM_PARSER` | (オプション) メールを解析する際にWASMを使用するかどうか。`true`に設定すると有効になります。機能については、[WorkerをWASMメールパーサーで使用する設定](/ja/guide/feature/mail_parser_wasm_worker)を参照してください。 |
   | `USE_WORKER_ASSETS`            | （オプション）フロントエンドアセットを含むWorkerをデプロイし、`true`に設定して有効にする                                                                         |

バックエンドのワークフローでは、`BACKEND_USE_MAIL_WASM_PARSER` と `USE_WORKER_ASSETS` は対応するシークレットが空でなければ有効になります。無効にするにはシークレットを削除するか空にしてください。

- ページフロントエンド `secrets`

   > [!warning] 注意
   > フロントエンドアセットを含むWorkerをデプロイすることを選択した場合、これらの`secrets`は不要です

   | 名前               | 説明                                                                                                                                                                      |
   | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `FRONTEND_ENV`     | `Deploy Frontend`ワークフローで使用されるフロントエンド設定ファイル。`frontend/.env.example`の内容をコピーし、[フロントエンド変数](/ja/guide/frontend-vars)に従って変更してください。 |
   | `FRONTEND_NAME`    | Cloudflare Pagesで作成したプロジェクト名は、[UI](https://temp-mail-docs.awsl.uk/ja/guide/ui/pages.html)または[コマンドライン](https://temp-mail-docs.awsl.uk/ja/guide/cli/pages.html)を通じて作成できます。 |
   | `FRONTEND_BRANCH`  | (オプション)ページデプロイ用ブランチで、設定をしなくてもよい。デフォルトは`production`です。                                                                                      |
   | `PAGE_TOML`        | (オプション) `Deploy Frontend with page function`ワークフローでのみ使用されます。バックエンドのリクエストを転送するためにページ機能を使用する場合に必要です。`pages/wrangler.toml`から内容をコピーし、`service`フィールドを実際の状況に応じてWorker バックエンド名に変更してください。このワークフローではPagesモードでフロントエンドを構築し、同じオリジンリクエストを使用するため、`FRONTEND_ENV`を読み取りません。 |
   | `TG_FRONTEND_NAME` | （オプション）Cloudflare Pagesで作成したプロジェクト名。これは`FRONTEND_NAME`と同じです。Telegram Mini Appの機能が必要な場合はこれを入力してください。                                  |

`PAGE_TOML` のトップレベルの `name` には Cloudflare Pages のプロジェクト名を、`service` には Worker 名を入力します。

### デプロイ {#deploy}

- リポジトリの`Actions`ページを開く
- `Deploy Backend`を探し、`Run workflow`をクリックしてブランチを選択し、手動でデプロイします。
- 直接Workerと通信する別々のフロントエンドとバックエンドのデプロイが必要な場合は、`Deploy Frontend`を探し、`Run workflow`をクリックしてブランチを選択し、手動でデプロイします。
- Page Functionsがバックエンドリクエストを転送するページのデプロイが必要な場合は、`Deploy Frontend with page function`を探し、`Run workflow`をクリックして手動でデプロイします。

受信をテストする前に Email Routing を有効にし、Catch-all ルールをデプロイした Worker に向けます。[メールルーティングを設定する](../email-routing)

### ページ機能転送による自動更新 {#auto-update-with-page-functions-forwarding}

自動更新に`Upstream Sync`を使用し、またPagesがPage Functionsを通じてバックエンドリクエストを転送したい場合は、`Deploy Frontend`の代わりに`Deploy Frontend with page function`ワークフローを使用してください。

- `Upstream Sync`、`Deploy Backend`、および`Deploy Frontend with page function`を有効にする
- `pages/wrangler.toml`の内容をコピーして、`PAGE_TOML`リポジトリのシークレットを設定します。
- `PAGE_TOML`の`service`フィールドを、自分のWorkerバックエンド名に変更してください。
- このワークフローでは `pnpm build:pages` を実行し、同じオリジンを持つフロントエンドのリクエストを使用し、`FRONTEND_ENV` を読み取りません。
- 各`Upstream Sync`が完了した後、`PAGE_TOML`が設定されている場合、`Deploy Frontend with page function`が自動的にフロントエンドをデプロイします。

## 自動更新の設定方法 {#how-to-configure-auto-update}

1. リポジトリの`Actions`ページを開き、`Upstream Sync`を探し、`enable workflow`をクリックして`workflow`を有効にします。
2. `Upstream Sync`が失敗した場合は、リポジトリのホームページに移動し、`Sync`をクリックして手動で同期してください。

（オプション）`UPSTREAM_SYNC_TOKEN`を設定して、ワークフローの変更を自動的に同期させることができます。そうでない場合は、デフォルトのトークンが使用されます。必要な権限と設定手順については、[auto-update設定](./auto-update.md)を参照してください。
