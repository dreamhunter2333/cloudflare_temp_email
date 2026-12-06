# Conexiones e integraciones {#connections-and-integrations}

## Webhooks y filtros de mensajes {#webhooks-and-message-filters}

- Abre **Buzón → Configuración de webhook**.
- Elija un preestablecido o especifique un destino, el método HTTP y el plantilla del cuerpo.
- Usa el filtro visual o JSON para coincidir con los mensajes seleccionados, verifica el filtro contra un mensaje y luego prueba la notificación antes de guardarla.
- Los administradores también pueden configurar un webhook global o una lista de permisos de direcciones.

[Campos, operadores y plantillas](./webhook)

[![Editor de webhook con ajustes predefinidos y filtro visual](/screenshots/webhook-es.webp)](/screenshots/webhook-es.webp)

## Telegram {#telegram}

- En **Admin → Bot de Telegram**, conecte su bot y configuren los destinos de notificación.
- Los usuarios pueden asociar una bandeja de correo, leer los mensajes entrantes en Telegram y abrir la Mini App cuando esté configurada.

[Configuración del bot, comandos y Mini App](./telegram)

[![Configuración de conexión y notificaciones del bot de Telegram](/screenshots/telegram-es.webp)](/screenshots/telegram-es.webp)

## Clientes de correo, la API y los agentes de IA {#mail-clients-the-api-and-ai-agents}

| Conexión | Cómo usarlo |
| --- | --- |
| SMTP e IMAP | Despliegue el proxy, configure su host, puertos y TLS, luego agregue la bandeja de correo a su cliente de correo. SMTP envía mensajes y IMAP los lee. [Configuración del proxy](./config-smtp-proxy) |
| API del buzón | [Crear una dirección](./new-address-api), usar sus credenciales para [leer correos](./mail-api) o [enviar correos](./send-mail-api), y luego [eliminar la dirección](./delete-address) cuando termine. |
| Agente de IA | En **Configuración del buzón**, abra el panel de credenciales. Introduzca la URL base de API y las credenciales del buzón en la función incluida para leer los mensajes procesados o enviar una respuesta. [Configuración del agente](./agent-email) |

El cuadro de credenciales muestra las instrucciones para agentes de IA al activar `ENABLE_AGENT_EMAIL_INFO`.

[![Configuración del agente de IA con credenciales de ejemplo](/screenshots/agent-es.webp)](/screenshots/agent-es.webp)

![Configuración de cuentas IMAP y SMTP en un cliente de correo](/feature/imap.png)

## Enrutamiento, análisis y extensiones {#routing-parsing-and-extensions}

- Configure [Cloudflare Email Routing](../email-routing) para entregar los mensajes entrantes al Worker. Los operadores pueden configurar un destino de reenvío global o reglas que coincidan con el dominio, el remitente y el destinatario en [las configuraciones del Worker](../worker-vars).
- El analizador Rust/WASM procesa mensajes MIME y archivos adjuntos. Para integraciones que requieren un analizador separado, siga la [configuración API del Worker de analizador](./mail_parser_wasm_worker).
- Un Worker adicional puede procesar mensajes a través de un servicio RPC después del paso de webhook. [Extensión Worker](./another-worker-enhanced)
- Los ajustes de despliegue frontend incluyen opciones de Google Ads y análisis. [Configuración de Google Ads](./google-ads) · [Variables frontend](../frontend-vars)

[![Reglas de reenvío por dominio, remitente y destinatario](/screenshots/forwarding-es.webp)](/screenshots/forwarding-es.webp)
