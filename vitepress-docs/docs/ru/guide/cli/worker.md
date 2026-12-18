# Cloudflare Worker Backendend {#cloudflare-worker-backend}

> [Предупреждение] Уведомление
> Домен `worker.dev` недоступен в Китае, используйте пользовательский домен

## Инициировать проект {#initialize-project}

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## Создание кэша KV {#create-kv-cache}

> [!NOTE]
> Если вы хотите включить регистрацию пользователя и вам нужно отправить проверку по электронной почте, вам нужно создать кэш `KV`. Вы можете пропустить этот шаг, если в этом нет необходимости.
> Если вам нужен Telegram Bot, вам нужно создать кэш `KV`. Вы можете пропустить этот шаг, если в этом нет необходимости.

Создайте кэш KV через командную строку или создайте его в консоли Cloudflare, а затем скопируйте соответствующую конфигурацию в файл `wrangler.toml`.

```bash
wrangler kv namespace create DEV --binding KV
```

## Модифицировать файл конфигурации `wrangler.toml` {#modify-wrangler-toml-configuration-file}

> [!NOTE] Замечание
> Для более переменных конфигураций, пожалуйста, проверьте [Worker Переменные Документация](/ru/guide/worker-vars)

Перед развёртыванием отредактируйте `wrangler.toml`. В секции `[[d1_databases]]` оставьте `binding = "DB"` и укажите имя (`database_name`) и идентификатор (`database_id`) созданной базы D1. В `DOMAINS` замените примеры своими доменами, а для `JWT_SECRET` сгенерируйте случайное значение, например командой `openssl rand -hex 32`. Если используете `ADMIN_PASSWORDS` или `PASSWORDS`, задайте собственные пароли. В `DEFAULT_DOMAINS` укажите домены из `DOMAINS` либо оставьте `[]`, чтобы использовать все домены.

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

# Ограничение частоты запросов по IP для создания почтовых ящиков, входа по паролю и других операций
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
> Чтобы пароли не попадали `wrangler.toml`, `ADMIN_PASSWORDS` и `PASSWORDS` Секрет всегда является строкой, поэтому введите список как секрет. JSON массив, например. `["my-password"]`голый `my-password` Неисправность: Недействительность `PASSWORDS` возвращение `500 / Invalid PASSWORDS configuration` вместо отключения защиты паролем; а JSON Неудачи в разборе `ADMIN_PASSWORDS` Предотвращает вход в систему admin-password.
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## Развертывание Worker с помощью Frontend (опционально) {#deploy-worker-with-frontend-optional}

> [!NOTE]
> Если вы не нуждаетесь в [рабочий с фронтендом]Вы можете пропустить этот шаг.
> Позже обратитесь к документации по развертыванию интерфейса для отдельного развертывания интерфейса и бэкэнда.

Убедитесь, что интерфейсные активы построены в каталоге `frontend/dist`.

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

Добавить следующую конфигурацию в файл `wrangler.toml` в каталоге `worker`.

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Конфигурация Telegram Bot {#telegram-bot-configuration}

> [!NOTE]
> Если вам не нужен Telegram Bot, вы можете пропустить этот шаг.

Сначала создайте Telegram Bot, затем получите `token` и выполните следующую команду, чтобы добавить `token` в секреты.

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## развертывать {#deploy}

Первое развертывание подскажет вам создать проект. Для филиала `production` введите `production`.

```bash
pnpm run deploy
cd ..
```

После успешного развертывания на маршрутах можно увидеть `worker` `url`, а на консоли также будет выводиться `worker` `url`.

![рабочий](/readme_assets/worker.png)

> [!NOTE]
> С привязкой `ASSETS` корневой URL открывает интерфейс. Для проверки API запросите `/health_check`: при успешном ответе он возвращает `OK`. Если сайт защищён паролем из `PASSWORDS`, передайте его в заголовке `x-custom-auth`.
