# Configurar el bot de Telegram {#configure-telegram-bot}

Prueba esto: [@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning Nota
El certificado de dominio `worker.dev` predeterminado para worker no es compatible con Telegram. Por favor, utilice un dominio personalizado al configurar el Bot de Telegram.
:::

> [!NOTE]
> Si desea usar el Bot de Telegram, por favor vinculé `KV` primero.
>
> Si no necesita el Bot de Telegram, puede saltar este paso.
>
> Si desea que Telegram tenga capacidades más fuertes para analizar correos electrónicos, consulte [Configurar el Worker para usar WASM para el análisis de correos](./mail_parser_wasm_worker).

## Configuración del Bot de Telegram {#telegram-bot-configuration}

Por favor, primero cree un bot de Telegram, obtenga el `token`, y luego ejecute el siguiente comando para agregar el `token` a los secretos.

> [!NOTE]
> Si te resulta complicado, también puedes ponerlo en texto plano debajo de `[vars]` en `wrangler.toml`, pero no se recomienda.

Si se desplegó a través de UI, puede añadirlo bajo `Variables and Secrets` en la interfaz UI Cloudflare

```bash
# Switch to worker directory
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### Autenticación del webhook {#webhook-authentication}

Guarda un `TELEGRAM_WEBHOOK_SECRET` dedicado como secreto del Worker. Usa entre 1 y 256 letras ASCII, dígitos, guiones bajos o guiones. Puedes usar un valor aleatorio de 32 bytes en hexadecimal. Para un bot nuevo, configura el secreto antes de pulsar **Inicializar**.

Los bots existentes siguen funcionando si el secreto se deja sin configurar o está vacío. Para activar la verificación, configura el secreto del Worker y vuelve a pulsar **Inicializar**. También puedes registrar la URL actual con el mismo `secret_token` mediante `setWebhook` de Telegram antes de configurar el secreto. Omite `drop_pending_updates` para conservar las actualizaciones pendientes. Durante el cambio, las entregas sin el secreto correcto pueden recibir HTTP 401. Telegram reintenta las entregas fallidas y conserva las actualizaciones sin entregar hasta 24 horas.

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## Bot {#bot}

- Puede definir usuarios en la lista blanca
- Haga clic en `Initialize` para completar la configuración.
- Haga clic en `View Status` para verificar el estado de la configuración actual.

![Telegram](/feature/telegram.png)

## Cambio de idioma {#language-switching}

> [!NOTE]
> Esta función está disponible desde v1.2.0

Usa `/lang <código>` para elegir tu idioma. `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`.

### Activar cambio de idioma {#enable-language-switching}

Necesita configurar `TG_ALLOW_USER_LANG = true` en las variables del worker para habilitar esta función.

### Uso {#usage}

- `/lang zh` - Cambiar a chino
- `/lang en` - Cambiar a inglés
- `/lang` - Ver la configuración del idioma actual

Las preferencias de idioma se guardan en KV, y cada usuario puede establecer sus preferencias de forma independiente.

## Envío de correo por usuario {#per-user-mail-push}

El bot de Telegram admite **notificaciones push por usuario**. Después de que un usuario asocia una dirección, los correos electrónicos recibidos en esa dirección se envían automáticamente al usuario correspondiente.

### Flujo de trabajo de usuario {#user-workflow}

1. Encuentra tu Bot desplegado en Telegram
2. Usa `/new [name@domain]` para crear una nueva dirección, o `/bind <credential>` para vincular una dirección existente.
3. Una vez unido, recibirá **notificaciones push automáticamente** cuando la dirección reciba correo
4. Usa `/address` para ver sus direcciones registradas.
5. Utilice `/unbind <address>` para unbinar una dirección

> [!TIP]
> Cada usuario puede asignar hasta `TG_MAX_ADDRESS` (por defecto 5) direcciones.

### Empuje global {#global-push}

Los administradores pueden habilitar **Empuje de correo global** en el panel de administración bajo `Settings` - Inteligente `Telegram`, empujando todos los correos electrónicos a una lista especificada de IDes de usuario Telegram.

- `enableGlobalMailPush`: Habilitar el envío global.
- `globalMailPushList`: Lista de IDs de usuario de Telegram para recibir envíos globales

> [!NOTE]
> El envío global y el envío por usuario pueden funcionar simultáneamente. Si una dirección está asociada a un usuario que también está en la lista de envío global, recibirá dos notificaciones.

### Envío de archivo adjunto {#attachment-push}

> [!NOTE]
> Esta función está disponible desde v1.5.0

Configura `ENABLE_TG_PUSH_ATTACHMENT = true` para enviar adjuntos en grupos multimedia de Telegram. Cada grupo necesita al menos dos archivos; un adjunto único o un último lote de un solo archivo no se envía.

- El límite de tamaño de archivo único es de 50MB (límite de la API de Bot de Telegram), los archivos adjuntos demasiado grandes se omiten
- Se envían múltiples archivos adjuntos en grupos a través de `sendMediaGroup`, hasta 6 por grupo.
- El primer archivo adjunto incluye el remitente y el asunto como subtítulo

## Mini App {#mini-app}

Puede desplegarse mediante la línea de comandos o la interfaz de usuario

### Despliegue de UI {#ui-deployment}

[ES · Cloudflare Pages](/es/guide/ui/pages)

> [!NOTE]
> Descarga el zip desde aquí, [telegram-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip)
>
> Modificar el archivo index-xxx.js en el zip, donde xx es una cadena aleatoria
>
> Busque `https://temp-email-api.xxx.xxx`, reemplácelo con su dominio de trabajo y luego despliegue el nuevo archivo zip.

### Despliegue en línea de comandos {#command-line-deployment}

```bash
cd frontend
pnpm install
```

En el primer despliegue, crea `.env.prod` a partir de `.env.example` dentro de `frontend`. Usa el comando de tu terminal.

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

Antes de compilar, edita `.env.prod`. Define `VITE_IS_TELEGRAM=true` y sustituye el ejemplo de `VITE_API_BASE` por la URL HTTPS del Worker desplegado sin la barra final.

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

Sustituye `YOUR_TELEGRAM_PAGES_PROJECT` por el nombre del proyecto Pages reservado para la Mini App. Configura `production` como rama de producción del proyecto Pages dedicado a la Mini App. Ambos comandos de despliegue apuntan a esa rama.

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> Usuarios de Windows: La variable de entorno `VITE_IS_TELEGRAM=true` dentro de los scripts npm no funciona en Windows.
> Por favor, establezca `VITE_IS_TELEGRAM=true` manualmente en su archivo `.env.prod`, y luego utilice la orden de compilación normal en su lugar:
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- Después de la implementación, por favor complete la URL web en la página `Telegram Mini App URL` de `Settings` -> `Telegram Mini App` en el backend administrativo.
- Por favor, ejecute `/setmenubutton` en `@BotFather`, luego ingrese su dirección web para configurar el botón `Open App` en la esquina inferior izquierda.
- Por favor, ejecute `/newapp` en `@BotFather` para crear una nueva aplicación y registrar la mini aplicación.
