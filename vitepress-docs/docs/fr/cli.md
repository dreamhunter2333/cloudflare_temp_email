# courriel temporaire cloudflare {#cloudflare-temp-email}

Il s'agit d'un service de messagerie temporaire qui utilise Cloudflare Workers pour créer une adresse courriel temporaire et afficher le courriel reçu dans le navigateur Web.

## Caractéristiques {#features}

- [x] Cloudflare D1 comme base de données
- [x] Déployer l'extrémité avant avec Cloudflare Pages
- [x] Déployer le moteur avec Cloudflare Workers
- [x] Transmission par courriel en utilisant Cloudflare Email Routing
- [x] Utilisez le mot de passe pour vous connecter à nouveau à la boîte aux lettres précédente.
- [x] Obtenir le nom personnalisé Courriel
- [x] Prise en charge de plusieurs langues
- [x] Ajouter l'autorisation d'accès, qui peut être utilisé comme site privé
- [x] Ajouter une fonction de réponse automatique
- [x] Ajouter la fonction de visualisation des pièces jointes
- [x] utiliser rust wasm pour parse email
- [x] support envoyer un email
- [x] prise en charge de DKIM

## Déploiement {#deploy}

[Installer/Mise à jour Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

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

Utilisez un nom de base de données D1 tel que `temp-email-db` ou `cloudflare-temp-email-prod` .

![d1](/readme_assets/d1.png)

### Backend - travailleurs Cloudflare {#backend-cloudflare-workers}

Le premier déploiement vous invite à créer un projet. Veuillez remplir `production` pour la branche `production`.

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

vous pouvez trouver et tester l'url du travailleur dans le tableau de bord des travailleurs

![travailleur](/readme_assets/worker.png)

Avant le déploiement, éditer `wrangler.toml`. Sous `[[d1_databases]]`, gardez `binding = "DB"` et entrez le nom et l'identifiant du D1 base de données que vous avez créée. `DOMAINS` et remplacer l'exemple `JWT_SECRET` avec une valeur aléatoire, par exemple de `openssl rand -hex 32`. Si vous activez `ADMIN_PASSWORDS` ou `PASSWORDS`, choisissez vos propres mots de passe. `DEFAULT_DOMAINS` à des valeurs par défaut réelles `DOMAINS`, ou utilisation `[]` pour utiliser tous les domaines dans `DOMAINS`.

```bash
pnpm run deploy
```

## Cloudflare Email Routing {#cloudflare-email-routing}

Avant de pouvoir lier une adresse e-mail à votre Worker , vous devez activer l'acheminement des courriels et avoir au moins une adresse e-mail vérifiée.

activer la route de courriel et configurer l'email vers l'attaché vers le travailleur

![Courriel](/readme_assets/email.png)

### Frontend - Pages Cloudflare {#frontend-cloudflare-pages}

Le premier déploiement vous invite à créer un projet. Veuillez remplir `production` pour la branche `production`.

```bash
cd ../frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

Copier `.env.example` à `.env.prod` seulement si elle n'existe pas. `.env.prod` et ensemble `VITE_API_BASE` vers le HTTPS Worker URL sans barre oblique. La construction de production donne `.env.prod` priorité sur `.env.local`.

```bash
pnpm build --emptyOutDir
pnpm run deploy
```

![page](/readme_assets/pages.png)
