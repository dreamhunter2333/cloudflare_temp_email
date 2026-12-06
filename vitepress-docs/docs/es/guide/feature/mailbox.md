# Guía del buzón {#mailbox-walkthrough}

## Leer y buscar correos {#read-and-find-mail}

Abre **Mailbox → Inbox** y selecciona un mensaje. El remitente, el asunto y el vistazo previo ayudan a distinguir los mensajes similares. El cuadro de búsqueda filtra la página actual. Utilice la paginación para los correos antiguos, active la actualización automática para los mensajes recibidos, o seleccione múltiples mensajes para acciones en lotes. Cuando el seguimiento de lectura está activado, el menú de mensajes permite marcar los correos como leídos o no leídos.

[![Lista de Inbox, mensaje seleccionado y controles de lectura](/screenshots/inbox-es.webp)](/screenshots/inbox-es.webp)

Abre **Más** para ver las acciones disponibles para los mensajes. Cuando está activado, **Summarize** genera un resumen y **Translate** traduce el mensaje en el lugar correspondiente. Usa **Mostrar original** para volver al origen. La extracción automática de códigos y enlaces se configura de forma separada. [Extracción de IA, resúmenes y traducción](./ai-extract)

## Escribir, responder y enviar {#compose-reply-and-forward}

Usa **Enviar Correo** para elegir el remitente, escribir el destinatario y el asunto, y luego escribir en texto plano o HTML. Usa **Reply** o **Forward** en el lector para comenzar con el mensaje seleccionado. Verifica **Enviado** después de enviar. El sitio necesita un método de envío configurado y la bandeja de correo necesita acceso para enviar. [Configuración de envío](../config-send-mail) · [API de envío](./send-mail-api)

[![Formulario de composición que muestra al remitente, los créditos restantes y al editor](/screenshots/compose-es.webp)](/screenshots/compose-es.webp)

## Archivos adjuntos {#attachments}

Abre un mensaje para ver sus archivos adjuntos y previsualizar las imágenes soportadas. Si el administrador configuró S3 o R2, guarde el archivo adjunto del mensaje y luego abra **S3 Attachment** para descargar o eliminar la copia almacenada. [Configuración de almacenamiento y ejemplo ilustrado](./s3-attachment)

[![Archivo adjunto almacenado con controles de descarga y eliminación](/screenshots/attachments-es.webp)](/screenshots/attachments-es.webp)

## Respuestas automáticas {#automatic-replies}

Abre **Auto Reply**, activa la regla, ingresa el nombre de visualización, asunto y respuesta, y luego guarda. Deja el filtro de remitente en blanco para coincidir con todos los remitentes, o ingresa el prefijo o expresión regular requerido. Los mensajes nuevos que coincidan activan la respuesta.

[![Formulario de respuesta automática y filtro de remitentes](/screenshots/auto-reply-es.webp)](/screenshots/auto-reply-es.webp)

## Apariencia y diseño de lectura {#appearance-and-reading-layout}

Utilice el encabezado para cambiar el tema o el idioma. **Apariencia** controla el ancho de la ventana dividida, el modo de lista de ancho completo, las líneas de vista previa y el intervalo de actualización. **Modo Simple** abre un lector compacto. El correo HTML se muestra por separado de los estilos de la página.

[![Disposición del buzón, control de vista previa y actualización](/screenshots/appearance-es.webp)](/screenshots/appearance-es.webp)

[![Un mensaje en la vista compacta](/screenshots/simple-es.webp)](/screenshots/simple-es.webp)
