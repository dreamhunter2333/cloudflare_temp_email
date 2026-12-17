# AI Agent Mailbox Usage

For AI agents such as OpenClaw / Codex / Cursor: consume a temp mailbox directly using a user-supplied `Address JWT + API base URL` — list the inbox, fetch a single mail, extract verification codes / magic links.

## Prerequisites

The user must first open the frontend (e.g. `https://mail.example.com`) in a browser and **create or log into a mailbox address**. This step may require passing a Turnstile CAPTCHA that agents cannot complete automatically.

After creating or logging in, the **Address JWT** is displayed in the frontend UI and can be copied directly. The user provides the agent with:

1. **Address JWT** — copy from the frontend UI
2. **API base URL** — Use the Worker URL for separate deployments, or the frontend origin when it proxies API requests.
3. *(optional)* **Site password** — only if the deployment enabled `x-custom-auth`

### Credential persistence

To avoid entering credentials every time, the agent saves them to `~/.cf-temp-mail/credentials.json`:

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

On first use, the agent reads the saved credentials or asks the user for them. Use `GET /api/settings` to check the Address JWT before making requests.

When `GET /api/settings` returns a non-null `new_address_token`, replace the saved Address JWT.

## Why `parsed_mail` API

By design, `/api/mails` and `/api/mail/:id` return raw RFC822 (`raw` field), so the agent must ship a MIME parser to obtain `subject` / `text` / `html`.

To let agents consume the mailbox directly, the project adds **server-parsed** read-only endpoints that reuse the same `postal-mime` logic used by the frontend:

| Task                    | Method | Path                                 | Returns                                   |
| ----------------------- | ------ | ------------------------------------ | ----------------------------------------- |
| Address info            | GET    | `/api/settings`                      | `{ address, send_balance }`               |
| List parsed mails       | GET    | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| Get one parsed mail     | GET    | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit` must be from 1 to 100; values outside that range return `400`. `offset` is zero-based, and `count` is the total only when `offset=0`; later pages return `0`.

`parsedMail` shape:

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

**Attachment binary content is not included** in `parsed_*` responses — only metadata. If you need the bytes, fall back to `/api/mail/:id` and parse the raw source yourself.

## Required headers

- `Authorization: Bearer <JWT>` — required on every `/api/*` request
- `x-custom-auth: <SITE_PASSWORD>` — only when the site enables the private password
- `x-lang` — Optional error-message language. Supported locale codes: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning Do not confuse Address JWT with User JWT
Address JWT goes in `Authorization: Bearer`, User JWT goes in `x-user-token`. Mixing them returns `401 InvalidAddressCredentialMsg`.
:::

## Examples

### 1. Smoke-test the JWT

Pass an optional site password to the examples via the `SITE_PASSWORD` environment variable.

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com", "send_balance": 0 }
```

If this returns `401` with a JSON site-password error, check `x-custom-auth`. Otherwise check the Address JWT and `BASE`, and ask for a new JWT if it is expired.

### 2. List the inbox (parsed)

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3. Send mail

Requires `send_balance > 0` (check via `/api/settings`). The deployment must have a send method configured (Resend / SMTP / Cloudflare Email Routing binding).

| Task                    | Method | Path                            | Body / Returns                              |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------- |
| Request send access     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                  |
| Send mail               | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`        |
| List sent (sendbox)     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                |
| Delete sent item        | DELETE | `/api/sendbox/:id`              | `{ success: true }`                        |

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

`from_name` and `to_name` are optional (empty string is fine). `is_html: false` sends plain text.

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## Fallback: local parse of raw source

If `/api/parsed_mails` / `/api/parsed_mail/:id` returns `404` (older deployment) or a parse error, fall back to `/api/mails` / `/api/mail/:id` (RFC822 `raw`) and **parse locally with the same strategy as the frontend**: `mail-parser-wasm` first, `postal-mime` as fallback (implementation reference: `frontend/src/utils/email-parser.js`).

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

For attachment bytes, read the original `PostalMime.parse(raw)` result. The `parseRaw` helper above returns metadata only.

## Polling discipline

- Start at 3s, exponential backoff capped at 10s
- Dedupe by mail `id`
- Never poll faster than once per second
- Respect `429` — sleep and retry

## `cf-temp-mail-agent-mail` Skill

The repo ships an agent skill at `skills/cf-temp-mail-agent-mail/` that wraps the flow above. Works with Claude Code / Cursor / Codex / OpenClaw and other agents.

Pick any install method:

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

See [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md) for details.

## User-level skill and endpoint

If the user provides a site account **User JWT** instead of a single Address JWT, the agent can manage every mailbox bound to that account. Use `x-user-token` for `/user_api/*` (never `Authorization: Bearer`), plus optional `x-custom-auth`, and optional `x-user-access-token` from `GET /user_api/settings` (1-hour role token, needed for `NO_LIMIT_SEND_ROLE` unlimited sending). There is no API key for this flow.

| Task | Method | Path |
| --- | --- | --- |
| List bound addresses | GET | `/user_api/bind_address` |
| Create and auto-bind a mailbox | POST | `/user_api/mailboxes` |
| Get an Address JWT | GET | `/user_api/bind_address_jwt/:address_id` |
| Send mail | POST | `/user_api/address/:address_id/send_mail` |
| Unbind / transfer | POST | `/user_api/unbind_address`, `/user_api/transfer_address` |

`POST /user_api/mailboxes` accepts optional `{name, domain, enableRandomSubdomain, expiresAt}`, returns `{address, address_id, jwt, password?}`, auto-binds the mailbox to the user, requires `ENABLE_USER_CREATE_EMAIL`, enforces role/global address limits, and skips Turnstile because it is authenticated with `x-user-token`. For sending, check `GET /user_api/address/:address_id/settings`, request access with `POST /user_api/address/:address_id/request_send_mail_access`, then `POST /user_api/address/:address_id/send_mail`. `GET /user_api/settings` returns `new_user_token` when the User JWT expires within 7 days; replace the saved token with it.

The repo ships `skills/cf-temp-mail-user-mail/` (credentials in `~/.cf-temp-mail/user.json`, or `CF_TEMP_MAIL_BASE` / `CF_TEMP_MAIL_USER_TOKEN` / `CF_TEMP_MAIL_SITE_PASSWORD`):

```bash
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-user-mail
```

See [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-user-mail/SKILL.md) for details.

## Common errors

- `401 InvalidAddressCredentialMsg` — JWT wrong / expired / sent via the wrong header. Ask the user for a fresh JWT.
- `401 CustomAuthPasswordMsg` — site requires `x-custom-auth`; attach `SITE_PASSWORD`.
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit` must be 1..100, `offset ≥ 0`.
- `429` — rate limited; back off and retry.
