# Cloudflare Worker Backend

> [!warning] Notice
> The `worker.dev` domain is not accessible in China, please use a custom domain

## Initialize Project

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## Create KV Cache

> [!NOTE]
> If you want to enable user registration and need to send email verification, you need to create a `KV` cache. You can skip this step if not needed.
> If you need Telegram Bot, you need to create a `KV` cache. You can skip this step if not needed.

Create KV cache through command line, or create it in the Cloudflare console, then copy the corresponding configuration to the `wrangler.toml` file.

```bash
wrangler kv namespace create DEV --binding KV
```

## Modify `wrangler.toml` Configuration File

> [!NOTE] Note
> For more variable configurations, please check [Worker Variables Documentation](/en/guide/worker-vars)

Before deploying, edit `wrangler.toml`. Under `[[d1_databases]]`, keep `binding = "DB"` and enter the name and ID of the D1 database you created. Set `DOMAINS` and replace the example `JWT_SECRET` with a random value, for example from `openssl rand -hex 32`. If you enable `ADMIN_PASSWORDS` or `PASSWORDS`, choose your own passwords. Set `DEFAULT_DOMAINS` to real defaults from `DOMAINS`, or use `[]` to use all domains in `DOMAINS`.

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

# IP rate limits for endpoints including address creation and password login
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
> To keep passwords out of `wrangler.toml`, `ADMIN_PASSWORDS` and `PASSWORDS` can also be set as secrets. A secret is always a string, so enter the list as a JSON array, e.g. `["my-password"]`. A bare `my-password` fails to parse: invalid `PASSWORDS` returns `500 / Invalid PASSWORDS configuration` instead of disabling password protection; a JSON parsing failure in `ADMIN_PASSWORDS` prevents admin-password login.
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## Deploy Worker with Frontend (Optional)

> [!NOTE]
> If you don't need a [worker with frontend], you can skip this step.
> Refer to the frontend deployment documentation later for separate frontend and backend deployment.

Ensure the frontend assets are built to the `frontend/dist` directory.

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

Add the following configuration to the `wrangler.toml` file in the `worker` directory.

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Telegram Bot Configuration

> [!NOTE]
> If you don't need Telegram Bot, you can skip this step.

Please create a Telegram Bot first, then get the `token`, and execute the following command to add the `token` to secrets.

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## Deploy

The first deployment will prompt you to create a project. For the `production` branch, enter `production`.

```bash
pnpm run deploy
cd ..
```

After successful deployment, you can see the `worker` `url` in the routes, and the console will also output the `worker` `url`.

![worker](/readme_assets/worker.png)

> [!NOTE]
> Open the `worker` `url`, if it displays `OK`, the deployment is successful.
>
> Open `/health_check`, if it displays `OK`, the deployment is successful.
