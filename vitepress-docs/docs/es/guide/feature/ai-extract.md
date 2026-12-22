# Reconocimiento de correo con IA {#ai-email-recognition}

> [!NOTE]
> Esta función está soportada desde la versión v1.1.0
>
> Esta función está inspirada en el proyecto [Alle](https://github.com/bestruirui/Alle/blob/62e74629ded0c7966c12d4e1c54f0bcc2e54f12c/src/lib/email/extract.ts#L54).

## Novedades {#features}

La función de reconocimiento de correos electrónicos analiza automáticamente el contenido de los correos recibidos y extrae información importante. Soporta dos modos mutuamente excluyentes:

| Modo | Extracciones | Privacidad | Requiere |
| ---- | -------- | ------- | -------- |
| `local` (por defecto) | **Códigos de verificación** (auth_code) solo | Las reglas integradas se ejecutan dentro del Worker; el contenido de los correos **nunca se envía a ningún modelo de IA**. | Nada, cero costo |
| `ai` | Códigos de verificación, enlaces de autenticación, enlaces de servicio, enlaces de suscripción, otros enlaces | El contenido del correo se envía al modelo Workers AI de tu cuenta de Cloudflare | Vinculación de Workers AI |

Tipos reconocidos en el modo `ai`:

- **Código de verificación** (auth_code) - OTP, código de seguridad, código de confirmación, etc.
- **Enlace de Autenticación** (auth_link) - Enlaces para iniciar sesión, verificar, activar y restablecer contraseña
- **Enlace de servicio** (service_link) - GitHub, GitLab, notificaciones de despliegue y otros enlaces relacionados con el servicio
- **Enlace de suscripción** (subscription_link) - Desuscribirse, gestionar enlaces de suscripción
- **Otro Enlace** (other_link) - Otros enlaces valiosos

Los resultados de extracción se guardan automáticamente en el campo `metadata` del banco de datos; la interfaz frontend puede mostrar directamente los códigos de verificación o enlaces extraídos, y los marcadores de posición de Telegram y webhook reutilizan los mismos resultados.

## Variables de configuración {#configuration-variables}

| Nombre de la variable              | Tipo      | Descripción                                                                                                                      | Ejemplo                          |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `ENABLE_AI_EMAIL_EXTRACT`  | Texto/JSON | ¿Activar el reconocimiento de correos electrónicos (interruptor principal, requerido en ambos modos)?                                                        | `true`                           |
| `AI_EXTRACT_MODE`          | Texto      | Modo de reconocimiento: `local` utiliza solo reglas integradas; `ai` prefiere Workers AI. Por defecto es `local` cuando no está establecido; cualquier otro valor genera un error y omite el reconocimiento. | `local` |
| `AI_EXTRACT_MODEL`         | Texto      | Solo en modo `ai`. Nombre del modelo de IA, seleccione entre [modelos que soportan el modo JSON](https://developers.cloudflare.com/workers-ai/features/json-mode/#supported-models) | `@cf/meta/llama-3.1-8b-instruct-fast` |

> [!WARNING] Actualización desde versiones anteriores
> Las versiones anteriores utilizaban automáticamente el reconocimiento de IA cada vez que se configuraba una asociación de IA para Workers. Ahora, cuando `AI_EXTRACT_MODE` no está establecido, se usan las reglas locales por defecto. Para seguir utilizando el reconocimiento de IA, establezca explícitamente `AI_EXTRACT_MODE = "ai"`.

Los dos modos se comportan de la siguiente manera:

- El modo `local` nunca llama a la IA, incluso si se configura una asociación de IA para Workers.
- En el modo `ai`, registra un error y omite el reconocimiento de ese correo cuando falta la asociación de IA de Workers o cuando la llamada al modelo falla; no cambia a las reglas locales.
- En el modo `ai`, la lista de direcciones permitidas solo omite la llamada a Workers AI; las reglas locales siguen ejecutándose para intentar extraer códigos de verificación.

## Modo Regla Local (local) {#local-rule-mode-local}

- Solo extrae los **códigos de verificación** (`auth_code`); los enlaces no se extraen.
- Sin dependencias, sin costos, se ejecuta localmente dentro del Worker; el contenido de los correos nunca sale del Worker
- Lea tanto el **sujeto** como el cuerpo, por lo que los códigos en el tema (por ejemplo, `123456 is your verification code`) se extraen también
- Soporta formatos comunes en chino, inglés, japonés y coreano, además de ruso, español, portugués, francés, alemán, italiano, turco y hebreo, por ejemplo:
  - Primera palabra clave: `验证码：123456`, `Apple ID代码为：724818`, `認証コードは 123456 です`, `인증번호 [123456]`, `Ваш код: 123456`
  - Código primero: `123456 是您的验证码`, `116352（动态验证码）`, `G-123456 is your Google verification code`, `123456 est votre code de sécurité`
  - Palabras entre la palabra clave y el código: `Your OTP for payment of Rs 5000 is 482913`
- Soporta códigos con separadores, espacios, caracteres de ancho cero o dígitos de ancho completo (p. ej. `123-456`, `8 4 9 2 0 1`, `K9X-4B2`, `１２３４５６`); los separadores y prefijos de letras como `G-` se eliminan del resultado.
- Los códigos alfanuméricos deben contener un dígito; los códigos solo de letras (por ejemplo, `QGFDAE`) no se reconocen, por lo que palabras como `EXPIRED` nunca se toman como códigos.
- Rechaza automáticamente años y fechas `YYYYMMDD`, números de más de 8 dígitos (por ejemplo, números de teléfono), decimales y cantidades, horas, dígitos dentro de URLs y direcciones de correo electrónico, así como códigos de promoción / seguimiento / pedido / referencia / cupones.
- Sin una palabra clave explícita, un número solo se reconoce en un correo de verificación cuando está **en una línea separada** o justo después de "use / enter / 输入", por lo que los números de orden, líneas directas y códigos postales no se confunden con códigos.
- El tema (hasta sus primeros 1000 caracteres) y el cuerpo se combinan, y solo los primeros 20000 caracteres del texto combinado se analizan, manteniendo el tiempo de CPU predecible para correos grandes.

## Modo IA (ai) {#ai-mode-ai}

Recomendamos `@cf/meta/llama-3.1-8b-instruct-fast` como modelo por defecto, ya que soporta el modo JSON utilizado por esta función. Además, Cloudflare indica que las variantes `-fast` permanecerán activas. El modelo más económico `@cf/meta/llama-3.1-8b-instruct-fp8-fast` no está actualmente listado como modelo compatible con modo JSON, por lo que no se recomienda para esta función. El modelo recomendado más reciente de Cloudflare `@cf/zai-org/glm-4.7-flash` es adecuado para escenarios multilingües, pero verifique el soporte para salida JSON estructurada en su cuenta/región antes de usarlo para esta función. El modelo predeterminado anterior `@cf/meta/llama-3.1-8b-instruct` fue descontinuado por Cloudflare el 2026-05-30 y ya no se recomienda.

### Límite de longitud de contenido {#content-length-limit}

Para evitar los límites de tokens del modelo de IA, la longitud máxima del contenido del correo electrónico para el procesamiento es **4000 caracteres**. El contenido del correo que supere este límite será truncado antes del análisis por IA.

### Bind de Workers AI {#workers-ai-binding}

Configurar el enlace de Workers AI en `wrangler.toml`:

Coloca `AI_EXTRACT_MODE` en la sección `[vars]` existente y la vinculación de IA en la sección `[ai]` de nivel superior.

```toml
[vars]
AI_EXTRACT_MODE = "ai"

[ai]
binding = "AI"
```

O agregue en las configuraciones del Worker del Dashboard de Cloudflare:
- **Nombre de la variable**: `AI`
- **Tipo**: Workers AI

## Lista de direcciones permitidas (Opcional) {#address-allowlist-optional}

Para controlar los costos y el uso de recursos, puede configurar una lista de permisos de direcciones en la página **Configuración de Extracción de IA** del consola de administración. Cuando esté activado, solo las direcciones de buzones que coincidan pueden utilizar la extracción del código de verificación de Workers AI o los resúmenes y traducciones [a petición del usuario](#mail-processing) del sitio, incluso cuando el proveedor configurado sea OpenAI o Claude. Las reglas de código de verificación local no están restringidas; en el modo `ai`, las direcciones fuera de la lista de permitidos siguen aplicándose las reglas locales.

### Configuración {#configuration}

- **Lista de permisos deshabilitada**: La extracción de IA de Workers puede procesar todas las direcciones de correo electrónico
- **Lista de permisos activada**: Workers AI se llama únicamente para direcciones en la lista de permisos; las direcciones fuera de ella omiten Workers AI y recurren a la extracción del código de verificación local.

### Formato de lista permitida {#allowlist-format}

Una dirección por línea, con wildcard `*` para coincidir con cualquier carácter:

- **Coincidencia exacta**: `user@example.com` - Solo coincide con esta dirección de correo específica
- **Dominio con wildcard**: `*@example.com` - coincide con todos los correos electrónicos en el dominio example.com
- **Wildcard de usuario**: `admin*@example.com` - Coincide con correos electrónicos que comienzan con admin
- **Wildcard Anywhere**: `*test*@example.com` - Busca correos electrónicos que contengan test
- **Múltiples wildcard**: `admin*@*.com` - Busca correos electrónicos que comienzan con admin en cualquier dominio .com

### Ejemplo de configuración {#configuration-example}

```text
user@example.com
*@mydomain.com
admin*@company.com
```

Esta configuración solo llamará a Workers AI para:
- `user@example.com` (coincidencia exacta)
- Todos los correos electrónicos bajo `@mydomain.com` (por ejemplo, `test@mydomain.com`, `admin@mydomain.com`)
- Todos los correos electrónicos comienzan con `admin` bajo `@company.com` (por ejemplo, `admin@company.com`, `admin123@company.com`)

## Resúmenes y traducciones a petición {#mail-processing}

Establezca `ENABLE_MAIL_PROCESSING = true` y configure un `MAIL_PROCESSING_PROVIDER` válido para mostrar **Resumir** y **Traducir** en las acciones de correo. Los resúmenes pueden ser descartados. La traducción reemplaza el tema y el cuerpo en el lector. Se pide al modelo que preserve el diseño HTML y los enlaces, pero los resultados pueden variar. Seleccione **Ver original** para volver al estado anterior. Ambos siguen el lenguaje de la interfaz por defecto. Expanda **Mail AI Assistant** en la parte inferior de **Configuración del buzón** para elegir un idioma de traducción diferente; solo este navegador guarda la preferencia. Abrir un mensaje nunca llama al modelo. Los resultados no se guardan, el mensaje original permanece sin cambios y no es necesaria ninguna migración de base de datos.

| Proveedor | Valor | Configuración |
| --- | --- | --- |
| Workers AI | `workers-ai` | Vincula `AI` al Worker. El modelo por defecto es `@cf/meta/llama-3.1-8b-instruct-fast`. |
| OpenAI Chat Completions | `openai-chat` | Establezca `MAIL_PROCESSING_MODEL` y la clave secreta `MAIL_PROCESSING_API_KEY`. |
| Respuestas de OpenAI | `openai-responses` | Establezca `MAIL_PROCESSING_MODEL` y la clave secreta `MAIL_PROCESSING_API_KEY`. |
| Mensajes de Claude | `claude-messages` | Establezca `MAIL_PROCESSING_MODEL` y la clave secreta `MAIL_PROCESSING_API_KEY`. |

`ENABLE_MAIL_PROCESSING` controla únicamente el servicio de resumen y traducción de IA del sitio. Está desactivado por defecto y no afecta a `ENABLE_AI_EMAIL_EXTRACT`. Para un proveedor externo, puede establecer opcionalmente `MAIL_PROCESSING_BASE_URL` como un prefijo de API HTTPS, como `https://api.openai.com/v1`; el Worker añade la ruta específica del protocolo.

Opcionalmente establezca `MAIL_PROCESSING_SUMMARY_PROMPT` y `MAIL_PROCESSING_TRANSLATION_PROMPT` en el Worker para reemplazar las instrucciones de estilo predeterminadas de cada acción. El idioma de la acción y el destino sigue proveniendo de la solicitud.

Por defecto, el navegador proporciona el título y el cuerpo. Establezca `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER = true` para que el Worker lea y analice el mensaje original después de verificar la propiedad del buzón. El modelo recibe únicamente el contenido necesario para la acción, no el mensaje bruto ni los archivos adjuntos separados. HTML puede incluir enlaces y contenido inline. Ambos modos utilizan `MAIL_PROCESSING_MAX_INPUT_LENGTH` (24,000 caracteres por defecto); los límites de contexto y salida del modelo siguen aplicándose. Utilice la lista de permisos de direcciones y el limitador de velocidad del Worker en las implementaciones públicas; Las solicitudes de IA no contan en el límite diario compartido de IP existente.

El modelo del sitio utiliza la lista de direcciones permitidas de la configuración de extracción con IA. Si la lista está activa, solo pueden usar el modelo los buzones que coincidan. Si está inactiva, pueden usarlo todos. Configura el modelo del sitio y sus instrucciones en el Worker.

### Modelos configurados en el navegador {#custom-mail-models}

Configura `ENABLE_CUSTOM_MAIL_PROCESSING = true` para mostrar el modelo personalizado en **Configuración del buzón → Asistente de correo con IA**. Los buzones con acceso al modelo del sitio lo usan por defecto. Si guardas un modelo personalizado, se usará para resumir y traducir. Al eliminarlo, se volverá al modelo del sitio. La opción está desactivada por defecto y funciona incluso si el sitio carece de un modelo. Si el Worker no puede comprobar el acceso al modelo del sitio, el modelo personalizado no estará disponible hasta que pueda repetir la comprobación. La lista de direcciones permitidas y la extracción automática de códigos se mantienen.

Abre la configuración del modelo, elige OpenAI Chat Completions, OpenAI Responses o Claude Messages e introduce la URL base HTTPS de la API, el nombre del modelo y una clave de API dedicada. Incluye el prefijo de versión si el proveedor lo exige. El navegador guarda el perfil por buzón y conserva la clave solo durante la sesión de la pestaña. Usa un proveedor de confianza y evita las claves principales de larga duración.

Por defecto, **Resumir** y **Traducir** envían el asunto y el cuerpo directamente desde el navegador. El proveedor debe permitir por CORS el origen del sitio y las cabeceras de la solicitud. La traducción de HTML usa el lector habitual y pide al modelo conservar los enlaces y el diseño. El resultado depende del modelo.

El proxy del servidor requiere HTTPS, pero no necesita una opción de compatibilidad adicional. Las solicitudes dentro de la misma zona de Cloudflare siguen las rutas actuales del Worker y pueden ir directamente al servidor de origen.

Introduce un nombre de host HTTPS público. El proxy no admite direcciones IP literales ni nombres locales. El navegador comprueba la URL y la disponibilidad del proxy con `GET /api/mails/custom-model?baseUrl=...` antes de enviar el contenido y la clave a `POST /api/mails/:mail_id/custom-model`. El Worker valida la URL y la titularidad del buzón y evita seguir redirecciones, guardar, almacenar en caché o registrar el contenido y la clave. Si el proxy no está disponible, desactiva esa opción y guarda para conectarte directamente. La aplicación nunca cambia de modo automáticamente.

## Revisión del correo saliente con IA {#send-review}

El Worker detiene el phishing, la suplantación, el fraude y el spam sospechosos antes del envío, sin usar canales alternativos ni descontar saldo. Se excluyen los mensajes de administradores y los códigos del sistema.

El proveedor recibe nombres visibles, asunto y cuerpo. La revisión incluye el texto HTML oculto que queda al eliminar las imágenes. El texto dentro de las imágenes SVG se elimina con ellas. Clef marca puntuaciones ≥ 0,8. También se impide el envío si falla la revisión, la solicitud al modelo supera los 15 s, se supera el límite de solicitudes o el JSON supera los 24 000 caracteres.

Solo se revisan envíos iniciados por usuarios. Las respuestas automáticas quedan excluidas. El Worker elimina imágenes HTML y conserva los enlaces antes de comprobar la longitud. Rechaza los mensajes sin texto ni enlaces y entrega los aprobados sin cambios. Los fallos temporales devuelven HTTP 503 (SMTP 451).

[`AI_SEND_REVIEW_*`](../worker-vars) · `workers-ai` (`AI`) · `openai-chat` · `openai-responses` · `claude-messages`

Mantén el modo de extracción de correo entrante (`AI_EXTRACT_MODE`) sin cambios. Añade estas variables a la sección `[vars]` existente en `wrangler.toml`.

```toml
ENABLE_AI_SEND_REVIEW = true
AI_SEND_REVIEW_PROVIDER = "workers-ai"
AI_SEND_REVIEW_MODEL = "@cf/cloudflare/clef-flash"
```

Para Workers AI, reutiliza el enlace llamado `AI`. Si falta, añade esta sección `[ai]` independiente en el nivel superior.

```toml
[ai]
binding = "AI"
```
