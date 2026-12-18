# Moteur Cloudflare Worker {#cloudflare-worker-backend}

> [! Avertissement] Avis
> Le domaine `worker.dev` n'est pas accessible en Chine, veuillez utiliser un domaine personnalisé

## Initialiser le projet {#initialize-project}

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## Créer une cache KV {#create-kv-cache}

> [!NOTE]
> Si vous voulez activer l'enregistrement des utilisateurs et que vous devez envoyer une vérification par courriel, vous devez créer un cache `KV`. Vous pouvez sauter cette étape si vous n'avez pas besoin.
> Si vous avez besoin de Telegram Bot , vous devez créer un cache `KV` . Vous pouvez sauter cette étape si ce n'est pas nécessaire .

Créez le cache KV via la ligne de commande, ou créez-le dans la console Cloudflare, puis copiez la configuration correspondante dans le fichier `wrangler.toml`.

```bash
wrangler kv namespace create DEV --binding KV
```

## Modifier le fichier de configuration `wrangler.toml` {#modify-wrangler-toml-configuration-file}

> [!NOTE] Remarque
> Pour plus de configurations variables, veuillez vérifier [Worker Documentation sur les variables](/fr/guide/worker-vars)

Avant le déploiement, éditer `wrangler.toml`. Sous `[[d1_databases]]`, gardez `binding = "DB"` et entrez le nom et l'identifiant du D1 base de données que vous avez créée. `DOMAINS` et remplacer l'exemple `JWT_SECRET` avec une valeur aléatoire, par exemple de `openssl rand -hex 32`. Si vous activez `ADMIN_PASSWORDS` ou `PASSWORDS`, choisissez vos propres mots de passe. `DEFAULT_DOMAINS` à des valeurs par défaut réelles `DOMAINS`, ou utilisation `[]` pour utiliser tous les domaines dans `DOMAINS`.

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

# Limite de requêtes par IP pour la création de boîtes mail, la connexion par mot de passe et d’autres opérations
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
> Pour éviter les mots de passe `wrangler.toml`, `ADMIN_PASSWORDS` et `PASSWORDS` Un secret est toujours une chaîne, alors entrez la liste comme un JSON tableau, par exemple. `["my-password"]`. Une nue `my-password` ne permet pas d'analyser : invalide `PASSWORDS` retours `500 / Invalid PASSWORDS configuration` au lieu de désactiver la protection par mot de passe; JSON Défaut d'analyse dans `ADMIN_PASSWORDS` empêche la connexion à l'admin-password.
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## Déployer Worker avec Frontend (facultatif) {#deploy-worker-with-frontend-optional}

> [!NOTE]
> Si vous n'avez pas besoin d'un [travailleur avec façade], tu peux sauter cette étape.
> Reportez-vous à la documentation de déploiement de frontend plus tard pour un déploiement distinct de frontend et backend.

Assurez-vous que les actifs frontend sont construits dans le répertoire `frontend/dist`.

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

Ajoutez la configuration suivante au fichier `wrangler.toml` dans le répertoire `worker`.

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Configuration Telegram Bot {#telegram-bot-configuration}

> [!NOTE]
> Si vous n'avez pas besoin de Telegram Bot , vous pouvez sauter cette étape.

Veuillez d'abord créer un Telegram Bot, puis obtenir le `token` , et exécuter la commande suivante pour ajouter le `token` à des secrets.

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## Déploiement {#deploy}

Le premier déploiement vous invite à créer un projet. Pour la branche `production`, saisissez `production` .

```bash
pnpm run deploy
cd ..
```

Après un déploiement réussi, vous pouvez voir le `worker` `url` dans les itinéraires, et la console sortira également le `worker` `url` .

![travailleur](/readme_assets/worker.png)

> [!NOTE]
> Pour un Worker déployé sans les fichiers du frontend, l’URL du Worker peut afficher `OK`. Avec le frontend intégré, elle ouvre l’interface.
>
> Ouvrez `/health_check` , si elle affiche `OK` , le déploiement est réussi.
