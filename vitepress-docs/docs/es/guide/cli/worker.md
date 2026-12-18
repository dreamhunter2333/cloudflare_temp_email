# Backend en Cloudflare Workers {#cloudflare-worker-backend}

> [!warning] Atención
> El dominio `worker.dev` no está accesible en China, por favor utilice un dominio personalizado.

## Inicializar proyecto {#initialize-project}

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## Crear caché KV {#create-kv-cache}

> [!NOTE]
> Si desea habilitar el registro de usuarios y necesita enviar verificación por correo electrónico, debe crear un caché `KV`. Puede omitir este paso si no es necesario.
> Si necesita un Bot de Telegram, debe crear un caché `KV`. Puede saltar este paso si no es necesario.

Cree la caché KV a través de la línea de comandos, o creela en la consola de Cloudflare, luego copie la configuración correspondiente al archivo `wrangler.toml`.

```bash
wrangler kv namespace create DEV --binding KV
```

## Modificar el archivo de configuración `wrangler.toml` {#modify-wrangler-toml-configuration-file}

> [!NOTE] Nota
> Para más configuraciones de variables, por favor consulte la [Documentación de Variables del Worker](/es/guide/worker-vars).

Antes de desplegar, edita `wrangler.toml`. Conserva `binding = "DB"` en `[[d1_databases]]` e indica el nombre y el ID de la base D1 que creaste. Configura `DOMAINS` y sustituye el valor de ejemplo de `JWT_SECRET` por uno aleatorio generado, por ejemplo, con `openssl rand -hex 32`. Si habilitas `ADMIN_PASSWORDS` o `PASSWORDS`, define tus propias contraseñas. Configura `DEFAULT_DOMAINS` con los dominios predeterminados de `DOMAINS`, o usa `[]` para utilizar todos los dominios de `DOMAINS`.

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

# Límite de solicitudes por IP para crear buzones, iniciar sesión con contraseña y otras operaciones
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
> Para mantener las contraseñas fuera de `wrangler.toml`, `ADMIN_PASSWORDS` y `PASSWORDS` también pueden establecerse como secretos. Un secreto siempre es una cadena de texto, así que ingresa la lista como un array JSON, por ejemplo `["my-password"]`. Una contraseña `my-password` vacía no se puede analizar: la configuración inválida `PASSWORDS` devuelve `500 / Invalid PASSWORDS configuration` en lugar de desactivar la protección de contraseñas; un error en el análisis de JSON en `ADMIN_PASSWORDS` impide el inicio de sesión con la contraseña de administrador.
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## Desplegar Worker con Frontend (Opcional) {#deploy-worker-with-frontend-optional}

> [!NOTE]
> Si no necesita un [Worker con frontend], puede saltar este paso.
> Consulte la documentación de despliegue frontend más adelante para el despliegue separado de frontend y backend.

Asegúrese de que los recursos frontend se hayan construido en el directorio `frontend/dist`.

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

Agregue la siguiente configuración al archivo `wrangler.toml` en el directorio `worker`.

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Configuración del Bot de Telegram {#telegram-bot-configuration}

> [!NOTE]
> Si no necesita el Bot de Telegram, puede saltar este paso.

Por favor, cree un bot de Telegram primero, luego obtenga el `token`, y ejecute el siguiente comando para agregar el `token` a los secretos.

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## Desplegar {#deploy}

La primera implementación te pedirá que cree un proyecto. Para la rama `production`, ingresa `production`.

```bash
pnpm run deploy
cd ..
```

Después de la implementación exitosa, puedes ver la `url` de `worker` en las rutas, y la consola también mostrará la `url` de `worker`.

![worker](/readme_assets/worker.png)

> [!NOTE]
> Abre la `url` de `worker`; si muestra `OK`, la implementación es exitosa.
>
> Abre `/health_check`; si muestra `OK`, la implementación fue exitosa.
