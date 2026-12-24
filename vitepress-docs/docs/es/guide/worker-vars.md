# Variables del Worker {#worker-variables}

> [!NOTE] Nota
> Para la sintaxis de despliegue CLI, por favor consulte `worker/wrangler.toml.template`.

## Valores por defecto y valores de ejemplo {#defaults-and-example-values}

Cada tabla separa **Requerido**, **Predeterminado / Cuando no se establece** y **Ejemplo**. Las variables requeridas deben configurarse para la implementación. Otros valores por defecto describen el comportamiento real del Worker durante el tiempo de ejecución cuando la variable está desactivada; no son configuraciones de ejemplo del `wrangler.toml.template`.

A menos que una entrada o sus notas describan un fallback diferente, un booleano `Text/JSON` solo se activa con el valor booleano `true` o la cadena `"true"`; un valor no establecido se trata como `false`. Por lo tanto, una función `ENABLE_*` no establecida se deshabilita por defecto, mientras que una restricción `DISABLE_*` no establecida no se aplica. Para cadenas, números, arrays y objetos, utilice el comportamiento unset documentado en la entrada correspondiente.

## Variables principales {#core-variables}

| Nombre de la variable              | Tipo        | Requerido | Descripción                                                            | Predeterminado / Cuando no establecido | Ejemplo                              |
| -------------------------- | ----------- | -------- | ---------------------------------------------------------------------- | -------------------- | ------------------------------------ |
| `DOMAINS`                  | JSON        | Sí      | Todos los dominios para correo temporal, soporta múltiples dominios             | Ninguno                 | `["awsl.uk", "dreamhunter2333.xyz"]` |
| `JWT_SECRET`               | Texto/Secreto | Sí      | Clave secreta para firmar JWTs utilizada en inicio de sesión y autenticación. Utilice una cadena aleatoria, por ejemplo, generada con `openssl rand -hex 32`. | Ninguno | `a1b2c3d4...` |
| `ADMIN_PASSWORDS`          | JSON        | No       | Contraseños del consola administrativa; el inicio de sesión con contraseña administrativa está deshabilitado cuando no está establecido   | `[]`                 | `["123", "456"]`                     |
| `DISABLE_USER_SYSTEM`      | Texto/JSON   | No       | Bloquear las API del sistema de usuarios y ocultar las interfaces de usuario                        | `false`              | `true` |
| `ENABLE_USER_CREATE_EMAIL` | Texto/JSON   | No       | ¿Permitir que los usuarios creen buzones de correo?                             | `false`              | `true` |
| `ENABLE_USER_DELETE_EMAIL` | Texto/JSON   | No       | ¿Permitir que los usuarios eliminen correos electrónicos?                                | `false`              | `true` |
| `ENABLE_MAIL_READ_STATUS`  | Texto/JSON   | No       | Habilita el estado de correos leídos/no leídos. Actualice el esquema de la base de datos antes de habilitarlo. | `false` | `true` |
| `ENABLE_WEB_PUSH` | Text/JSON | No | [Notificaciones de correo nuevo](./feature/mailbox#web-push) · D1 `v0.0.13` | `false` | `true` |
| `VAPID_PUBLIC_KEY` | Text | No | Web Push · Clave pública | — | Base64url |
| `VAPID_PRIVATE_KEY` | Secret | No | Web Push · Clave privada | — | Base64url |
| `VAPID_SUBJECT` | Text | No | Web Push · Contacto | — | `mailto:admin@example.com` |
| `ENABLE_MAIL_PROCESSING`   | Texto/JSON   | No       | Activar resúmenes a demanda y traducción a través del [servicio de IA del sitio](./feature/ai-extract#mail-processing), de forma independiente de la extracción automática | `false` | `true` |
| `ENABLE_CUSTOM_MAIL_PROCESSING` | Texto/JSON | No | Permite usar [modelos configurados en el navegador](./feature/ai-extract#custom-mail-models) en todos los buzones | `false` | `true` |
| `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER` | Texto/JSON | No | Lee y analiza el correo guardado para obtener resúmenes y traducciones, en lugar de aceptar el contenido proporcionado por el navegador. | `false` | `true` |
| `MAIL_PROCESSING_MAX_INPUT_LENGTH` | Texto/JSON | No | Límite de caracteres de entrada del modelo para ambos modos, hasta 120,000; todavía se aplican los límites propios del modelo | `24000` | `36000` |
| `MAIL_PROCESSING_PROVIDER` | Texto        | Cuando está activado | Proveedor de modelos de sitio para resúmenes y traducciones a demanda | Ninguno | `workers-ai` |
| `MAIL_PROCESSING_MODEL`    | Texto        | Para APIs externas | Nombre del modelo para el procesamiento de correos a petición | Solo el modo predeterminado de Workers AI | `@cf/meta/llama-3.1-8b-instruct-fast` |
| `MAIL_PROCESSING_BASE_URL` | Texto        | No       | Prefijo de API HTTPS opcional para el proveedor externo seleccionado | Proveedor por defecto | `https://api.openai.com/v1` |
| `MAIL_PROCESSING_API_KEY`  | Secreto      | Para APIs externas | Clave de API para el proveedor configurado | Ninguno | Establecer como secreto API del Worker |
| `MAIL_PROCESSING_SUMMARY_PROMPT` | Texto | No | Instrucciones personalizadas para resúmenes | Instrucciones integradas | `Highlight deadlines.` |
| `MAIL_PROCESSING_TRANSLATION_PROMPT` | Texto | No | Instrucciones personalizadas para las traducciones | Instrucciones integradas | `Preserve paragraph breaks.` |
| `ENABLE_AI_SEND_REVIEW` | Texto/JSON   | No       | [Revisión del correo saliente con IA](./feature/ai-extract#send-review) | `false` | `true` |
| `AI_SEND_REVIEW_PROVIDER` | Texto | No | Proveedor de revisión | `workers-ai` | `openai-chat` |
| `AI_SEND_REVIEW_MODEL` | Texto | Para APIs externas | Modelo de revisión | `@cf/cloudflare/clef-flash` (Workers AI) | `@cf/cloudflare/clef` |
| `AI_SEND_REVIEW_BASE_URL` | Texto        | No       | Prefijo de API HTTPS opcional para el proveedor externo seleccionado | Proveedor por defecto | `https://api.openai.com/v1` |
| `AI_SEND_REVIEW_API_KEY`  | Secreto      | Para APIs externas | Clave de API para el proveedor configurado | Ninguno | Establecer como secreto API del Worker |
| `AI_SEND_REVIEW_PROMPT` | Texto | No | Reglas adicionales | — | `Flag fake support notices.` |
| `ENABLE_ADDRESS_EXPIRY`    | Texto/JSON   | No       | Habilita la expiración opcional por dirección (`expiresAt`), la aplicación de la expiración y la limpieza con cron. Actualice la base de datos a `v0.0.11` antes de habilitarlo; deshabilitar pausa de la aplicación de la expiración y la limpieza sin borrar los plazos guardados. | `false` | `true` |
| `ENABLE_REDEEM_CODE`       | Texto/JSON   | No       | Habilita la página de canje, las API de canje público y la gestión de canje para administradores | `false` | `true` |
| `REDEEM_CODE_URL`          | Texto        | No       | URL externa para obtener códigos de canje                           | Vacio; enlace oculto   | `https://example.com/redeem-codes` |

> [!IMPORTANT] `DOMAINS` y `DEFAULT_DOMAINS` deben estar configurados ya en Cloudflare
> Cada dominio que usted agregue aquí (incluyendo `DEFAULT_DOMAINS`, `USER_ROLES.domains`, `RANDOM_SUBDOMAIN_DOMAINS` más abajo) **debe tener ya activado el enrutamiento de correo electrónico de Cloudflare y sus registros DNS de correo electrónico provisionados**. Después de desplegar al Worker, asigne la regla Catch-all del dominio a ese Worker; de lo contrario, los correos entrantes nunca llegarán al Worker.
> Vea [Cloudflare Email Routing](/es/guide/email-routing) para los pasos de configuración.

## Variables relacionadas con la consola {#console-related-variables}

| Nombre de la variable                  | Tipo      | Requerido | Descripción                                             | Predeterminado / Cuando no establecido | Ejemplo          |
| ------------------------------ | --------- | -------- | ------------------------------------------------------- | -------------------- | ---------------- |
| `PASSWORDS`                    | JSON      | No       | Pases privados del sitio web; debe ser un array de cadenas (también se puede introducir un array JSON para Secrets). Una configuración inválida devuelve `500 / Invalid PASSWORDS configuration` en lugar de desactivar la protección de contraseñas. | No establecido, cadena vacía, o sin contraseñas no vacías: acceso público | `["123", "456"]` |
| `ADMIN_API_IP_WHITELIST`       | JSON      | No       | Lista blanca de IPs para la API de administración; cuando está configurada, solo los IPs listados pueden acceder a `/admin/*` | `[]`; sin restricciones de IP | `["203.0.113.10"]` |
| `DISABLE_ADMIN_PASSWORD_CHECK` | Texto/JSON | No       | Advertencia: omite la verificación de contraseña o usuario en la consola administrativa     | `false`              | `true`           |

Cuando `ADMIN_API_IP_WHITELIST` no está definido o está vacío, las IPs de origen no están restringidas. Una vez configurado, aplica tanto al acceso con contraseña de administrador como al acceso con token de usuario de administrador, confía únicamente en el encabezado `CF-Connecting-IP` de Cloudflare y rechaza las solicitudes sin ese encabezado.

## Correo electrónico: Variables relacionadas {#email-related-variables}

| Nombre de la variable                         | Tipo      | Requerido | Descripción                                                                                                                                                                                                       | Predeterminado / Cuando no establecido | Ejemplo                                   |
| ------------------------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------- |
| `PREFIX`                              | Texto      | No       | Prefijo predeterminado para nuevos nombres `email address`                                                                                                                                                                      | Vacío; sin prefijo     | `tmp`                                     |
| `MIN_ADDRESS_LEN`                     | Número    | No       | Longitud mínima del nombre `email address`                                                                                                                                                                            | `1`                  | `1`                                       |
| `MAX_ADDRESS_LEN`                     | Número    | No       | Longitud máxima del nombre `email address`                                                                                                                                                                            | `30`                 | `30`                                      |
| `DISABLE_CUSTOM_ADDRESS_NAME`         | Texto/JSON | No       | Deshabilitar nombres de direcciones de correo personalizadas; cuando esté activado, los usuarios no pueden ingresar nombres personalizados y se generan automáticamente.                                                                                            | `false`              | `true`                                    |
| `DISABLE_ADDRESS_UPDATED_AT`          | Texto/JSON | No       | Detener las actualizaciones en vivo de la actividad de direcciones individuales y a nivel de usuario, y desactivar la limpieza de direcciones inactivas manual o programada integrada. Los registros de tiempo de las direcciones iniciales, las operaciones de contraseña y otras reglas de limpieza permanecen sin cambios. | `false` | `true` |
| `ADDRESS_CHECK_REGEX`                 | Texto      | No       | Expresión regular para el nombre `email address`, utilizado sólo para validación                                                                                                                                             | Vacio; sin verificación      | `^(?!.*admin).*`                          |
| `ADDRESS_REGEX`                       | Texto      | No       | Expresión regular utilizada para reemplazar símbolos ilegales en los nombres `email address`. Use con precaución porque algunos símbolos pueden prevenir la recepción de correo                                                                     | `[^a-z0-9]`          | `[^a-z0-9]`                               |
| `DEFAULT_DOMAINS`                     | JSON      | No       | Dominios predeterminados disponibles para los usuarios (sin iniciar sesión o usuarios sin roles asignados)                                                                                                                                | Volver a `DOMAINS` | `["awsl.uk", "dreamhunter2333.xyz"]`   |
| `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` | Texto/JSON | No       | Prioriza el primer dominio predeterminado al crear una dirección sin dominio explícito, principalmente para escenarios de bots de Telegram.                                                                                        | `false`              | `true`                                    |
| `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` | Texto/JSON | No     | Permite que las API de creación de direcciones utilicen el coincidencia de sufijos de dominio base. Cuando está activado, si `example.com` está permitido, `/api/new_address` y `/admin/new_address` también pueden aceptar `foo.example.com` o `a.b.example.com`. | `false` cuando no existe un sobreescribir del administrador. | `true` |
| `RANDOM_SUBDOMAIN_DOMAINS`            | JSON      | No       | Dominios base que permiten subdominios aleatorios o manuales; el modo aleatorio puede convertir `name@abc.com` en `name@<random>.abc.com`                                                                                              | `[]`; deshabilitado       | `["abc.com"]`                            |
| `RANDOM_SUBDOMAIN_LENGTH`             | Número    | No       | Longitud aleatoria del subdominio, rango válido `1-63`                                                                                                                                                                       | `8`                  | `8`                                       |
| `DOMAIN_LABELS`                       | JSON      | No       | Para dominios en chino, use DOMAIN_LABELS para mostrar nombres localizados.                                                                                                                                                 | `[]`; nombres originales | `["中文.awsl.uk", "dreamhunter2333.xyz"]` |
| `ENABLE_AUTO_REPLY`                   | Texto/JSON | No       | Permite respuestas automáticas por correo electrónico. El filtro de remitente (`source_prefix`) admite tres modos: vacío para coincidir con todos los remitentes, prefijo para coincidencia con `startsWith`, o sintaxis `/regex/` para coincidencia con expresiones regulares (por ejemplo, `/@example\.com$/`). | `false` | `true` |
| `DEFAULT_SEND_BALANCE`                | Número/Texto | No     | Saldo por envío de correos electrónicos por defecto. Cuando es mayor que `0`, se inicializa automáticamente cuando los usuarios abren la página de configuración o envían un correo por primera vez.                                                                   | `0`                  | `1`                                       |
| `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE` | Texto/JSON | No | Asigna el saldo de envío inicial solo a buzones vinculados a cuentas registradas. | `false` | `true` |
| `ENABLE_ADDRESS_PASSWORD`             | Texto/JSON | No       | Activar soporte para contraseñas de direcciones; las contraseñas se generan para nuevas direcciones y pueden usarse para iniciar sesión y modificarlas.                                                                                            | `false`              | `true`                                    |
| `ADDRESS_PASSWORD_LOGIN_ONLY`         | Texto/JSON | No       | Solo es efectivo con `ENABLE_ADDRESS_PASSWORD=true`. Muestra solo el inicio de sesión con contraseña y emite JWTs para la bandeja de correo renovables de 30 días en la creación, el inicio de sesión y el acceso autorizado. Las credenciales tradicionales, enlaces y acceso a la API siguen siendo compatibles. Ver [sesiones de bandeja de correo](./feature/mail-api#mailbox-password-jwt-validation-and-renewal) | `false` | `true` |
| `ENABLE_AGENT_EMAIL_INFO`             | Texto/JSON | No       | Mostrar información de acceso al agente de IA en el diálogo del frontend “Credenciales de dirección y métodos de conexión” (JWT de dirección, APIs de correo parseado, enlace de habilidad)                                                                           | `false`              | `true`                                    |
| `SMTP_IMAP_PROXY_CONFIG`              | JSON      | No       | Mostrar información de conexión de proxy SMTP/IMAP en el diálogo de frontend "Credenciales de dirección y métodos de conexión"; solo visualización, no inicia el servicio de proxy, que debe desplegarse por separado.                         | Vacio; oculto        | Véase el ejemplo a continuación                         |
| `SEND_MAIL_DOMAINS`                   | JSON      | No       | Restringir los dominios de remitente que pueden utilizar la asociación `SEND_MAIL`                                                                                                                                                     | `[]`; todos los dominios permitidos | `["example.com", "mail.example.com"]` |

> [!NOTE]
> Cuando `DEFAULT_DOMAINS` no está definido o se configura como un array vacío, se utiliza `DOMAINS`.
>
> `RANDOM_SUBDOMAIN_DOMAINS` define el alcance del dominio base compartido por los métodos aleatorios y manuales del frontend
> Modos de subdominio. No crea el enrutamiento de subdominio de Cloudflare para usted.
>
> Para recibir realmente correo en direcciones como `name@<random>.abc.com`, ** debe añadir un comodín
> `*` Registro MX bajo el dominio base en DNS** al copiar los registros MX existentes del apex.
> host `*` (preservando la prioridad y el destino de cada registro). El enrutamiento de correos electrónicos de Cloudflare no
> Heredar la configuración de apex en subdominios — véase
> [Enrutamiento de correos de Cloudflare — Subdominios](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> docs,
> [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035) y
> [Configurar correo con subdominio](/es/guide/feature/subdomain).
>
> Las direcciones de subdominio se utilizan generalmente mejor solo para recibir; para enviar, prefiere el dominio principal.
> domínio.
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` es independiente de esos modos frontend. Permite la API
> Los llamadores **especifican directamente** subdominios como `foo.example.com` bajo otros dominios base permitidos.
>
> Si se establece explícitamente `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` en `false`, la función se deshabilita en todo el sitio.
> En el resto de los casos, tiene prioridad la configuración guardada en el panel de administración.
> Si el panel carece de configuración para esta opción, se usa el valor de la variable de entorno.
>
> El panel ofrece tres opciones: **Seguir variable de entorno**, **Forzar habilitación** y **Forzar deshabilitación**.
> Al guardar **Seguir variable de entorno**, se elimina la configuración específica del panel
> y se recupera el comportamiento previsto para una opción sin configurar.
>
> `SEND_MAIL_DOMAINS` solo afecta al camino de fallback de `SEND_MAIL`.
> `/admin/send_mail_by_binding`. No afecta a Resend, SMTP ni a `verifiedAddressList`.
>
> Ejemplo `SMTP_IMAP_PROXY_CONFIG`:
>
> ```json
> {
>   "smtp": { "host": "smtp.example.com", "port": 8025, "starttls": true },
>   "imap": { "host": "imap.example.com", "port": 11143, "starttls": true }
> }
> ```
>
> SMTP e IMAP pueden utilizar nombres de host diferentes, lo cual es útil para proxies inversos o mapeos de puertos separados.

## Recepción de correos electrónicos - Variables relacionadas {#email-reception-related-variables}

| Nombre de la variable                   | Tipo      | Requerido | Descripción                                                                                                            | Predeterminado / Cuando no establecido | Ejemplo                    |
| ------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------- | -------------------------- |
| `BLACK_LIST`                    | Texto      | No       | Lista negra de remitentes separada por comas; coincidencia de subfrases sensible a mayúsculas contra el remitente del envoltorio SMTP y cada dirección de correo analizada desde From, de forma independiente del análisis del cuerpo del correo. Cualquier coincidencia rechaza el correo. La lista negra de remitentes administradores sigue la misma regla; los nombres de visualización no se coinciden. | Vacio; sin bloqueo | `gov.cn,edu.cn` |
| `ENABLE_CHECK_JUNK_MAIL`        | Texto/JSON | No       | ¿Activar la verificación de correos no deseados, usada con las siguientes dos listas?                                                | `false`              | `true`                     |
| `JUNK_MAIL_CHECK_LIST`          | JSON      | No       | Comprobación de existencia; los fallos o errores registrados hacen que el Worker rechace el correo como spam, mientras que `none` y SPF/DKIM `neutral` se tratan como ausentes  | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `JUNK_MAIL_FORCE_PASS_LIST`     | JSON      | No       | Comprobación estricta de paso; cada elemento debe devolver explícitamente `pass`, de lo contrario se trata como basura                           | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `FORWARD_ADDRESS_LIST`          | JSON      | No       | Reenvío global solo externo a través de Cloudflare; no utiliza entrega en buzón interno                                | `[]`; deshabilitado       | `["xxx@xxx.com"]`          |
| `REMOVE_EXCEED_SIZE_ATTACHMENT` | Texto/JSON | No       | Elimina todos los adjuntos cuando el mensaje sin procesar alcanza 2 MiB. La reconstrucción puede alterar otros datos del mensaje.                                   | `false`              | `true`                     |
| `REMOVE_ALL_ATTACHMENT`         | Texto/JSON | No       | Eliminar todos los archivos adjuntos; el correo electrónico podría perder alguna información debido al procesamiento.                                                 | `false`              | `true`                     |
| `ENABLE_MAIL_GZIP`              | Texto/JSON | No       | Cuando esté activado, los nuevos correos electrónicos se comprimen con gzip y se almacenan en la columna `raw_blob` para ahorrar espacio en la base de datos D1. Los datos en formato texto plano `raw` existentes son automáticamente compatibles para lectura. **Primero, ejecute la migración de la base de datos (`Admin -> Quick Setup -> Database -> Migrate Database` o `POST /admin/db_migration`) para asegurarse de que la columna `raw_blob` exista antes de activarlo. Esta función implica un sobrecargo en el consumo de CPU para compresión/descompresión, por lo que se recomienda activarla en un plan de Cloudflare Worker de pago.** | `false` | `true` |
| `ENABLE_RAW_MAIL_CHUNKS`        | Texto/JSON | No       | Cuando se activa, los correos nuevos cuyo contenido bruto (o datos gzip) supera 1,000,000 bytes se almacenan en bloques en la tabla `raw_mail_chunks`, de modo que ya no falla el límite de 2MB de filas de D1. **Antes de habilitar la escritura por bloques, migra la base de datos (`Admin -> Quick Setup -> Database -> Migrate Database` o `POST /admin/db_migration`); antes de la migración, los correos se almacenan como antes, incluso cuando está activada.** Después de desactivarla, los correos nuevos se almacenan de forma tradicional y los correos en bloques permanecen legibles. | `false` | `true` |
| `CLEANUP_BATCH_SIZE`            | Número    | No       | Límite por ejecución para las tareas integradas de correo, envío de correos y limpieza de direcciones, rango válido `1-5000`. Valores más pequeños reducen la presión D1 por ejecución; valores más grandes eliminan los archivos pendientes más rápido. | `3000` | `3000` |

> [!NOTE]
> Los resultados de autenticación siguen sus estándares: SPF `none` significa que no se encontró ningún dominio o registro SPF utilizable, y SPF `neutral` debe tratarse como `none`. DKIM `none` significa que el mensaje no está firmado, y DKIM `neutral` también se trata como no firmado; DMARC `none` significa que no se encontró ninguna política DMARC aplicable. Los resultados no registrados y las versiones de métodos no soportados se ignoran. `JUNK_MAIL_CHECK_LIST` trata estos resultados como ausentes, mientras que `JUNK_MAIL_FORCE_PASS_LIST` todavía requiere un `pass` explícito y soportado.
>
> `ENABLE_MAIL_GZIP` aumenta el costo de CPU para la compresión con gzip al escribir y la descompresión al leer. Los Workers de plan gratuito son más propensos a alcanzar los límites de CPU, por lo que se recomienda un plan de pago antes de activarlo.
>
> `Junk mail checking` y `attachment removal` requieren análisis por correo electrónico, CPU de nivel libre es limitado, puede causar un gran tiempo de intersección de correo electrónico
>
> Si desea capacidades más potentes de análisis de correos electrónicos
>
> Consulte [Configurar el Worker para usar WASM para el análisis de correos](/es/guide/feature/mail_parser_wasm_worker)

## Variables relacionadas con Webhook {#webhook-related-variables}

| Nombre de la variable    | Tipo      | Requerido | Descripción                                       | Predeterminado / Cuando no establecido | Ejemplo            |
| ---------------- | --------- | -------- | ------------------------------------------------- | -------------------- | ------------------ |
| `ENABLE_WEBHOOK` | Texto/JSON | No       | ¿Activar el webhook?                         | `false`              | `true`             |
| `FRONTEND_URL`   | Texto      | No       | URL de frontend, utilizada para enviar URLs de correo webhook | Vacío                | `https://xxxx.xxx` |
| `BACKEND_URL`    | Texto      | No       | URL base pública del backend para los enlaces de archivos firmados | Vacio; las URLs de archivos adjuntos se omiten | `https://temp-email-api.example.com` |

> [!NOTE]
> La funcionalidad Webhook requiere análisis de correos electrónicos, el CPU del plan gratuito está limitado y puede causar un tiempo de espera excesivo en el análisis de correos.
>
> Si desea capacidades más potentes de análisis de correos electrónicos
>
> Consulte [Configurar el Worker para usar WASM para el análisis de correos](/es/guide/feature/mail_parser_wasm_worker)

## Variables relacionadas con el usuario {#user-related-variables}

| Nombre de la variable                         | Tipo      | Requerido | Descripción                                                                                          | Predeterminado / Cuando no establecido | Ejemplo   |
| ------------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `USER_DEFAULT_ROLE` | Texto | No | Rol predeterminado al registrarse con verificación por correo o al iniciar sesión por OAuth2 por primera vez. No uses `ADMIN_USER_ROLE`. | Vacío; no se ha asignado ninguna función. | `vip` |
| `ADMIN_USER_ROLE`                     | Texto      | No       | Los usuarios cuyo rol es `ADMIN_USER_ROLE` pueden acceder a la Consola Administrativa                               | Vacío; ninguna función otorga acceso de administrador | `admin` |
| `USER_ROLES`                          | JSON      | No       | Lista personalizada de roles de usuario; `role` es un nombre personalizado, mientras que `vip` y `admin` son solo ejemplos.             | `[]`                 | Véase abajo |
| `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` | Texto/JSON | No       | Deshabilitar la creación de buzones de correo de usuarios anónimos; cuando esté activado, los usuarios solo pueden crear direcciones después de iniciar sesión.   | `false`              | `true`    |
| `NO_LIMIT_SEND_ROLE`                  | Texto      | No       | Roles que pueden enviar correos electrónicos ilimitados, múltiples roles separados por comas                             | Vacío; todas las roles realizan verificaciones de equilibrio | `vip,admin` |

> [!NOTE] USER_ROLES Configuración de roles de usuario
>
> - Los nombres de roles son definidos por el implementador; `vip` y `admin` en los ejemplos no son roles integrados. `USER_DEFAULT_ROLE`, `ADMIN_USER_ROLE` y `NO_LIMIT_SEND_ROLE` se refieren a estas configuraciones con el mismo nombre de rol.
> - Si `domains` está vacío, se utilizará `DEFAULT_DOMAINS`; si `DEFAULT_DOMAINS` también está vacío, se recurrira a `DOMAINS`.
> - Si el prefijo es null, se utilizará el prefijo predeterminado; si el prefijo es una cadena vacía, no se utilizará ningún prefijo.
>
> Al desplegar a través de la interfaz de usuario, configure `USER_ROLES` de esta manera: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`
>
> Al desplegar mediante la CLI, consulte `worker/wrangler.toml.template` y configure `USER_ROLES` de la siguiente manera: `[{ domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "vip", prefix = "vip" }, { domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "admin", prefix = "" }]`

## Variables relacionadas con la web {#web-related-variables}

| Nombre de la variable              | Tipo        | Requerido | Descripción                                                              | Predeterminado / Cuando no establecido | Ejemplo               |
| -------------------------- | ----------- | -------- | ------------------------------------------------------------------------ | -------------------- | --------------------- |
| `DEFAULT_LANG`             | Texto        | No       | Idioma predeterminado del mensaje de error API del Worker, soporta `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`                | Las API generales se redirigen a `en`; Telegram se redirige a `zh` | `zh` |
| `TITLE`                    | Texto        | No       | Título de la página frontend personalizada del sitio web, soporta HTML                        | Título localizado integrado | `Custom Title`    |
| `ANNOUNCEMENT`             | Texto        | No       | Anuncio de página frontend personalizada, soporta HTML                         | Vacio; oculto        | `Custom Announcement` |
| `ALWAYS_SHOW_ANNOUNCEMENT` | Texto/JSON   | No       | ¿Mostrar siempre un anuncio incluso cuando no haya cambios?               | `false`              | `true`                |
| `COPYRIGHT`                | Texto        | No       | Texto del pie de página del frontend personalizado, soporta HTML                               | `Dream Hunter`       | `Custom Copyright`    |
| `ADMIN_CONTACT`            | Texto        | No       | Información de contacto del administrador, puede ser cualquier cadena de texto                             | Vacio; oculto        | `xxx@gmail.com`       |
| `DISABLE_SHOW_GITHUB`      | Texto/JSON   | No       | Ocultar el enlace de GitHub a nivel global                                            | `false`; visible     | `true`                |
| `DISABLE_SHOW_GITHUB_FOR_USER` | Texto/JSON | No     | Ocultar el enlace de GitHub para usuarios normales, manteniéndolo visible para usuarios administradores | `false`; visible | `true` |
| `STATUS_URL`               | Texto        | No       | URL de la página de monitoreo de estado; muestra el botón del menú Estado cuando está configurado     | Vacio; oculto        | `https://status.example.com` |
| `CF_TURNSTILE_SITE_KEY`    | Texto/Secreto | No       | Configuración de Turnstile CAPTCHA (para creación de nueva dirección, código de registro, etc.) | Vacio; las comprobaciones relacionadas deshabilitadas | `xxx` |
| `CF_TURNSTILE_SECRET_KEY`  | Texto/Secreto | No       | Configuración de Turnstile CAPTCHA (para creación de nueva dirección, código de registro, etc.) | Vacio; las comprobaciones relacionadas deshabilitadas | `xxx` |
| `ENABLE_GLOBAL_TURNSTILE_CHECK` | Texto/JSON | No   | Activar el Turnstile CAPTCHA global para todas las formas de inicio de sesión (inicio de sesión de administrador, inicio de sesión de usuario, inicio de sesión con contraseña de dirección), se requieren claves Turnstile. | `false` | `true` |

## Variables relacionadas con el bot de Telegram {#telegram-bot-related-variables}

| Nombre de la variable        | Tipo      | Requerido | Descripción                                                                 | Predeterminado / Cuando no establecido | Ejemplo |
| -------------------- | --------- | -------- | --------------------------------------------------------------------------- | -------------------- | ------- |
| `TELEGRAM_WEBHOOK_SECRET` | Secreto | No | Autentica las entregas del webhook de Telegram. Puede quedar sin configurar en instalaciones anteriores. [Telegram](./feature/telegram.md#webhook-authentication) | — | — |
| `TG_MAX_ADDRESS`     | Número    | No       | Número máximo de buzones que pueden estar vinculados al Bot de Telegram           | `5`                  | `5`     |
| `TG_BOT_INFO`        | Texto      | No       | La información predefinida del bot puede reducir la latencia de webhook.                              | Vacío; consultado en tiempo de ejecución | `{}` |
| `TG_ALLOW_USER_LANG` | Texto/JSON | No       | Permite a los usuarios cambiar el idioma mediante el comando `/lang`                          | `false`              | `true`  |
| `ENABLE_TG_PUSH_ATTACHMENT` | Texto/JSON | No | Activar el envío de archivos adjuntos por correo electrónico a través de Telegram push, con un límite de 50 MB por archivo | `false` | `true` |

> [!NOTE]
> La funcionalidad de Telegram requiere análisis de correos electrónicos, el CPU del plan gratuito está limitado y puede causar tiempos de espera largos durante el análisis de correos.
>
> Si desea capacidades más potentes de análisis de correos electrónicos
>
> Consulte [Configurar el Worker para usar WASM para el análisis de correos](/es/guide/feature/mail_parser_wasm_worker)

## Variables relacionadas con el reenvío de correos electrónicos {#email-forwarding-related-variables}

Admin or `SUBDOMAIN_FORWARD_ADDRESS_LIST` rules targeting addresses under domains listed in `DOMAINS` reuse receive processing for storage, extraction and notifications, but do not forward or auto-reply again. Las direcciones desconocidas siguen la configuración existente de rechazo de destinatario. Los originales se conservan por defecto; active la opción “Eliminar el original después de reenviar” en una regla para eliminar el original actual al final del procesamiento del correo después de la entrega exitosa. `FORWARD_ADDRESS_LIST` solo reenvía a direcciones externas a través de Cloudflare y no utiliza la entrega en el buzón interno. No es necesaria la migración de la base de datos.

| Nombre de la variable                     | Tipo | Requerido | Descripción                                                                              | Predeterminado / Cuando no establecido | Ejemplo   |
| --------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------- | -------------------- | --------- |
| `SUBDOMAIN_FORWARD_ADDRESS_LIST`  | JSON | No       | Configuración de reenvío de subdominio/regla, soporta filtrado por dominio y expresiones regulares de origen  | `[]`; deshabilitado       | Véase abajo |

> [!NOTE] Configuración SUBDOMAIN_FORWARD_ADDRESS_LIST
>
> La versión 1.2.0 añadió los campos `sourcePatterns` y `sourceMatchMode` para filtrar por expresiones regulares de dirección de remitente:
>
> - `domains`: Lista de dominios de destino; coincide con todos los dominios si está vacía
> - `forward`: Dirección de destino de reenvío
> - `deleteOriginal`: Elimina el correo original al final del procesamiento de correos una vez que esta regla se cumple (opcional, valor por defecto `false`; el reenvío a la misma dirección o un reenvío fallido no elimina el original; los enlaces al correo original y a los archivos adjuntos dejan de funcionar después de la eliminación)
> - `sourcePatterns`: Lista de regex para direcciones de origen (opcional)
> - `sourceMatchMode`: Modo de coincidencia, `any` (coincidir con cualquier cosa, por defecto) o `all` (coincidir con todas).
> - `recipientPatterns`, `recipientMatchMode`: Lista opcional de expresiones regulares para destinatarios y modo de coincidencia `any` (por defecto) / `all`, con el mismo comportamiento que los filtros de remitente.
>
> Los filtros de dominio, remitente y destinatario deben coincidir todos; los filtros vacíos se ignoran. El coincidencia de expresiones regulares es insensible a mayúsculas/minúsculas con respecto a la dirección completa del sobre, no a los encabezados MIME. Por ejemplo, `{"domains":["example.com"],"forward":"admin@example.com","recipientPatterns":["^[^@]*admin[^@]*@"]}` redirige a los destinatarios que contienen `admin` al buzón interno de administración. Deshabilitar “Bloquear la recepción de correos de direcciones desconocidas” si el destinatario original no es una bandeja de correo registrada. El comportamiento de rechazo, reenvío y eliminación existente se mantiene sin cambios; no se requiere migración de base de datos.
>
> Los patrones de reenvío tienen un máximo de 200 caracteres. Revisa las expresiones regulares con retroceso costoso. El límite de longitud por sí solo no evita ReDoS.
>
> ```toml
> SUBDOMAIN_FORWARD_ADDRESS_LIST = """
> [
>     {"domains":[""],"forward":"xxx1@xxx.com"},
>     {"domains":["subdomain-1.domain.com","subdomain-2.domain.com"],"forward":"xxx2@xxx.com"},
>     {"domains":["example.com"],"forward":"admin@xxx.com","sourcePatterns":[".*@github.com",".*@gitlab.com"],"sourceMatchMode":"any"}
> ]
> """
> ```

## Otras variables {#other-variables}

| Nombre de la variable           | Tipo      | Requerido | Descripción                                                                                                                                                                                                                                                   | Predeterminado / Cuando no establecido | Ejemplo   |
| ----------------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `ENABLE_ANOTHER_WORKER` | Texto/JSON | No       | ¿Activar a otros Workers para procesar correos electrónicos?                                                                                                                                                                                                             | `false`              | `true`    |
| `ANOTHER_WORKER_LIST`   | JSON      | No       | - Configuración para otros Workers para procesar correos electrónicos; se pueden configurar múltiples Workers <br/> - Filtro por palabras clave y llamar al método del Worker vinculado (el nombre del método por defecto es `rpcEmail`)<br/> - `keywords` es obligatorio; de lo contrario, el Worker no se activa | `[]` | Véase abajo |

> [!NOTE]
> Ejemplo de configuración `ANOTHER_WORKER_LIST`
>
> ```toml
> #ANOTHER_WORKER_LIST ="""
> #[
> #    {
> #        "binding":"AUTH_INBOX",
> #        "method":"rpcEmail",
> #        "keywords":[
> #            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
> #            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
> #        ]
> #    }
> #]
> #
> ```
