# Cloudflare Workers バックエンド {#cloudflare-worker-backend}

> [!warning] 注意
> `worker.dev`ドメインは中国ではアクセスできません。カスタムドメインを使用してください。

## プロジェクトを初期化する {#initialize-project}

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## KVキャッシュの作成 {#create-kv-cache}

> [!NOTE]
> ユーザ登録を有効にし、メール認証を送信する必要がある場合は、`KV`キャッシュを作成する必要があります。必要でない場合はこのステップを省略できます。
> Telegram Botが必要な場合は、`KV`キャッシュを作成する必要があります。必要でない場合はこのステップを省略できます。

コマンドラインを使ってKVキャッシュを作成するか、Cloudflareコンソールで作成し、`wrangler.toml`ファイルに対応する設定をコピーします。

```bash
wrangler kv namespace create DEV --binding KV
```

## `wrangler.toml`設定ファイルを修正する {#modify-wrangler-toml-configuration-file}

> [!NOTE] 注意
> より多くの変数設定については、[Worker Variables Documentation](/ja/guide/worker-vars)をご確認ください。

デプロイ前に `wrangler.toml` を編集します。`[[d1_databases]]` の `binding = "DB"` はそのままにし、作成した D1 データベースの名前と ID を入力します。`DOMAINS` を設定し、サンプルの `JWT_SECRET` は `openssl rand -hex 32` などで生成したランダムな値に置き換えてください。`ADMIN_PASSWORDS` や `PASSWORDS` を有効にする場合も、独自のパスワードを設定します。 `DEFAULT_DOMAINS` に `DOMAINS` 内の既定ドメインを設定します。`[]` を指定すると `DOMAINS` のすべてを使用します。

```toml
name = "cloudflare_temp_email"
main = "src/worker.ts"
compatibility_date = "2024-09-23"
compatibility_flags = [ "nodejs_compat" ]

# If you want to use a custom domain, you need to add routes configuration
# Replace pattern with your own domain, which must already be added to your Cloudflare account
# Once configured, the Worker will serve via this custom domain instead of the default *.workers.dev domain
# routes = [
#  { pattern = "temp-email-api.xxxxx.xyz", custom_domain = true },
# ]

# If you want to deploy a worker with frontend assets, you need to add assets configuration
# [assets]
# directory = "../frontend/dist/"
# binding = "ASSETS"
# run_worker_first = true

# If you want to use scheduled tasks to clean up emails, uncomment the following and modify the cron expression
# [triggers]
# crons = [ "0 0 * * *" ]

# Send emails through Cloudflare
# send_email = [
#    { name = "SEND_MAIL" },
# ]

[vars]
# Email name prefix, can be configured as an empty string or not configured if no prefix is needed
PREFIX = "tmp"
# All domains used for temporary email, supports multiple domains
DOMAINS = ["xxx.xxx1" , "xxx.xxx2"]
# Secret key for signing JWTs used in login and authentication
# Use a random string, e.g. generated via: openssl rand -hex 32
JWT_SECRET = "xxx"

# Admin console password, if not configured, console access is not allowed
# ADMIN_PASSWORDS = ["123", "456"]
# Admin API IP whitelist; applies to admin-password and Admin user-token access
# ADMIN_API_IP_WHITELIST = ["203.0.113.10"]

# Whether to allow users to create emails, not allowed if not configured
ENABLE_USER_CREATE_EMAIL = true
# Allow users to delete emails, not allowed if not configured
ENABLE_USER_DELETE_EMAIL = true

# D1 database name and ID can be viewed in the Cloudflare console
[[d1_databases]]
binding = "DB"
database_name = "xxx" # D1 database name
database_id = "xxx" # D1 database ID

# KV config for user registration email verification, can be skipped if user registration is not enabled or registration verification is not enabled
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"

# Rate limit configuration for new address /api/new_address
# [[unsafe.bindings]]
# name = "RATE_LIMITER"
# type = "ratelimit"
# namespace_id = "1001"
# # 10 requests per minute
# simple = { limit = 10, period = 60 }

# Bind other workers to process emails, for example, using auth-inbox AI capabilities to parse verification codes or activation links
# [[services]]
# binding = "AUTH_INBOX"
# service = "auth-inbox"
```

> [!NOTE]
> `wrangler.toml`からパスワードを除外するために、`ADMIN_PASSWORDS`および`PASSWORDS`を秘密情報として設定することもできます。 シークレットは常に文字列なので、JSON配列として入力します。例: `["my-password"]`。 単純な `my-password` では解析に失敗する：有効でない `PASSWORDS` が返されるため、パスワード保護が無効になる代わりに `500 / Invalid PASSWORDS configuration` が表示される。また、`ADMIN_PASSWORDS` でのJSON解析失敗により、管理パスワードでのログインができない。
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## フロントエンドを使用したWorkerのデプロイ（オプション） {#deploy-worker-with-frontend-optional}

> [!NOTE]
> [フロントエンド付きワーカー]が不要な場合は、このステップを省略できます。
> フロントエンドとバックエンドのデプロイについては、後ほどフロントエンドのデプロイガイドを参照してください。

フロントエンドアセットが`frontend/dist`ディレクトリに構築されていることを確認してください。

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

`worker`ディレクトリ内の`wrangler.toml`ファイルに以下の設定を追加してください。

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Telegram Botの設定 {#telegram-bot-configuration}

> [!NOTE]
> Telegram Botが不要な場合は、このステップを飛ばすことができます。

まずTelegram Botを作成し、`token`を取得した後、以下のコマンドを実行して`token`をsecretsに追加してください。

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## デプロイ {#deploy}

最初のデプロイでは、プロジェクトを作成するよう求められます。`production`ブランチの場合は、`production`と入力してください。

```bash
pnpm run deploy
cd ..
```

成功したデプロイ後、routesに`worker` `url`が表示され、コンソールにも`worker` `url`が出力されます。

![worker](/readme_assets/worker.png)

> [!NOTE]
> `worker`の`url`を開くと、もし`OK`が表示されれば、デプロイが成功したことになります。
>
> `/health_check`を開くと、もし`OK`が表示されれば、デプロイが成功したことになります。
