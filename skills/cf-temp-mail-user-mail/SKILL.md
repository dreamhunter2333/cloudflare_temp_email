---
name: cf-temp-mail-user-mail
description: Manage all mailboxes of one cloudflare_temp_email site user with the User JWT (x-user-token). Use when the user (or an agent such as OpenClaw / Codex / Cursor) provides a site account User JWT instead of a single Address JWT and needs to list bound addresses, create and auto-bind a mailbox without Turnstile via POST /user_api/mailboxes, fetch Address JWTs, read parsed mail, send mail, or delete/clear/unbind/transfer mailboxes. No API key is required.
---

# Temp-Mail User Mailbox Usage

Use this skill when the user gives you a **site account User JWT** (from the site User Center login/register flow) and wants to manage all mailboxes bound to that account. If the user only has a single **Address JWT**, use the `cf-temp-mail-agent-mail` skill instead (`../cf-temp-mail-agent-mail/SKILL.md`).

## Prerequisites and credentials

The user must have a site user account and provide its **User JWT**. `POST /user_api/login` returns `{ "jwt": "<USER_JWT>" }`, and the frontend User Center also displays it. The User JWT is valid for 30 days and is sent only in the `x-user-token` header.

The agent reads credentials from `~/.cf-temp-mail/user.json`:

```json
{
  "base": "https://mail.example.com",
  "user_token": "<USER_JWT>",
  "site_password": ""
}
```

Environment variables override the file values when set:

- `CF_TEMP_MAIL_BASE` — API base URL, e.g. `https://mail.example.com`
- `CF_TEMP_MAIL_USER_TOKEN` — site account User JWT
- `CF_TEMP_MAIL_SITE_PASSWORD` — optional site password (only when the deployment enables `x-custom-auth`)

If neither file nor environment provides `base` / `user_token`, ask the user. Update `~/.cf-temp-mail/user.json` when the user supplies or renews a token.

## Required headers

- `x-user-token: <USER_JWT>` — required on every `/user_api/*` request except public endpoints (`/user_api/login`, `/user_api/register`, `/user_api/verify_code`, `/user_api/open_settings`, passkey authenticate, OAuth2).
- `x-custom-auth: <SITE_PASSWORD>` — only when the site requires the private site password.
- `x-user-access-token: <ACCESS_TOKEN>` — optional role token returned as `access_token` by `GET /user_api/settings` (valid for 1 hour). Send it when available, especially for `NO_LIMIT_SEND_ROLE` (unlimited send balance) and role-aware bind/address endpoints. If it expires, re-fetch it from `GET /user_api/settings`; an expired token returns `401`.
- `x-lang` — optional error-message language, e.g. `en` or `zh`.

Do **not** confuse the two JWT types:

- User JWT → `x-user-token` for `/user_api/*`.
- Address JWT → `Authorization: Bearer <ADDRESS_JWT>` for `/api/*` mailbox endpoints.

There is **no API key** for this flow; the User JWT is the only account credential. `POST /user_api/mailboxes` is authenticated with `x-user-token` and **skips Turnstile** (no `cf_token` needed). Turnstile still applies to anonymous `/api/new_address`, login/register/verify_code, address password login, and the Telegram mini app create-address endpoint — do not assume the bypass applies anywhere else.

## Smoke-test and token renewal

```bash
curl -s "$BASE/user_api/settings" \
  -H "x-user-token: $USER_TOKEN" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

`GET /user_api/settings` returns the current user payload plus `is_admin`, `user_role`, `access_token`, and `new_user_token`:

- `401` means the User JWT is missing, invalid, or expired. Ask the user to log in again for a fresh User JWT.
- If `new_user_token` is non-null (the current User JWT expires within 7 days), replace the saved `user_token` with `new_user_token` before continuing.
- If `access_token` is non-null, keep it for role-gated calls. It expires after 1 hour; refresh it from `/user_api/settings` if a request returns `401 UserAcceesTokenExpiredMsg`.

## Endpoint overview

| Task | Method | Path | Credential |
| --- | --- | --- | --- |
| Settings / token renewal | GET | `/user_api/settings` | `x-user-token` |
| List bound addresses | GET | `/user_api/bind_address?limit=&offset=&query=` | `x-user-token` |
| Create and auto-bind mailbox | POST | `/user_api/mailboxes` | `x-user-token` |
| Bind an existing address | POST | `/user_api/bind_address` | `x-user-token` + `Authorization: Bearer <Address JWT>` |
| Get Address JWT for a bound address | GET | `/user_api/bind_address_jwt/:address_id` | `x-user-token` |
| List parsed mail | GET | `/api/parsed_mails?limit=&offset=` | `Authorization: Bearer <Address JWT>` |
| Get one parsed mail | GET | `/api/parsed_mail/:id` | `Authorization: Bearer <Address JWT>` |
| Raw mail fallback | GET | `/api/mails?limit=&offset=`, `/api/mail/:id` | `Authorization: Bearer <Address JWT>` |
| Address settings / send balance | GET | `/api/settings` | `Authorization: Bearer <Address JWT>` |
| User raw mail list | GET | `/user_api/mails?address=&limit=&offset=` | `x-user-token` |
| Address send settings | GET | `/user_api/address/:address_id/settings` | `x-user-token` |
| Request send access | POST | `/user_api/address/:address_id/request_send_mail_access` | `x-user-token` |
| Send mail | POST | `/user_api/address/:address_id/send_mail` | `x-user-token` |
| Delete one mail | DELETE | `/user_api/mails/:id` | `x-user-token` |
| Clear inbox | DELETE | `/api/clear_inbox` | `Authorization: Bearer <Address JWT>` |
| Delete mailbox | DELETE | `/api/delete_address` | `Authorization: Bearer <Address JWT>` |
| Unbind address | POST | `/user_api/unbind_address` | `x-user-token` |
| Transfer address | POST | `/user_api/transfer_address` | `x-user-token` |

## List bound addresses

```bash
curl -s "$BASE/user_api/bind_address?limit=100&offset=0" \
  -H "x-user-token: $USER_TOKEN" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

Returns `{ "results": [...], "count": N }`. `results[].id` is the `address_id` used by user-level endpoints; `results[].name` is the mailbox address. Each row also includes `mail_count`, `send_count`, `expires_at`, `created_at`, `updated_at` (the address password field is hidden).

- `limit` is 1–100 (default 20), `offset` is 0-based (default 0).
- `count` is only populated when `offset=0`; later pages return `count: 0`, so keep the total from the first page.
- Optional `query` filters the user's bound addresses by keyword; max 100 characters, without `%` or `_`.

## Create and auto-bind a mailbox

```bash
curl -s -X POST "$BASE/user_api/mailboxes" \
  -H "x-user-token: $USER_TOKEN" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"name":"optional-name","domain":"example.com","enableRandomSubdomain":false,"expiresAt":null}'
```

Response:

```json
{
  "address": "abc123@example.com",
  "address_id": 123,
  "jwt": "<ADDRESS_JWT>",
  "password": "<optional address password>"
}
```

Request body fields (all optional):

- `name` — custom mailbox name; generated automatically when empty or when `DISABLE_CUSTOM_ADDRESS_NAME` is enabled. Normal name length/regex/block-list rules apply.
- `domain` — must be allowed for the user's role (`role.domains`) or the site domains; otherwise `400 InvalidDomainMsg`.
- `enableRandomSubdomain` — only when random subdomain is allowed for that domain; otherwise `400 RandomSubdomainNotAllowedMsg`.
- `expiresAt` — only when `ENABLE_ADDRESS_EXPIRY` is enabled; valid future timestamp (ISO date-time or Unix seconds). Supplying it while expiry is disabled returns `403 AddressExpiryDisabledMsg`; an invalid/past value returns `400 InvalidExpiresAtMsg`.

Behavior:

- Requires `ENABLE_USER_CREATE_EMAIL` (returns `403 NewAddressDisabledMsg` when disabled).
- Enforces the user's role/global `maxAddressCount` by counting `users_address` rows; returns `400 MaxAddressCountReachedMsg` when reached.
- Uses the role domains and role/site address prefix, and stores `source_meta = "user_api"`.
- Automatically inserts the `users_address` binding for the current user; if binding fails, the newly created address is rolled back/deleted.
- Syncs the Telegram push KV owner when the site user has `users.telegram_id` set (and KV is configured).
- Rate-limited per IP (and subject to access control); `429` means back off.
- Does not require Turnstile or an API key.

The returned `jwt` is already a valid Address JWT for `/api/*`. `password` is returned only when the address password feature generates one; save it securely if the user needs password login for that mailbox.

## Get an Address JWT for a bound mailbox

```bash
curl -s "$BASE/user_api/bind_address_jwt/$ADDRESS_ID" \
  -H "x-user-token: $USER_TOKEN" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → {"jwt":"<ADDRESS_JWT>"}
```

Only works for a mailbox bound to the current user and not expired; otherwise returns `400 AddressNotBindedMsg`. Use the returned `jwt` as `Authorization: Bearer <jwt>` for `/api/*`.

Optionally verify the Address JWT with `GET /api/settings`:

```bash
curl -s "$BASE/api/settings" \
  -H "Authorization: Bearer $ADDRESS_JWT" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "...", "send_balance": 0, "new_address_token": null, ... }
```

If `new_address_token` is non-null, replace the saved Address JWT with it.

## Read mail

With an **Address JWT** (per mailbox):

| Task | Method | Path | Returns |
| --- | --- | --- | --- |
| Address info | GET | `/api/settings` | `{ address, send_balance, new_address_token, ... }` |
| List parsed mails | GET | `/api/parsed_mails?limit=&offset=` | `{ results: [parsedMail], count }` |
| Get one parsed mail | GET | `/api/parsed_mail/:id` | `parsedMail` |
| Raw fallback list | GET | `/api/mails?limit=&offset=` | `{ results: [...], count }` with RFC822 `raw` |
| Raw fallback one mail | GET | `/api/mail/:id` | mail row with RFC822 `raw` |

`limit` is 1–100; `offset` is 0-based; `count` is only populated on `offset=0`.

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $ADDRESS_JWT" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

`parsedMail` shape:

```json
{
  "id": 42,
  "message_id": "<...>",
  "source": "noreply@foo.com",
  "address": "abc@yourdomain.com",
  "created_at": "2026-04-21 10:00:00",
  "sender": "Foo <noreply@foo.com>",
  "subject": "Your code is 123456",
  "text": "Your code is 123456\n",
  "html": "<p>Your code is <b>123456</b></p>",
  "attachments": [
    { "filename": "a.pdf", "mimeType": "application/pdf", "disposition": "attachment", "size": 12345 }
  ]
}
```

Attachments carry metadata only. If parsed endpoints return `404` or fail, fall back to `/api/mails` / `/api/mail/:id` raw RFC822 and parse locally with `mail-parser-wasm` first, then `postal-mime` (see `../cf-temp-mail-agent-mail/SKILL.md` for the drop-in parser).

You can also list raw mail across all bound addresses with the User JWT:

```bash
curl -s "$BASE/user_api/mails?limit=20&offset=0" \
  -H "x-user-token: $USER_TOKEN" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

Optional `address=<mailbox>` filters to one bound mailbox.

## Send mail

Send through the user-level endpoints using `x-user-token` (not the Address JWT):

1. Check the mailbox send settings and balance:

```bash
curl -s "$BASE/user_api/address/$ADDRESS_ID/settings" \
  -H "x-user-token: $USER_TOKEN" \
  -H "x-user-access-token: $ACCESS_TOKEN" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → {"address":"...","send_balance":0}
```

2. Request send access if needed:

```bash
curl -s -X POST "$BASE/user_api/address/$ADDRESS_ID/request_send_mail_access" \
  -H "x-user-token: $USER_TOKEN" \
  -H "x-user-access-token: $ACCESS_TOKEN" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{}'
# → {"status":"ok"}
```

Returns `400 AlreadyRequestedMsg` if access was already requested or the address already has a sender row.

3. Send the message:

```bash
curl -s -X POST "$BASE/user_api/address/$ADDRESS_ID/send_mail" \
  -H "x-user-token: $USER_TOKEN" \
  -H "x-user-access-token: $ACCESS_TOKEN" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
# → {"status":"ok"}
```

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

- Requires a positive `send_balance`, unless the user's role is in `NO_LIMIT_SEND_ROLE` and you pass a valid `x-user-access-token` (then `send_balance` shows `99999` and no balance is deducted).
- Requires a configured send method (Resend / SMTP / Cloudflare Email Routing binding); otherwise send fails with a configuration error.
- The send endpoint is rate-limited per IP; on `429` back off and retry.
- Optional send history: `GET /user_api/sendbox?address=&limit=&offset=` and `DELETE /user_api/sendbox/:mail_id` (requires `ENABLE_USER_DELETE_EMAIL`).

## Delete, clear, unbind, transfer

| Task | Method | Path | Body | Credential | Notes |
| --- | --- | --- | --- | --- | --- |
| Delete one mail | DELETE | `/user_api/mails/:id` | — | `x-user-token` | Requires `ENABLE_USER_DELETE_EMAIL` (403 when disabled); only mails of the user's bound addresses |
| Clear inbox | DELETE | `/api/clear_inbox` | — | Address JWT | Requires `ENABLE_USER_DELETE_EMAIL` (403 when disabled); deletes all mail for that address |
| Delete mailbox | DELETE | `/api/delete_address` | — | Address JWT | Requires `ENABLE_USER_DELETE_EMAIL`; irreversibly deletes the address, its mail, sendbox, sender row, auto-reply, user bindings, and Telegram binding |
| Unbind address | POST | `/user_api/unbind_address` | `{"address_id": 1}` | `x-user-token` | Removes only the user's association; mailbox/messages remain and issued Address JWTs stay valid; clears Telegram push owner |
| Transfer address | POST | `/user_api/transfer_address` | `{"address_id": 1, "target_user_email": "other@example.com"}` | `x-user-token` | Target site user must exist and have address quota; mailbox is recreated for the target with the same name/expires_at and a new `address_id`; old Address JWT stops working; target gets a fresh one via `bind_address_jwt` |

Example unbind:

```bash
curl -s -X POST "$BASE/user_api/unbind_address" \
  -H "x-user-token: $USER_TOKEN" \
  -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"address_id": 1}'
# → {"success":true}
```

To bind an existing mailbox to the account (instead of creating one), use `POST /user_api/bind_address` with both `x-user-token` and `Authorization: Bearer <Address JWT>` (no body). Rebinding the same mailbox succeeds; binding another user's mailbox or exceeding the address limit returns `400`.

## Polling discipline

- Start at 3s, exponential backoff capped at 10s.
- Dedupe by mail `id` per mailbox; poll each mailbox with its own Address JWT, or list raw mail with `/user_api/mails`.
- Never poll faster than once per second.
- Respect `429` — sleep and retry with backoff.
- Refresh the User JWT when `/user_api/settings` returns `new_user_token`; refresh the Address JWT when `/api/settings` returns `new_address_token`.

## Common errors

- `401 UserTokenExpiredMsg` — missing, invalid, or expired `x-user-token`. Ask the user for a fresh User JWT, or renew via `new_user_token` from `/user_api/settings` before it expires.
- `401 UserAcceesTokenExpiredMsg` — `x-user-access-token` expired. Re-fetch `access_token` from `/user_api/settings` (or omit it).
- `401 CustomAuthPasswordMsg` — site requires `x-custom-auth`; attach `SITE_PASSWORD`.
- `401 InvalidAddressCredentialMsg` — Address JWT wrong/expired/mismatched with `BASE`, or sent in the wrong header.
- `403 User system is disabled` — `DISABLE_USER_SYSTEM` is enabled; `/user_api/*` is unavailable.
- `403 NewAddressDisabledMsg` — `ENABLE_USER_CREATE_EMAIL` is disabled for `POST /user_api/mailboxes`.
- `403 UserDeleteEmailDisabledMsg` — `ENABLE_USER_DELETE_EMAIL` is disabled (returned by `/user_api/mails/:id`, `/api/clear_inbox`, and sendbox delete; `/api/delete_address` also requires this flag).
- `403 AddressExpiryDisabledMsg` — `expiresAt` supplied while `ENABLE_ADDRESS_EXPIRY` is disabled.
- `400 MaxAddressCountReachedMsg` — user reached the role/global `maxAddressCount`.
- `400 AddressNotBindedMsg` — `address_id` is not bound to the current user or the address is expired.
- `400 AlreadyRequestedMsg` — send access already requested.
- `400 InvalidDomainMsg` / `RandomSubdomainNotAllowedMsg` / `InvalidExpiresAtMsg` / `NameTooShortMsg` / `NameTooLongMsg` — mailbox creation validation failed.
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` / `InvalidInputMsg` — pagination or filter query invalid.
- `400 NoBalanceMsg` — send balance is zero and the user has no `NO_LIMIT_SEND_ROLE` access token.
- `429` — IP rate limit (`/user_api/mailboxes`, `/user_api/address/:address_id/send_mail`, `/api/new_address`, `/api/send_mail`, etc.) or access-control daily limit; back off and retry.
