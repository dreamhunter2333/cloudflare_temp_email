# e-mail temporário da Cloudflare {#cloudflare-temp-email}

É um serviço de e-mail temporário que utiliza Cloudflare Workers para criar um endereço de e-mail temporário e visualizar os e-mails recebidos no navegador web.

## Novos recursos {#features}

- [x] Cloudflare D1 como banco de dados
- [x] Implante o front-end com Cloudflare Pages
- [x] Implante o backend com Cloudflare Workers
- [x] Reenvio de e-mails usando o Roteamento de E-mails da Cloudflare
- [x] Use a senha para fazer login no mailbox anterior novamente.
- [x] Obtenha Nome e E-mail Personalizado
- [x] Suporte a múltiplos idiomas
- [x] Adicione autorização de acesso, que pode ser usada como um site privado
- [x] Adicione recursos de resposta automática
- [x] Adicionar função de visualização de anexos
- [x] use Rust WASM para analisar e-mails
- [x] Suporte: envie um e-mail
- [x] suporte DKIM

## Implantar {#deploy}

[Instalar/Atualizar o Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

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

Use um nome de banco de dados D1, como `temp-email-db` ou `cloudflare-temp-email-prod`.

![d1](/readme_assets/d1.png)

### Backend - Cloudflare Workers {#backend-cloudflare-workers}

A primeira implantação solicitará que você crie um projeto. Por favor, preencha `production` para a ramificação `production`.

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

Você pode encontrar e testar o URL do worker no painel de controle dos workers.

![worker](/readme_assets/worker.png)

Edite `wrangler.toml` antes de implantar. Mantenha `binding = "DB"` em `[[d1_databases]]` e informe o nome e o ID do banco D1 que você criou. Configure `DOMAINS` e troque o valor de exemplo de `JWT_SECRET` por um valor aleatório, gerado, por exemplo, com `openssl rand -hex 32`. Se ativar `ADMIN_PASSWORDS` ou `PASSWORDS`, defina suas próprias senhas. Defina `DEFAULT_DOMAINS` com os domínios padrão de `DOMAINS`, ou use `[]` para utilizar todos os domínios de `DOMAINS`.

```bash
pnpm run deploy
```

## Cloudflare Email Routing {#cloudflare-email-routing}

Antes de poder associar um endereço de e-mail ao seu Worker, você precisa habilitar o Enviamento de E-mails e ter pelo menos um endereço de e-mail verificado.

Ativar rota de e-mail e configurar encaminhamento de e-mail catch-all para o worker

![e-mail](/readme_assets/email.png)

### Frontend - Cloudflare Pages {#frontend-cloudflare-pages}

A primeira implantação solicitará que você crie um projeto. Por favor, preencha `production` para a ramificação `production`.

```bash
cd ../frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

Copie `.env.example` para `.env.prod` apenas se o arquivo não existir. Edite `.env.prod` e informe a URL HTTPS do Worker em `VITE_API_BASE`, sem barra final. A compilação de produção prioriza `.env.prod` em relação a `.env.local`.

```bash
pnpm build --emptyOutDir
pnpm run deploy
```

![páginas](/readme_assets/pages.png)
