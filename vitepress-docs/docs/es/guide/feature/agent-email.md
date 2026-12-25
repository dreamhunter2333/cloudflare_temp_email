# Uso del buzón con agentes de IA {#ai-agent-mailbox-usage}

Para agentes de IA como OpenClaw / Codex / Cursor: consumir un buzón temporal directamente utilizando un `Address JWT + API base URL` suministrado por el usuario — lista la bandeja de entrada, buscar un solo correo, extraer códigos de verificación / enlaces mágicos.

## Requisitos previos {#prerequisites}

El usuario debe abrir primero la interfaz frontend (por ejemplo, `https://mail.example.com`) en un navegador y **crear o iniciar sesión en una dirección de buzón**. Este paso puede requerir pasar un CAPTCHA de Turnstile que los agentes no pueden completar automáticamente.

Después de crear o iniciar sesión, la **Dirección JWT** se muestra en la interfaz frontend y puede copiarse directamente. El usuario proporciona la dirección al agente:

1. **Dirección JWT** — copiar desde la interfaz frontend
2. **URL base de la API** — Usa la URL del Worker para despliegues separados, o el origen del frontend si este reenvía las solicitudes a la API.
3. *(opcional)* **Contraseña del sitio** — solo si la implementación habilitó `x-custom-auth`

### Persistencia de credenciales {#credential-persistence}

Para evitar ingresar las credenciales cada vez, el agente las guarda en `~/.cf-temp-mail/credentials.json`:

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

En el primer uso, el agente lee el archivo si existe; de lo contrario, pregunta al usuario y lo guarda para la próxima vez. Antes de cada solicitud, valida el JWT a través de `GET /api/settings` — si devuelve `401`, el agente informa al usuario que el JWT ha expirado, pide uno nuevo y actualiza el archivo.

Cuando `GET /api/settings` devuelva un `new_address_token` distinto de null, sustituye el JWT de dirección guardado.

## ¿Por qué la API `parsed_mail`? {#why-parsed-mail-api}

Por diseño, `/api/mails` y `/api/mail/:id` devuelven RFC822 crudo (`raw` campo), por lo que el agente debe enviar un parser MIME para obtener `subject` / `text` / `html`.

Para permitir que los agentes consuman la bandeja de correo directamente, el proyecto añade extremos de solo lectura **parseados por servidor** que reutilizan la misma lógica `postal-mime` utilizada por el frontend:

| Tarea                    | Método | Ruta                                 | Devuelve                                   |
| ----------------------- | ------ | ------------------------------------ | ----------------------------------------- |
| Información de dirección            | GET    | `/api/settings`                      | `{ address }`               |
| Créditos de envío | GET    | `/api/send_balance`                      | `{ address, send_balance }`               |
| Lista de correos analizados       | GET    | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| Obtén un correo parseado     | GET    | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit` se limita a `1..100`, `offset` es base 0.

Formato de `parsedMail`:

```json
{
  "id": 42,
  "message_id": "<...>",
  "source": "noreply@foo.com",
  "address": "abc@yourdomain.com",
  "created_at": "2026-04-21 10:00:00",
  "sender":  "Foo <noreply@foo.com>",
  "subject": "Your code is 123456",
  "text":    "Your code is 123456\n",
  "html":    "<p>Your code is <b>123456</b></p>",
  "attachments": [
    { "filename": "a.pdf", "mimeType": "application/pdf", "disposition": "attachment", "size": 12345 }
  ]
}
```

**El contenido binario del archivo adjunto no está incluido** en las respuestas `parsed_*` — solo los metadatos. Si necesita los bytes, utilice `/api/mail/:id` y analice el origen bruto usted mismo.

## Cabecas requeridas {#required-headers}

- `Authorization: Bearer <JWT>` — requerido en cada solicitud `/api/*`
- `x-custom-auth: <SITE_PASSWORD>` — solo cuando el sitio habilita la contraseña privada
- `x-lang` — Idioma opcional de los mensajes de error. Códigos admitidos: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning No confundir Address JWT con User JWT
La dirección JWT se coloca en `Authorization: Bearer`, y la JWT del usuario se coloca en `x-user-token`. Mezclarlas produce `401 InvalidAddressCredentialMsg`.
:::

## Ejemplos {#examples}

### 1. Realizar prueba de humo con JWT {#_1-smoke-test-the-jwt}

Para los ejemplos, pasa la contraseña del sitio mediante la variable de entorno `SITE_PASSWORD` si está configurada.

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com" }
```

Si devuelve `401`, el JWT está incorrecto / expirado / no coincide con `BASE` — pida al usuario uno nuevo.

### 2. Listar el buzón (parseado) {#_2-list-the-inbox-parsed}

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3. Enviar correo {#_3-send-mail}

Se requiere `send_balance > 0` (verifique a través de `/api/send_balance`). La implementación debe tener configurado un método de envío (Resend / SMTP / Cloudflare Email Routing binding).

| Tarea                    | Método | Ruta                            | Cuerpo / Retornos                              |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------- |
| Solicitar acceso a envío de solicitudes     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                  |
| Enviar correo               | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`        |
| Lista enviada (sendbox)     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                |
| Eliminar artículo enviado        | DELETE | `/api/sendbox/:id`              | `{ success: true }`                        |

`sendMailBody`:

```json
{
  "from_name": "My Name",
  "to_mail": "recipient@example.com",
  "to_name": "Recipient",
  "subject": "Hello",
  "content": "<p>Hi</p>",
  "is_html": true
}
```

`from_name` y `to_name` son opcionales (una cadena vacía está bien). `is_html: false` envía texto plano.

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## fallback: análisis local de la fuente bruta {#fallback-local-parse-of-raw-source}

Si `/api/parsed_mails` / `/api/parsed_mail/:id` devuelve `404` (despliegue anterior) o un error de parseo, se recurrira a `/api/mails` / `/api/mail/:id` (RFC822 `raw`) y se **parseará localmente con la misma estrategia que en el frontend**: primero `mail-parser-wasm`, y como fallback `postal-mime` (referencia de implementación: `frontend/src/utils/email-parser.ts`).

```bash
npm i mail-parser-wasm postal-mime
```

```js
async function parseRaw(raw) {
    try {
        const { parse_message } = await import('mail-parser-wasm');
        const m = parse_message(raw);
        if (m?.subject && (m?.body_html || m?.text)) {
            return {
                sender: m.sender || '',
                subject: m.subject || '',
                text: m.text || '',
                html: m.body_html || '',
                attachments: (m.attachments || []).map(a => ({
                    filename: a.filename || a.content_id || '',
                    mimeType: a.content_type || '',
                    size: a.content?.length ?? 0,
                })),
            };
        }
    } catch { /* fall through */ }
    const PostalMime = (await import('postal-mime')).default;
    const p = await PostalMime.parse(raw);
    const sender = p.from?.name && p.from?.address
        ? `${p.from.name} <${p.from.address}>`
        : (p.from?.address || '');
    return {
        sender,
        subject: p.subject || '',
        text: p.text || '',
        html: p.html || '',
        attachments: (p.attachments || []).map(a => ({
            filename: a.filename || a.contentId || '',
            mimeType: a.mimeType || '',
            size: a.content?.byteLength ?? 0,
        })),
    };
}

// Set MAIL_API_BASE, ADDRESS_JWT and MAIL_ID in the Node.js process environment.
// Set SITE_PASSWORD only if the site requires a password.
const { MAIL_API_BASE, ADDRESS_JWT, MAIL_ID, SITE_PASSWORD } = process.env;
if (!MAIL_API_BASE || !ADDRESS_JWT || !MAIL_ID || !/^[1-9]\d*$/.test(MAIL_ID)) {
    throw new Error("Set MAIL_API_BASE, ADDRESS_JWT and a positive MAIL_ID");
}

const base = MAIL_API_BASE.replace(/\/+$/, "");
const response = await fetch(`${base}/api/mail/${MAIL_ID}`, {
    headers: {
        Authorization: `Bearer ${ADDRESS_JWT}`,
        ...(SITE_PASSWORD ? { "x-custom-auth": SITE_PASSWORD } : {}),
    },
});
if (!response.ok) throw new Error(`Mail request failed: ${response.status}`);
const row = await response.json();
if (!row) throw new Error(`Mail ${MAIL_ID} not found`);
const parsed = await parseRaw(row.raw);
```

Obtén los bytes de los adjuntos directamente del resultado de `PostalMime.parse(raw)`. La función `parseRaw` solo devuelve metadatos.

## Disciplina de encuestas {#polling-discipline}

- Comienza en 3s, retraso exponencial limitado a 10s
- Deshacer duplicados por correo `id`
- Nunca realice la consulta más rápido de una vez por segundo
- Respete `429` — duerme y vuelve a intentar.

## `cf-temp-mail-agent-mail` Habilidad {#cf-temp-mail-agent-mail-skill}

El repositorio incluye una habilidad de agente en `skills/cf-temp-mail-agent-mail/` que envolve el flujo anterior. Funciona con Claude Code / Cursor / Codex / OpenClaw y otros agentes.

Elige cualquier método de instalación:

```bash
# Option 1: npx skills (recommended, auto-detects multiple agents)
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail
# Add -g to install globally
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail -g

# Option 2: npx degit to copy into your agent's skills folder
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
mkdir -p "$SKILL_INSTALL_DIR"
npx degit "dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail#main" "$SKILL_INSTALL_DIR/cf-temp-mail-agent-mail"

# Option 3: clone and copy
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
SKILL_SOURCE_DIR=$(mktemp -d)
git clone --depth 1 https://github.com/dreamhunter2333/cloudflare_temp_email.git "$SKILL_SOURCE_DIR"
mkdir -p "$SKILL_INSTALL_DIR"
cp -R "$SKILL_SOURCE_DIR/skills/cf-temp-mail-agent-mail" "$SKILL_INSTALL_DIR/"
```

Véase [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md) para más detalles.

## Errores comunes {#common-errors}

- `401 InvalidAddressCredentialMsg` — JWT incorrecto / caducado / enviado mediante encabezado incorrecto. Pida al usuario un JWT nuevo.
- `401 CustomAuthPasswordMsg` — el sitio requiere `x-custom-auth`; adjunta `SITE_PASSWORD`.
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit` debe estar entre 1 y 100, `offset ≥ 0`.
- `429` — limitado por tasa; espera y vuelve a intentar.
