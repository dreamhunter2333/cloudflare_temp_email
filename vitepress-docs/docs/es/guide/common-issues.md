# Preguntas frecuentes {#faq}

> [!NOTE] Nota
> Si no encuentras una solución aquí, por favor busca o pregunta en `Github Issues`, o pregunta en el grupo de Telegram.

## General {#general}

| Problema                                                  | Solución                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Enviar correos electrónicos a direcciones de reenvío autenticadas utilizando Cloudflare Workers | Utilice la API de CF para enviar, solo admite direcciones de destinatarios vinculadas a CF, es decir, las direcciones de destino de reenvío de correo de CF. |
| Vincular múltiples dominios                               | Cada dominio debe configurar el reenvío de correos electrónicos al trabajador                                         |
| El subdominio no puede recibir correos electrónicos                         | Los subdominios deben tener el correo electrónico Routing **habilitado por separado** on Cloudflare con sus propios registros DNS y regla de Catch-all. Habilitarlo sólo en el dominio del ápice NO cubre subdominios. [Enrutamiento de correos electrónicos](/es/guide/email-routing) |
| Recrear una bandeja de correo utilizada anteriormente muestra que la dirección ya existe | La dirección puede haber sido recreada o vinculada por otro usuario después de que haya expirado o sido desvinculada, por lo que un usuario normal no puede recuperarla directamente. Si tiene acceso administrativo, busque la dirección en la lista de direcciones administrativas, obtenga sus credenciales de dirección y luego vuelva a vincularla al usuario objetivo. |

## Trabajador relacionado {#worker-related}

| Problema                                                              | Solución                                                                    |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Uncaught Error: No such module "path". imported from "worker.js"` | [Referencia](/es/guide/ui/worker)                                            |
| `No such module "node:stream". imported from "worker.js"`          | [Referencia](/es/guide/ui/worker)                                            |
| `Subdomain cannot send emails`                                     | [Referencia](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515) |
| `Failed to send verify code: No balance`                           | Establezca correos ilimitados en el consola de administración o aumente la cuota en la página de permisos de envío |
| `GitHub OAuth unable to get email` / `[400]: Failed to get user email from OAuth2 provider` | La plantilla GitHub lee el campo `email` de `https://api.github.com/user`. Si la cuenta GitHub oculta su correo electrónico público, este campo es `null`. Seleccione un `Public email` en el perfil GitHub o cambie `User Info URL` a `https://api.github.com/user/emails`, `User Email Key` a `$[?(@.primary==true)].email`, y `Scope` a `user:email` |
| `Cannot read properties of undefined (reading 'map')` durante la inicialización de página | Primero verifique si `/open_api/settings` está devolviendo datos válidos. En una implementación directa con Worker, esto generalmente significa que las variables del Worker no se configuraron correctamente, así que verifique las variables en formato JSON como `DOMAINS` y `ADMIN_PASSWORDS`. Si esto ocurre en una implementación con Pages porque las solicitudes se envían al dirección de backend incorrecta, continúe con la sección de solución de problemas de Pages a continuación. |
| Worker backend se abre como `OK`, pero cada solicitud de frontend muestra `Network Error` | Primero, abra la interfaz frontend en una ventana incógnita para descartar un paquete de frontend antiguo en caché. Luego, asegúrese de que los modos de seguridad de Cloudflare, como Under Attack, Bot Fight o Managed Challenge, no estén aplicados al dominio de la API; esos desafíos del navegador bloquean las solicitudes XHR/API y se muestran como `Network Error`. |
| Mail de repente deja de llegar, eliminando algunos correos hace que funcione de nuevo, y los registros del Worker muestran `D1_ERROR: Exceeded maximum DB size` | La base de datos D1 ha alcanzado su límite de tamaño por base de datos y ya no puede escribir `raw_mails`. Elimine los correos antiguos, active la limpieza automática en la consola de administración y asegúrese de que el Worker tenga un horario en `Settings -> Trigger Events -> Cron Triggers`; de lo contrario, las configuraciones de limpieza de administración no se ejecutarán automáticamente. |

## Páginas relacionadas {#pages-related}

| Problema           | Solución                                                  |
| --------------- | --------------------------------------------------------- |
| `Network Error` | Primero, utilice el modo incógnito o limpie la caché del navegador y la caché de DNS; luego, inspeccione la URL de la solicitud fallida, el código de estado y el cuerpo de respuesta en el panel de Redes de los DevTools del navegador. |
| La implementación de las páginas muestra el error `map`, o las solicitudes de API como `/admin/users` / `/admin/new_address` devuelven `405 Method Not Allowed`. | Esto generalmente se debe a una dirección incorrecta entre frontend y backend. Verifique `VITE_API_BASE`, la URL ingresada al generar el zip en la guía de UI, o `FRONTEND_ENV`: para la implementación separada de frontend/backend que se comunica directamente con Worker, debe ser la URL raíz de la API de Worker de backend, comenzando con `https://` y sin final `/`; si utiliza `PAGE_TOML` para proxyar solicitudes de backend a través de Page Functions, `VITE_API_BASE` puede quedar vacío para usar solicitudes de origen mismo. Véase [Implementación de Frontend en Pages](/es/guide/ui/pages) |
| Actualizar la página o visitar directamente `/admin`, `/user` devuelve 404 | Este proyecto es una aplicación de una sola página (SPA). Al implementar Páginas a través de la UI, establece "Manejo no encontrado" para `Single-page application (SPA)` en las opciones avanzadas. Ver [Páginas Despliegue de Frontend](/es/guide/ui/pages) |
| Admin login muestra `Network Error` y la solicitud es `/open_api/admin_login` | Verifique que la URL raíz de la API de backend utilizada al generar el archivo zip del frontend sea el dominio Worker, y no el dominio Pages; no debe incluir `/admin`, `/api` ni un `/` final. También confirme que la respuesta no sea una página de desafío de seguridad de Cloudflare. |

## Envío de correos electrónicos Relacionados {#email-sending-related}

| Problema           | Solución                                                  |
| --------------- | --------------------------------------------------------- |
| Establezca `DEFAULT_SEND_BALANCE`, pero sigue obteniendo `No balance`. | Actualice la página de configuración o intente enviar de nuevo primero. Cuando `DEFAULT_SEND_BALANCE > 0`, el sistema solo inicializa automáticamente la cuota predeterminada para direcciones que aún **no tienen fila `address_sender`**. Las filas existentes —incluyendo las filas heredadas `balance = 0 && enabled = 0`, las filas deshabilitadas por el administrador y las filas editadas por el administrador— nunca se modifican durante el ejecución y deben restaurarse manualmente por un administrador (habilitar + establecer balance). Alternativamente, agregue la dirección a la "Lista de direcciones de envío sin límite" en la consola de administrador, o configure `NO_LIMIT_SEND_ROLE`. |
| Error: `Please enable resend or smtp for this domain` | Necesita configurar primero `RESEND_TOKEN` o `SMTP_CONFIG`. Véase [Configurar envío de correos electrónicos](/es/guide/config-send-mail). |
| `SMTP_CONFIG` configurado, pero el envío falla | Asegúrese de que la clave JSON sea **su propio dominio de envío** (por ejemplo, `your-domain.com`), y no el ejemplo `awsl.uk`. Véase [Configurar el envío de correos](/es/guide/config-send-mail#send-emails-using-smtp). |

## Relacionado con el cliente de correo {#mail-client-related}

| Problema           | Solución                                                  |
| --------------- | --------------------------------------------------------- |
| Establezca `ENABLE_ADDRESS_PASSWORD`, pero Foxmail/Outlook no puede iniciar sesión. | `ENABLE_ADDRESS_PASSWORD` solo habilita la API web de “inicio de sesión con contraseña de dirección”. **NO** proporciona un servicio estándar de IMAP/SMTP. Para usar clientes de correo, es necesario desplegar el [Servicio Proxy SMTP/IMAP](/es/guide/feature/config-smtp-proxy). |

## Bot de Telegram {#telegram-bot}

| Problema                                                                      | Solución                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Telgram Bot failed to get email: 400: Bad Request:BUTTON_URL_INVALID`    | La URL de la app mini tg está incorrecta; debería ser la URL de las páginas.          |
| `Telegram bot bind error: bind adress count reach the limit`               | Necesario establecer la variable de trabajador `TG_MAX_ADDRESS`                   |

## Github Actions {#github-actions}

| Problema                                                      | Solución                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Upstream Sync` informes `workflow scope or permission to merge` | El token carece de permiso para sincronizar los archivos de flujo de trabajo. Configure `UPSTREAM_SYNC_TOKEN` con `Contents: Read and write` y `Workflows: Read and write` para su tenedor; vea [configuración de actualización automática](/es/guide/actions/auto-update). Alternativamente, utilice `Sync fork` en la página principal del repositorio para sincronizar manualmente |
| Después de la implementación con Github Action, CF siempre muestra la rama de vista previa | Vaya a las configuraciones de las páginas CF para confirmar que la rama frontend coincide con la rama de despliegue frontend de Github Action. |
| Utilice GitHub Actions para actualizaciones automáticas, mientras se envían las solicitudes de backend a través de Page Functions | Activar el flujo de trabajo `Deploy Frontend with page function` y configurar el secreto `PAGE_TOML`. Copie `pages/wrangler.toml` en `PAGE_TOML`, luego cambie `service` por el nombre de su backend Worker. Este flujo de trabajo utiliza solicitudes de misma origen y no necesita `FRONTEND_ENV`. |
