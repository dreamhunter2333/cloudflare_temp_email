# Backend auf Cloudflare Workers {#cloudflare-worker-backend}

> [!warning] Hinweis
> Der Domainnamen `worker.dev` ist in China nicht zugänglich – verwenden Sie bitte einen benutzerdefinierten Domainnamen.

## Projekt initialisieren {#initialize-project}

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## KV-Cache erstellen {#create-kv-cache}

> [!NOTE]
> Wenn Sie die Benutzerregistrierung aktivieren möchten und eine E-Mail-Verifizierung senden müssen, müssen Sie eine `KV`-Cache erstellen. Diesen Schritt können Sie überspringen, wenn nicht erforderlich.
> Falls Sie einen Telegram-Bot benötigen, müssen Sie eine `KV`-Cache erstellen. Diesen Schritt können Sie überspringen, wenn nicht benötigt.

Erstellen Sie die KV-Cache über die Kommandozeile oder in der Cloudflare-Konsole, und kopieren Sie anschließend die entsprechende Konfiguration in die `wrangler.toml`-Datei.

```bash
wrangler kv namespace create DEV --binding KV
```

## Ändern Sie das Konfigurationsfile `wrangler.toml` {#modify-wrangler-toml-configuration-file}

> [!NOTE] Hinweis
> Für weitere variablen Konfigurationen besuchen Sie bitte die [Worker-Variablen-Dokumentation](/de/guide/worker-vars).

Bearbeiten Sie vor der Bereitstellung `wrangler.toml`. Lassen Sie `binding = "DB"` unter `[[d1_databases]]` unverändert und tragen Sie den Namen und die ID der erstellten D1-Datenbank ein. Legen Sie `DOMAINS` fest und ersetzen Sie den Beispielwert von `JWT_SECRET` durch einen zufälligen Wert, etwa aus `openssl rand -hex 32`. Falls Sie `ADMIN_PASSWORDS` oder `PASSWORDS` aktivieren, setzen Sie eigene Passwörter. Tragen Sie unter `DEFAULT_DOMAINS` gültige Standarddomains aus `DOMAINS` ein oder verwenden Sie `[]`, um alle Einträge aus `DOMAINS` zu nutzen.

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

# Ratenbegrenzung pro IP unter anderem für die Postfacherstellung und Passwortanmeldung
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
> Um Passwörter nicht in `wrangler.toml` zu haben, können `ADMIN_PASSWORDS` und `PASSWORDS` ebenfalls als Geheimnisse gesetzt werden. Ein Geheimnis ist immer eine Zeichenfolge, also geben Sie die Liste als JSON-Array ein, z. B. `["my-password"]`. Die einfache `my-password` kann nicht verarbeitet werden: die ungültige `PASSWORDS`-Einstellung liefert `500 / Invalid PASSWORDS configuration` anstatt die Passwortschutzfunktion zu deaktivieren; ein JSON-Parsefehler in `ADMIN_PASSWORDS` verhindert den Login mit dem Admin-Passwort.
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## Ausführen des Workers mit Frontend (optional) {#deploy-worker-with-frontend-optional}

> [!NOTE]
> Wenn Sie keinen [Worker mit Frontend] benötigen, können Sie diesen Schritt überspringen.
> Siehe später die Dokumentation zur Frontend-Deployment, um die getrennte Frontend- und Backend-Deployment zu erfahren.

Stellen Sie sicher, dass die Frontend-Assets in die `frontend/dist`-Verzeichnis gebaut werden.

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

Fügen Sie die folgende Konfiguration in das `wrangler.toml`-File im `worker`-Ordner hinzu.

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Telegram-Bot-Konfiguration {#telegram-bot-configuration}

> [!NOTE]
> Falls Sie keinen Telegram-Bot benötigen, können Sie diesen Schritt überspringen.

Erstellen Sie einen Telegram-Bot, erhalten Sie dann den `token` und führen Sie den folgenden Befehl aus, um den `token` in die Geheimnisse hinzuzufügen.

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## Bereitstellen {#deploy}

Die erste Ausführung wird Sie bitten, ein Projekt zu erstellen. Für die `production`-Branch geben Sie `production` ein.

```bash
pnpm run deploy
cd ..
```

Nach erfolgreicher Installation kann man den `worker` `url` in den Routen sehen, und die Konsole gibt auch den `worker` `url` aus.

![Worker](/readme_assets/worker.png)

> [!NOTE]
> Öffnen Sie die `worker` `url`, wenn sie `OK` anzeigt, ist die Bereitstellung erfolgreich.
>
> Öffnen Sie `/health_check`, wenn es `OK` anzeigt, ist die Bereitstellung erfolgreich.
