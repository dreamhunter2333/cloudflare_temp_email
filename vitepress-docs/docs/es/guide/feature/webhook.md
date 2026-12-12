# Configurar webhooks {#configure-webhook}

> [!NOTE]
> Si desea utilizar webhook, por favor conecte `KV` primero y configure la variable `worker` como `ENABLE_WEBHOOK = true`.
>
> Si desea que el webhook tenga capacidades más avanzadas de análisis de correos electrónicos, consulte [Configurar el Worker para usar WASM para el análisis de correos](./mail_parser_wasm_worker).

## Restricciones de URL de webhook

Las URL de webhook deben ser direcciones públicas `http`/`https` sin credenciales incrustadas. Localhost, las direcciones privadas, las de enlace local (incluidos los metadatos en la nube) y otras IP de uso especial se rechazan al activar, probar o entregar. No se siguen redirecciones: si una URL existente depende de una redirección, sustitúyala por el destino final. Un webhook desactivado con una URL antigua bloqueada aún puede guardarse (apagarse), pero volver a activarlo se rechaza hasta corregir la URL. Una entrega fallida no impide enviar otros webhooks del mismo correo.

## Requisitos previos {#prerequisites}

Necesita configurar su propio `webhook service` o utilizar un `third-party platform`. Este servicio necesita ser capaz de recibir solicitudes `POST` y parse datos `json`.

Este proyecto utiliza [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher) como servicio de webhook de ejemplo.

- Puede utilizar el servicio ofrecido por [msgpusher.com](https://msgpusher.com)
- También puede alojar el servicio `message-pusher` en su propio servidor, consulte [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher)

## Administrador: Configurar Webhook Global {#admin-configure-global-webhook}

![Telegram](/feature/admin-mail-webhook.png)

## Administrador: Permite que el correo utilice Webhook {#admin-allow-email-to-use-webhook}

![Telegram](/feature/admin-webhook-settings.png)

## Configurar Webhook para un correo electrónico específico {#configure-webhook-for-a-specific-email}

![Telegram](/feature/address-webhook.png)

## Filtros de correo {#mail-filters}

![Editor de filtro de Webhook](/feature/webhook-filter.webp)

Agregue condiciones en la configuración del webhook de correo administrativo o del webhook de buzón de correo. Cada webhook evalúa su propio filtro de forma independiente. El desfase solo omite ese webhook; el almacenamiento de correos, las listas negras, el reenvío y las notificaciones de Telegram no se afectan. No se requieren nuevas variables de entorno ni migraciones de base de datos.

La expresión se almacena en una propiedad opcional `filter` junto con `url`, `headers` y `body`, no dentro del plantilla Body. Los filtros ausentes o `null` preservan el comportamiento existente: enviar cada mensaje. Los editores visual y JSON utilizan la misma estructura:

```json
{
  "filter": {
    "operator": "and",
    "children": [
      { "field": "from", "operator": "regex", "value": "@example\\.com>$", "options": { "flags": "i" } },
      {
        "operator": "and",
        "children": [
          {
            "operator": "or",
            "children": [
              { "field": "subject", "operator": "contains", "value": "ALERT" },
              { "field": "subject", "operator": "regex", "value": "^DOWN\\b", "options": { "flags": "i" } }
            ]
          },
          {
            "operator": "not",
            "children": [{ "field": "text", "operator": "contains", "value": "maintenance" }]
          }
        ]
      }
    ]
  }
}
```

En el editor JSON de la página, introduzca solo la expresión dentro de `filter`, sin el envoltorio externo `filter`.

La raíz y cada hijo comparten el mismo selector de tipo de regla: Condición, Y, O, No. AND/OR tiene exactamente dos espacios, y NOT tiene uno; los hijos pueden estar anidados. Los nodos lógicos comienzan con espacios vacíos y las reglas incompletas no pueden ser guardadas. Eliminar a un hijo vacía su lugar; eliminar la raíz desactiva el filtrado. El cambio de AND/OR conserva los hijos; el cambio a otro tipo inicia un nuevo nodo.

Deshabilitar el webhook conserva el filtro guardado anteriormente, o no hay filtro si no existía ninguno. El cambio de estado no descarta el JSON ni los borradores visuales en la página actual; vuelva a habilitarlo para corregir y guardar el borrador.

### Campos y operadores {#fields-and-operators}

| Campo | Significado |
| --- | --- |
| `from` | Sender Parsed, idéntico a `${from}` en Body, por ejemplo `GitHub <notifications@github.com>`; el uso contiene para coincidir con un nombre o dirección de correo electrónico |
| `to` | Dirección de entrega real, no el encabezado To |
| `subject` | Tema procesado |
| `text` / `html` | Texto plano / HTML procesado; el contenido ausente es una cadena vacía. No busca el contenido bruto de MIME ni de archivos adjuntos. |
| `header.List-ID`, etc. | Todos los valores de un encabezado nombrado; los nombres de encabezados son sin distinción de mayúsculas y minúsculas. Escribe campos personalizados en el selector de campos. |

- `and` / `or` requieren exactamente dos hijos; `not` requiere exactamente uno. Los hijos pueden estar anidados, y la raíz también puede ser una condición de campo único. Los hijos no pueden ser `null`; utilice la anidación para combinar tres o más condiciones.
- `regex` utiliza `RegExp` nativo de JavaScript, sensible a mayúsculas por defecto. Opcional `options.flags`: `i` (ignorar mayúsculas/minúsculas), `m` (anclajes en múltiples líneas), `s` (los puntos coinciden con saltos de línea). Se soportan las referencias de mirada hacia adelante y hacia atrás en JavaScript; el backend compila y valida las expresiones al guardar. Los scripts de usuario nunca se ejecutan.
- La expresión regular nativa no garantiza un tiempo de ejecución lineal; los límites de longitud de regla y de nodo no eliminan los riesgos de retroceso. Utilice expresiones simples y evite repeticiones anidadas u otros patrones costosos que puedan consumir la CPU del Worker.
- Para encabezados repetidos, cualquier valor que coincida cumple con la condición; envolverlo en `not` requiere que todos los valores no coincidan. Los encabezados faltantes son listas vacías y no coinciden con ningún valor. El filtrado no implica autenticación del remitente y no reemplaza SPF/DKIM/DMARC.
- Límites: 8 niveles, 100 nodos, 100 caracteres por nombre de campo, 500 caracteres por valor. La interfaz frontend solo verifica la estructura, los campos y las claves de opciones soportadas por el editor; no compila expresiones regulares. El backend valida la sintaxis de regex y las banderas al guardar o verificar las reglas. Los errores se muestran en la página sin reemplazar los ajustes guardados. La acción de prueba existente no se ve afectada por los borradores de filtros.
- Los fallos en la procesación/evaluación omiten ese webhook y registran un error; `not` no puede convertir los fallos en coincidencias. Las configuraciones sin filtros mantienen el camino antiguo. Las variables y la renderización del cuerpo existente no cambian.

La eliminación del archivo adjunto reconstruye el correo utilizando el flujo existente, y luego restaura todos los encabezados From original en su orden original, en lugar de sustituir al remitente del envoltorio SMTP. Si el mensaje original no tiene encabezado From, la línea generada se elimina. Desaparecido o inválido No impide la eliminación de archivos adjuntos, y los controles de envío y correo almacenados utilizan el mismo `from` y `header.From`. Otros encabezados, temas y cuerpo de codificación mantienen su procesamiento existente, sin garantizar igualdad byte por byte antes y después de la eliminación; `to` siempre significa la dirección de entrega real.

### Operadores de texto y sensibilidad a mayúsculas/minúsculas {#text-operators-and-case-sensitivity}

Elija el comportamiento correspondiente directamente desde el selector de operador del filtro; no hay una casilla de verificación independiente para la sensibilidad a mayúsculas:

| Inseguro del caso (por defecto) | Distinto según el caso | Significado |
| --- | --- | --- |
| Igual a `equals` | Igual (case sensible) `equalsCaseSensitive` | Ajustar todo el campo |
| Contiene `contains` | Contiene (con sensibilidad a mayúsculas) `containsCaseSensitive` | Encuentra el texto en cualquier lugar en el campo |
| Comienza con `startsWith` | Comienza con (caso sensible) `startsWithCaseSensitive` | Ajuste el inicio del campo |
| Termina con `endsWith` | Termina con (caso sensible) `endsWithCaseSensitive` | Ajustar el final del campo |

Por ejemplo, un tema de `DOWN service` coincide con el valor `down` con **Contiene**, pero no con **Contiene (Caso sensible)**. Cambiar el valor a `DOWN` coincide con ambos. Usa **Solo comprobar → Especificar ID → Solo comprobar** en el área de filtrado para verificar sin enviar una solicitud de webhook.

JSON y el selector utilizan los mismos operadores, sin opción adicional de sensibilidad de casos. Pega esta condición **Incluye (sensibilidad de casos)** directamente en el editor JSON:

```json
{ "field": "subject", "operator": "containsCaseSensitive", "value": "DOWN" }
```

Los operadores de texto no aceptan `options`. Se permiten valores vacíos; por ejemplo, **Equals** con una cadena vacía coincide con un cuerpo vacío. Las expresiones regulares utilizan `options.flags`; ingrese `i` para ignorar mayúsculas/minúsculas.

### Pruebas y reutilización {#testing-and-reuse}

**Solo comprobar** abre un diálogo dedicado en el área de filtrado, con selección aleatoria de correos electrónicos o IDs especificados. Evalúa el borrador actual sin enviar un webhook. Se requiere un correo real, y se aplican verificaciones de propiedad de la bandeja de correos a los IDs seleccionados.

El botón y diálogo **Test** original mantienen su comportamiento: se puede seleccionar correo de forma independiente y enviar el webhook configurado **sin aplicar filtros**, incluso cuando el filtro no coincida o su borrador sea inválido. Úsalo para probar la conectividad y la renderización del cuerpo. Las dos acciones tienen estados independientes de selección y carga de correos. Los correos entrantes actuales todavía utilizan el filtro guardado para decidir la entrega.

Los POST dedicados `/api/webhook/check_filter` y `/admin/mail_webhook/check_filter` aceptan únicamente `{ "filter": expression, "mail_id": optionalMailId }` y devuelven `{ "success": true, "matched": true/false }`. No se requiere URL, encabezados ni cuerpo; no se envía ninguna solicitud y no se generan enlaces de archivos adjuntos. Omitir `filter` coincide con todo el correo. Se necesita un correo electrónico real, y las verificaciones de buzones solo pueden leer los correos de ese buzón.

Errores de análisis JSON en los guardados de configuración, verificaciones de reglas y pruebas de entrega utilizan el gestor de errores global existente y devuelven 500. Un JSON válido con una estructura de solicitud inválida devuelve 400. Los guardados y verificaciones también rechazan filtros inválidos sin reemplazar los ajustes guardados.

Los endpoints `/api/webhook/test` y `/admin/mail_webhook/test` existentes aceptan configuraciones además del `mail_id` opcional, y mantienen sus consultas originales y el flujo de entrega, sin leer ni validar `filter`. El éxito devuelve `{ "success": true }`; las respuestas de fallo de entrega permanecen sin cambios. No existe un parámetro `check_only`. Pruebas aleatorias sin correo mantienen el contenido original del muestreo; `${to}` en las pruebas de administrador sigue siendo `admin@test.com`.

El módulo de backend genérico `worker/src/utils/filter.ts` expone `compileFilter(expression, isFieldAllowed, operators)`, que valida y compila una expresión en una función que acepta campos de tipo cadena o array de cadenas. Registra un compilador de parámetros para extender los operadores. La asignación específica de correos y la filtración de listas de entrega se realizan junto con las funciones de procesamiento de webhooks existentes en `common.ts`; los manejadores de control se encuentran en los archivos de API de configuración de webhooks y son referenciados directamente por las rutas. El frontend genérico `FilterEditor.vue` acepta `v-model`, `fields` y `operators` (incluyendo las definiciones del editor de opciones), sin depender de APIs de webhook. El `WebhookComponent.vue` existente configura campos, operadores y su diálogo de verificación independiente directamente, sin un envoltorio de filtro específico para webhooks. La función y el diálogo de prueba de entrega existentes permanecen sin cambios. Otras funciones pueden proporcionar su propia configuración para reutilizar el editor.

## Ejemplos de plantillas de Webhook {#webhook-template-examples}

### Push del bot de Telegram {#telegram-bot-push}

Envía notificaciones por correo electrónico llamando directamente a la API del Bot de Telegram mediante webhook. Es adecuado para escenarios en los que no deseas implementar la integración completa del Bot de Telegram o necesitas un formato de envío personalizado.

- **URL**: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage`
- **Método**: `POST`
- **Cabecas**:

```json
{
    "Content-Type": "application/json"
}
```

- **Cuerpo**:

```json
{
    "chat_id": "YOUR_CHAT_ID",
    "text": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

> [!TIP]
> Para obtener tu `chat_id`: envía un mensaje al Bot, luego visita `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates` y busca el campo `chat.id` en la respuesta.

### Bot Push de WeChat Work {#wechat-work-bot-push}

- **URL**: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=YOUR_KEY`
- **Método**: `POST`
- **Cabecas**:

```json
{
    "Content-Type": "application/json"
}
```

- **Cuerpo**:

```json
{
    "msgtype": "text",
    "text": {
        "content": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
    }
}
```

### Envío de Webhook de Discord {#discord-webhook-push}

- **URL**: `https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN`
- **Método**: `POST`
- **Cabecas**:

```json
{
    "Content-Type": "application/json"
}
```

- **Cuerpo**:

```json
{
    "content": "**New Email**\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

## Formato de datos Webhook {#webhook-data-format}

Inserte los enlaces de archivo directamente en el texto final:

- `${attachmentLinks}`: URLs simples para todas las archivos adjuntos, una por línea, sin filtrado por tipo de archivo.
- `${attachmentMarkdownLinks}`: Enlaces de marcado `[filename](URL)` para todos los accesorios, uno por línea, sin filtrado tipo archivo.

Por ejemplo, `{"content":"Attachments:\n${attachmentMarkdownLinks}"}`. Las listas expandidas están vacías sin anexos o una URL de backend. La representación del enlace depende de la plataforma receptora. Los botones de prueba de Webhook también soportan estas variables, utilizando los archivos adjuntos del correo de prueba seleccionado.

`${attachments}` proporciona un array JSON con todas las archivos adjuntos, cada uno con `filename`, `mimeType` y `url`. Inserte este marcador directamente como un valor JSON, **sin comillas**:

```json
{"attachments": ${attachments}}
```

`{"attachments":[{"filename":"a.png","mimeType":"image/png","url":"https://temp-email-api.example.com/open_api/a/123/0/..."}]}`. Los correos electrónicos sin archivos adjuntos producen `[]`. Las URLs de archivos adjuntos utilizan BACKEND_URL y pueden usarse directamente. Los índices de archivos adjuntos se incluyen en la firma, por lo que modificar un índice no permite acceder a otro archivo adjunto. Los enlaces son credenciales de acceso temporales: utilice HTTPS y evite compartirlos públicamente.

Para obtener la URL, necesita configurar `FRONTEND_URL` del worker en la dirección del frontend, o puede construir la URL usted mismo usando `id` = `FRONTEND_URL + "?mail_id=" + id`.

```json
{
    "id": "${id}",
    "url": "${url}",
    "from": "${from}",
    "to": "${to}",
    "subject": "${subject}",
    "raw": "${raw}",
    "parsedText": "${parsedText}",
    "parsedHtml": "${parsedHtml}",
    "attachments": ${attachments},
    "aiExtractType": "${aiExtractType}",
    "aiExtractResult": "${aiExtractResult}",
    "aiExtractResultText": "${aiExtractResultText}"
}
```

Cuando se habilita la extracción de correos electrónicos con IA, los plantillas de webhook pueden utilizar los marcadores de posición `aiExtractType`, `aiExtractResult` y `aiExtractResultText`. Son cadenas vacías cuando no hay resultado de extracción disponible.

Haga clic en **Test** para elegir un correo electrónico aleatorio (por defecto) o especificar un ID de correo. Los correos electrónicos especificados que faltan devuelven un error sin recurrir a un correo electrónico aleatorio. Los pruebas de buzón solo pueden utilizar los correos electrónicos de ese buzón; los administradores pueden seleccionar cualquier correo. Los endpoints existentes `/api/webhook/test` y `/admin/mail_webhook/test` aceptan un número entero positivo `mail_id` opcional en el cuerpo de la solicitud. Omitirlo preserva la selección aleatoria. La interfaz de usuario envía este campo únicamente para pruebas, sin guardarlo en la configuración del Webhook.

Cada `url` accede directamente al punto de enlace del backend de anexos. Está firmado con `JWT_SECRET` y expira después de 24 horas. Las firmas utilizan 52 caracteres en minúsculas Base32, con verificación de firma sin distinción de mayúsculas y sin truncamiento HMAC-SHA256. Los archivos que no sean imágenes en PNG, JPEG, GIF o WebP se sirven para descarga. El punto de acceso no puede recuperar los archivos adjuntos después de que el correo electrónico sea eliminado o cuando la configuración los elimine antes del almacenamiento.

Establezca `BACKEND_URL = "https://temp-email-api.example.com"` en el Worker como su URL base pública (se admite un guion final). No se requiere un proxy frontend. Las URLs de archivos adjuntos están vacías cuando no se establecen; los enlaces de la página de correo continúan utilizando `FRONTEND_URL`.

Cuando `ENABLE_WEBHOOK` está deshabilitado, las descargas de archivos adjuntos devuelven 403 incluso si la firma no ha expirado. Las solicitudes no llegan a los pasos de búsqueda o análisis en la base de datos de correos electrónicos. Las descargas de archivos adjuntos no requieren KV; la guardación y lectura de la configuración de Webhook aún requiere KV.
