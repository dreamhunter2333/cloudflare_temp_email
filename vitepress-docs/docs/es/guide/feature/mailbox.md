# Guía del buzón {#mailbox-walkthrough}

## Leer y buscar correos {#read-and-find-mail}

- Abre **Buzón → Bandeja de entrada** y selecciona un mensaje.
- El remitente, el asunto y el vista previa ayudan a distinguir los mensajes similares.
- El cuadro de búsqueda filtra la página actual.
- Utilice la paginación para los correos antiguos, active la actualización automática para los mensajes recibidos, o seleccione múltiples mensajes para acciones en lotes.
- Cuando el seguimiento de lectura está activado, el menú de mensajes permite marcar los correos como leídos o no leídos.

[![Lista de la bandeja de entrada, mensaje seleccionado y controles de lectura](/screenshots/inbox-es.webp)](/screenshots/inbox-es.webp)

- Abre **Más** para ver las acciones disponibles para los mensajes.
- Cuando está activado, **Resumir** genera un resumen y **Traducir** traduce el mensaje en el panel de lectura.
- Usa **Ver original** para volver al origen.
- La extracción automática de códigos y enlaces se configura de forma separada.

[Extracción de IA, resúmenes y traducción](./ai-extract)

## Notificaciones de correo nuevo {#web-push}

Solo se pide permiso al activar los avisos en los ajustes del buzón por HTTPS. En iOS/iPadOS 16.4 o posterior, añade el sitio a la pantalla de inicio y ábrelo desde allí. Solo recibe avisos el último dispositivo activado para cada buzón. El asunto, el remitente y el código extraído o una vista previa pueden aparecer en la pantalla de bloqueo. Toca para abrir el mensaje. Los avisos no entregados caducan en una hora.

Actualiza D1 a `v0.0.13`. Genera las claves con `npx web-push generate-vapid-keys` y guarda la privada con `wrangler secret put VAPID_PRIVATE_KEY`. `ENABLE_WEB_PUSH=true` · `VAPID_PUBLIC_KEY` · `VAPID_SUBJECT=mailto:admin@example.com`

El vínculo dura hasta 180 días, limitado por la vigencia del buzón y de la suscripción del navegador. Se renueva al abrir el buzón en los últimos 30 días. Desactivarlo no afecta a los demás buzones.

## Redactar, responder y reenviar {#compose-reply-and-forward}

- Antes de actualizar, copia los borradores que quieras conservar. Las versiones anteriores no registraban a qué buzón pertenecían, por lo que el editor no puede recuperarlos automáticamente de forma segura.
- Usa **Enviar correo** para elegir el remitente, escribir el destinatario y el asunto, y luego escribir en texto plano o HTML.
- Abre **Plantillas**, escribe un nombre y selecciona **Guardar plantilla**. Usa el mismo nombre para actualizar una plantilla. Al aplicarla se conservan el remitente y el destinatario.
  - Las acciones sobre plantillas requieren verificar los permisos en línea. Si se desactiva el envío en todo el sitio, puedes eliminarlas en la configuración del buzón o en su fila del centro de usuario.
  - El asunto, el mensaje y el formato se guardan solo en este navegador, por separado para cada buzón. Si vuelves a crear un buzón con la misma dirección, no hereda las plantillas anteriores. Las plantillas de administración se guardan aparte.
  - Si la plantilla cambia en otra pestaña mientras confirmas que quieres sobrescribirla o eliminarla, revisa la lista actualizada e inténtalo de nuevo.
  - Cerrar sesión o eliminar el buzón del servidor no borra las copias locales. Usa **Eliminar plantilla** para quitar una. Al borrar los datos de este sitio en el navegador, se eliminan todas las plantillas, incluidas las de buzones eliminados, y los demás datos locales del sitio.
- Usa **Responder** o **Reenviar** en el lector para comenzar con el mensaje seleccionado.
- Verifica **Bandeja de salida** después de enviar.
- El sitio necesita un método de envío configurado y la bandeja de correo necesita acceso para enviar.

[Configuración de envío](../config-send-mail) · [API de envío](./send-mail-api)

[![Formulario de composición que muestra al remitente, los créditos restantes y al editor](/screenshots/compose-es.webp)](/screenshots/compose-es.webp)

## Archivos adjuntos {#attachments}

- Abre un mensaje para ver sus archivos adjuntos y previsualizar las imágenes soportadas.
- Si el administrador configuró S3 o R2, guarde el archivo adjunto del mensaje y luego abra **Adjunto S3** para descargar o eliminar la copia almacenada.

[Configuración de almacenamiento y ejemplo ilustrado](./s3-attachment)

[![Archivo adjunto almacenado con controles de descarga y eliminación](/screenshots/attachments-es.webp)](/screenshots/attachments-es.webp)

## Respuestas automáticas {#automatic-replies}

- Abre **Respuesta automática**, activa la regla, ingresa el nombre de visualización, asunto y respuesta, y luego guarda.
- Deja el filtro de remitente en blanco para coincidir con todos los remitentes, o ingresa el prefijo o expresión regular requerido.
- Los mensajes nuevos que coincidan activan la respuesta.

Activa `ENABLE_AUTO_REPLY` en el Worker antes de configurar la regla del buzón. Escribe las expresiones regulares entre barras, como `/@example\.com$/`.

La respuesta automática requiere un Message-ID. Una copia reenviada internamente no activa la respuesta automática del buzón de destino.

[![Formulario de respuesta automática y filtro de remitentes](/screenshots/auto-reply-es.webp)](/screenshots/auto-reply-es.webp)

## Apariencia y diseño de lectura {#appearance-and-reading-layout}

- Utilice el encabezado para cambiar el tema o el idioma.
- **Apariencia** controla el ancho de la ventana dividida, el modo de lista de ancho completo, las líneas de vista previa y el intervalo de actualización.
- La bandeja de entrada principal y el modo simple usan «Anterior» y «Siguiente» por defecto. Activa **Mostrar el total de páginas** en **Apariencia** para solicitar el total exacto. En la bandeja principal, la versión de escritorio muestra botones numerados y la versión móvil, un campo de número de página y el total de páginas; el modo simple mantiene los botones y muestra la posición y el total cuando hay más de un correo. Si un Worker anterior devuelve `count`, se aplica el mismo comportamiento. La preferencia se guarda en este navegador.
- **Modo simple** abre un lector compacto.
- El correo HTML se muestra por separado de los estilos de la página.

[![Disposición del buzón, control de vista previa y actualización](/screenshots/appearance-es.webp)](/screenshots/appearance-es.webp)

[![Un mensaje en la vista compacta](/screenshots/simple-es.webp)](/screenshots/simple-es.webp)
