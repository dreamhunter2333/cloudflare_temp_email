# Indietro di Cloudflare Worker {#cloudflare-worker-backend}

> [Attenzione!] Avviso
> Il dominio `worker.dev` non è accessibile in Cina, si prega di utilizzare un dominio personalizzato

## Inizializzazione del progetto {#initialize-project}

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## Creare KV Cache {#create-kv-cache}

> [!NOTE]
> Se si desidera abilitare la registrazione dell'utente e la necessità di inviare la verifica e-mail, è necessario creare una cache `KV`. È possibile saltare questo passaggio se non necessario.
> Se hai bisogno di Telegram Bot, devi creare una cache `KV`. Puoi saltare questo passaggio se non necessario.

Crea la cache KV attraverso la riga di comando o creala nella console Cloudflare, quindi copia la configurazione corrispondente al file `wrangler.toml`.

```bash
wrangler kv namespace create DEV --binding KV
```

## Modificare il file di configurazione `wrangler.toml` {#modify-wrangler-toml-configuration-file}

> [!NOTE] Nota
> Per configurazioni più variabili, si prega di controllare [Worker Documentazione Variabili](/it/guide/worker-vars)

Prima di dispiegare, modificare `wrangler.toml`. Sotto `[[d1_databases]]`# Tenga # `binding = "DB"` e inserire il nome e l'ID del D1 database creato. Impostare `DOMAINS` e sostituire l'esempio `JWT_SECRET` con un valore casuale, per esempio da `openssl rand -hex 32`. Se si attiva `ADMIN_PASSWORDS` o `PASSWORDS`, scegli le tue password. Imposta `DEFAULT_DOMAINS` a default reali da `DOMAINS`, o uso `[]` utilizzare tutti i domini in `DOMAINS`.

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

# Limite di richieste per IP per la creazione di caselle di posta, l’accesso con password e altre operazioni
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
> Per mantenere le password fuori `wrangler.toml`, `ADMIN_PASSWORDS` e `PASSWORDS` può anche essere impostato come segreti. Un segreto è sempre una stringa, quindi inserire l'elenco come un JSON array, ad esempio. `["my-password"]`. Un nudo `my-password` non riesce a parse: non valido `PASSWORDS` restituisce `500 / Invalid PASSWORDS configuration` invece di disabilitare la protezione delle password; un JSON guasto di parsing in `ADMIN_PASSWORDS` previene il login di admin-password.
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## Distribuisci Worker con Frontend (opzionale) {#deploy-worker-with-frontend-optional}

> [!NOTE]
> Se non hai bisogno di un [operaio con frontend]Puoi saltare questo passaggio.
> Fare riferimento alla documentazione di distribuzione frontend in seguito per la distribuzione separata di frontend e backend.

Assicurarsi che i beni di frontend siano costruiti nella directory `frontend/dist`.

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

Aggiungere la seguente configurazione al file `wrangler.toml` nella directory `worker`.

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Configurazione Telegram Bot {#telegram-bot-configuration}

> [!NOTE]
> Se non hai bisogno di Telegram Bot, puoi saltare questo passaggio.

Si prega di creare un Telegram Bot prima, quindi ottenere il `token` , ed eseguire il seguente comando per aggiungere il `token` ai segreti.

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## Distribuzione {#deploy}

Per il ramo `production`, immettere `production` .

```bash
pnpm run deploy
cd ..
```

Dopo aver implementato con successo, è possibile vedere la `worker` `url` nelle rotte, e la console emetterà anche la `worker` `url` .

![lavoratore lavoratore dipendente](/readme_assets/worker.png)

> [!NOTE]
> Senza gli asset del frontend, l’URL del Worker può mostrare `OK`; se il frontend è incluso, apre l’interfaccia. Se il sito è protetto da password, invia `x-custom-auth` con il valore configurato per verificare `/health_check`.
>
> Aprire `/health_check` , se visualizza `OK` , l'implementazione ha successo.
