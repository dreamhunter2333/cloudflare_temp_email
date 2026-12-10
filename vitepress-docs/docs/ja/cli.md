# cloudflareの一時メール {#cloudflare-temp-email}

これは、Cloudflare Workersを使用して一時的なメールアドレスを生成し、ウェブブラウザで受信したメールを閲覧できる一時的なメールサービスです。

## 新機能 {#features}

- [x] Cloudflare D1をデータベースとして
- [x] Cloudflare Pagesを使用してフロントエンドをデプロイする
- [x] Cloudflare Workersを使用してバックエンドをデプロイする
- [x] Cloudflare Email Routingを利用したメール転送
- [x] パスワードを使用して、以前のメールボックスに再ログインしてください。
- [x] カスタム名とメールアドレスを取得する
- [x] 複数の言語に対応
- [x] アクセス権限設定を追加でき、プライベートサイトとして使用可能
- [x] 自動返信機能を追加
- [x] 添付ファイルの閲覧機能を追加
- [x] Rust WASMを使ってメールを解析する
- [x] サポートにメールを送信する
- [x] DKIMサポート

## デプロイ {#deploy}

[Wranglerのインストール/更新](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

```bash
npm install -g pnpm@10 wrangler
git clone https://github.com/dreamhunter2333/cloudflare_temp_email.git
cd cloudflare_temp_email
# Switch to the latest tag or the branch you want to deploy. You can also use the main branch directly.
# git checkout $(git describe --tags $(git rev-list --tags --max-count=1))
```

## DB - Cloudflare D1 {#db-cloudflare-d1}

```bash
# create a database, and copy the output to wrangler.toml in the next step
wrangler d1 create temp-email-db
wrangler d1 execute temp-email-db --file=db/schema.sql --remote
# schema update, if you have initialized the database before this date, you can execute this command to update
# wrangler d1 execute temp-email-db --file=db/2024-01-13-patch.sql --remote
# wrangler d1 execute temp-email-db --file=db/2024-04-03-patch.sql --remote
# create a namespace, and copy the output to wrangler.toml in the next step
wrangler kv namespace create DEV --binding KV
```

`temp-email-db`や`cloudflare-temp-email-prod`のようなD1データベース名を使用してください。

![d1](/readme_assets/d1.png)

### バックエンド - Cloudflare workers {#backend-cloudflare-workers}

最初のデプロイではプロジェクトの作成を求められます。`production`ブランチについては`production`と入力してください。

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

`wrangler.toml`

```toml
name = "cloudflare_temp_email"
main = "src/worker.ts"
compatibility_date = "2024-09-23"
compatibility_flags = [ "nodejs_compat" ]

# enable cron if you want set auto clean up
# [triggers]
# crons = [ "0 0 * * *" ]

# send mail by cf mail
# send_email = [
#    { name = "SEND_MAIL" },
# ]

[vars]
# DEFAULT_LANG = "zh"
# TITLE = "Custom Title" # The title of the site
PREFIX = "tmp" # The mailbox name prefix to be processed
# (min, max) length of the adderss, if not set, the default is (1, 30)
# MIN_ADDRESS_LEN = 1
# MAX_ADDRESS_LEN = 30
# ANNOUNCEMENT = "Custom Announcement"
# always show ANNOUNCEMENT even no changes
# ALWAYS_SHOW_ANNOUNCEMENT = true
# address check REGEX, if not set, will not check
# ADDRESS_CHECK_REGEX = "^(?!.*admin).*"
# address name replace REGEX, if not set, the default is [^a-z0-9]
# ADDRESS_REGEX = "[^a-z0-9]"
# If you want your site to be private, uncomment below and change your password
# PASSWORDS = ["123", "456"]
# admin console password, if not configured, access to the console is not allowed
# ADMIN_PASSWORDS = ["123", "456"]
# warning: no password or user check for admin portal
# DISABLE_ADMIN_PASSWORD_CHECK = false
# admin contact information. If not configured, it will not be displayed. Any string can be configured.
# ADMIN_CONTACT = "xx@xx.xxx"
DEFAULT_DOMAINS = ["xxx.xxx1" , "xxx.xxx2"] # domain name for no role users
DOMAINS = ["xxx.xxx1" , "xxx.xxx2"] # all your domain name
# For chinese domain name, you can use DOMAIN_LABELS to show chinese domain name
# DOMAIN_LABELS = ["中文.xxx", "xxx.xxx2"]
# USER_DEFAULT_ROLE = "vip" # default role for new users(only when enable mail verification)
# ADMIN_USER_ROLE = "admin" # the role which can access admin panel
# User roles configuration, if domains is empty will use default_domains, if prefix is null will use default prefix, if prefix is empty string will not use prefix
# USER_ROLES = [
#    { domains = ["xxx.xxx1" , "xxx.xxx2"], role = "vip", prefix = "vip" },
#    { domains = ["xxx.xxx1" , "xxx.xxx2"], role = "admin", prefix = "" },
# ]
JWT_SECRET = "xxx" # Key used to generate jwt
BLACK_LIST = "" # Blacklist, used to filter senders, comma separated
# Allow users to create email addresses
ENABLE_USER_CREATE_EMAIL = true
# Disable anonymous user create email, if set true, users can only create email addresses after logging in
# DISABLE_ANONYMOUS_USER_CREATE_EMAIL = true
# Allow users to delete messages
ENABLE_USER_DELETE_EMAIL = true
# Allow automatic replies to emails
ENABLE_AUTO_REPLY = false
# Allow webhook
# ENABLE_WEBHOOK = true
# Footer text
# COPYRIGHT = "Dream Hunter"
# DISABLE_SHOW_GITHUB = true # Disable Show GitHub link
# DISABLE_SHOW_GITHUB_FOR_USER = true # Hide GitHub link for normal users only
# default send balance, if not set, it will be 0
# DEFAULT_SEND_BALANCE = 1
# the role which can send emails without limit, multiple roles can be separated by ,
# NO_LIMIT_SEND_ROLE = "vip"
# Turnstile verification configuration
# CF_TURNSTILE_SITE_KEY = ""
# CF_TURNSTILE_SECRET_KEY = ""
# telegram bot
# TG_MAX_ADDRESS = 5
# telegram bot info, predefined bot info can reduce latency of the webhook
# TG_BOT_INFO = "{}"
# global forward address list, if set, all emails will be forwarded to these addresses
# FORWARD_ADDRESS_LIST = ["xxx@xxx.com"]
# Frontend URL
# FRONTEND_URL = "https://xxxx.xxx"
# Enable check junk mail
# ENABLE_CHECK_JUNK_MAIL = false
# junk mail check list: reject registered failure/error results; none and SPF/DKIM neutral are treated as absent
# JUNK_MAIL_CHECK_LIST = ["spf", "dkim", "dmarc"]
# junk mail force pass list: every configured method must explicitly return pass
# JUNK_MAIL_FORCE_PASS_LIST = ["spf", "dkim", "dmarc"]
# remove attachment if size exceed 2MB, mail maybe mising some information due to parsing
# REMOVE_EXCEED_SIZE_ATTACHMENT = true
# remove all attachment, mail maybe mising some information due to parsing
# REMOVE_ALL_ATTACHMENT = true

[[d1_databases]]
binding = "DB"
database_name = "xxx" # D1 database name
database_id = "xxx" # D1 database ID

# kv config for send email verification code
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"

# Create a new address current limiting configuration
# [[unsafe.bindings]]
# name = "RATE_LIMITER"
# type = "ratelimit"
# namespace_id = "1001"
# # 10 requests per minute
# simple = { limit = 10, period = 60 }
```

WorkerのURLは、ワーカーズダッシュボードで見つけてテストできます。

![worker](/readme_assets/worker.png)

デプロイ前に `wrangler.toml` を編集します。`[[d1_databases]]` の `binding = "DB"` はそのままにし、作成した D1 データベースの名前と ID を入力します。`DOMAINS` を設定し、サンプルの `JWT_SECRET` は `openssl rand -hex 32` などで生成したランダムな値に置き換えてください。`ADMIN_PASSWORDS` や `PASSWORDS` を有効にする場合も、独自のパスワードを設定します。 `DEFAULT_DOMAINS` に `DOMAINS` 内の既定ドメインを設定します。`[]` を指定すると `DOMAINS` のすべてを使用します。

```bash
pnpm run deploy
```

## Cloudflare Email Routing {#cloudflare-email-routing}

メールアドレスをWorkerに紐付ける前に、Email Routingを有効にし、少なくとも1つの認証済みメールアドレスを持っている必要があります。

メールルートを有効にし、Workerにキャッチオールとしてメールを転送する設定を実施する

![email](/readme_assets/email.png)

### フロントエンド - Cloudflare pages {#frontend-cloudflare-pages}

最初のデプロイではプロジェクトの作成を求められます。`production`ブランチについては`production`と入力してください。

```bash
cd ../frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

`.env.prod` が存在しない場合のみ `.env.example` をコピーします。`.env.prod` の `VITE_API_BASE` に、末尾のスラッシュを除いた Worker の HTTPS URL を入力します。本番ビルドでは `.env.prod` が `.env.local` より優先されます。

```bash
pnpm build --emptyOutDir
pnpm run deploy
```

![pages](/readme_assets/pages.png)
