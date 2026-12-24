---
name: cf-temp-mail-agent-mail
description: Read and send mails from a cloudflare_temp_email mailbox using a locally configured Address JWT and API base URL. Use when the user (or an agent such as OpenClaw / Codex / Cursor) needs to list the inbox, fetch a specific message, or send an email via the server-parsed /api/parsed_mails, /api/parsed_mail/:id, and /api/send_mail endpoints. Falls back to local parsing of /api/mail/:id raw source with mail-parser-wasm + postal-mime if the parsed endpoints are unavailable. Does NOT handle mailbox creation.
---

# Temp-Mail Agent Usage

## Local credential setup

The user creates or opens the mailbox in the frontend and completes Turnstile if required. **Never ask for the Address JWT or site password in chat.** Keep both out of command arguments, logs and version control.

Run locally to create or restrict the credentials file without overwriting it:

```bash
(
  set -e
  umask 077
  mkdir -p ~/.cf-temp-mail
  chmod 700 ~/.cf-temp-mail
  touch ~/.cf-temp-mail/credentials.json
  chmod 600 ~/.cf-temp-mail/credentials.json
)
```

Open `~/.cf-temp-mail/credentials.json` in a local editor. Set `base` to the trusted HTTPS API URL and copy the **Address JWT** from the mailbox UI into `jwt`. Set `site_password` only if the site requires `x-custom-auth`.

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

If credentials are missing or expired, stop and ask the user to update `~/.cf-temp-mail/credentials.json` locally. Read it inside the request process without printing its contents.

## Required headers

- `Authorization: Bearer <JWT>` — on every `/api/*` request.
- `x-custom-auth: <SITE_PASSWORD>` — only when the site requires it.
- `x-lang: en` or `zh` — optional, error-message language.

Do not send the Address JWT as `x-user-token` — that is a different JWT type and will yield `401 InvalidAddressCredentialMsg`.

## Primary path: parsed endpoints

| Task                | Method | Path                               | Returns                                   |
| ------------------- | ------ | ---------------------------------- | ----------------------------------------- |
| Address info        | GET    | `/api/settings`                    | `{ address }`                             |
| Send credits        | GET    | `/api/send_balance`                | `{ address, send_balance }`               |
| List parsed mails   | GET    | `/api/parsed_mails?limit=&offset=` | `{ results: [parsedMail], count }`        |
| Get one parsed mail | GET    | `/api/parsed_mail/:id`             | `parsedMail`                              |

`limit` 1–100, `offset` 0-based. On `429`, back off.

`parsedMail` shape:

```json
{
  "id": 42,
  "message_id": "<...>",
  "source": "noreply@foo.com",
  "to": "abc@yourdomain.com",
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

Attachments carry metadata only; no binary content.

### 1. Smoke-test the JWT

Check `/api/settings` before each operation and stop on failure. Run the check and the operation in the same Bash session using one credential snapshot. If you switch mailboxes, reload and verify the intended address before continuing.

For persistent clients, save a non-empty `new_address_token` from a successful check as `jwt` without printing it. Only replace the original session's token: if the saved credentials changed, stop and recheck instead of overwriting them. Preserve the other fields and mode `600`.

This read-only check uses curl 7.76+ and `jq`. It filters out the renewal token and does not update the file.

```bash
set -o pipefail
set +x
mail_credentials=$(<~/.cf-temp-mail/credentials.json)

mail_api() {
  local base fail=--fail
  [[ $1 == /api/settings || $1 == /api/send_mail ]] && fail=--fail-with-body
  base=$(jq -er 'select(.jwt and .jwt != "" and .jwt != "<ADDRESS_JWT>") | .base' <<<"$mail_credentials") || return 1
  jq -r '"Authorization: Bearer \(.jwt)",
         (.site_password // "" | select(length > 0) | "x-custom-auth: \(.)")' <<<"$mail_credentials" |
    curl -q -sS "$fail" --proto '=https' -H @- "$base$1" "${@:2}"
}

check_mailbox() {
  mail_api /api/settings -H 'x-lang: en' | jq -Rse '
    (try fromjson catch {}) as $data |
    if . == "Invalid address credential" then error("Check the address JWT")
    elif $data.code == "AUTH_SITE_PASSWORD_INVALID" then error("Check the site password")
    elif ($data.address | type == "string" and length > 0) then $data | {address}
    else error("Invalid settings response") end'
}

check_mailbox
# → { "address": "abc123@example.com" }
```

On `401`, check the API URL and have the user correct the relevant credential locally. In the same Bash session, rerun `mail_credentials=$(<~/.cf-temp-mail/credentials.json)` to load the updated credentials before retrying the operation.

### 2. List the inbox

```bash
check_mailbox >/dev/null && mail_api '/api/parsed_mails?limit=20&offset=0'
```

### 3. Get one mail

```bash
check_mailbox >/dev/null && mail_api /api/parsed_mail/42
```

## Send mail

Requires `send_balance > 0` (check via `/api/send_balance`). The deployment must have a send method configured (Resend / SMTP / Cloudflare Email Routing binding).

| Task                    | Method | Path                            | Body / Returns                                    |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------------- |
| Request send access     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                         |
| Send mail               | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`               |
| List sent (sendbox)     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                       |
| Delete sent item        | DELETE | `/api/sendbox/:id`              | `{ success: true }`                               |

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

`from_name` and `to_name` are optional (can be empty string). `is_html: false` sends plain text.

### Send example

```bash
check_mailbox >/dev/null && mail_api /api/send_mail -H 'x-lang: en' \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}' |
  jq -Rse '
    if . == "Failed to send mail No balance" then error("No send balance")
    elif . == "Failed to send mail Address is blocked" then error("Recipient is blocked")
    else fromjson? | select(.status == "ok") | {status} end'
```

## Fallback: local parse of raw source

If `/api/parsed_mails` / `/api/parsed_mail/:id` returns `404` (older deployment) or a parse error, fall back to `/api/mails` / `/api/mail/:id` (RFC822 `raw`) and parse locally. Mirror the frontend strategy in `frontend/src/utils/email-parser.js`: try **`mail-parser-wasm`** first, fall back to **`postal-mime`**.

Tested locally with Node.js 26.15.0 and these exact versions:

```bash
npm install --save-exact mail-parser-wasm@0.2.4 postal-mime@4.2.1
```

```js
// parseRaw.mjs — usage: check_mailbox >/dev/null && mail_api /api/mail/42 | node parseRaw.mjs
import { json } from 'node:stream/consumers';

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

const row = await json(process.stdin);
if (typeof row?.raw !== 'string') throw new Error('Mail not found or raw source unavailable');
const parsed = await parseRaw(row.raw);
console.log(JSON.stringify(parsed));
```

For attachment bytes, use `postal-mime` directly — `p.attachments[i].content` is an `ArrayBuffer` by default.

## Polling discipline

- Start at `poll=3s`, exponential backoff capped at 10s.
- Dedupe by mail `id`.
- Never poll faster than once per second.
- Respect `429` — sleep and retry.

## Common errors

- `401` (Check the address JWT) — verify the header and API URL; have the user replace `jwt` locally if needed.
- `401` (Check the site password) — have the user set or update `site_password` locally.
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit` must be 1..100, `offset ≥ 0`.
- `404` on `/api/parsed_mail*` — deployment predates the parsed endpoints; use the fallback.
- `429` — rate limited; back off.
