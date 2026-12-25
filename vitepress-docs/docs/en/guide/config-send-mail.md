
# Configure Email Sending

Receiving mail does not require a sending channel. To send mail from this project, configure at least one of the following methods. The methods can coexist; the system selects a channel for each request using the priority in the next section.

| Method | Best for | Required configuration | Characteristics |
|--------|----------|------------------------|-----------------|
| Cloudflare `send_email` binding | Deployments already using Cloudflare Email Service that want fewer third-party dependencies | `SEND_MAIL` binding and a sender domain onboarded to Email Service; a non-empty `SEND_MAIL_DOMAINS` restricts the sender domains for the fallback channel only | Direct Worker integration; arbitrary-recipient sending requires Workers Paid |
| Resend API | Quickly adopting a managed sending service | `RESEND_TOKEN` or a domain-specific `RESEND_TOKEN_<DOMAIN>`, plus a sending domain verified in Resend | Simple setup; quotas and restrictions depend on the Resend plan |
| SMTP | Existing SMTP services or self-managed sending infrastructure | `SMTP_CONFIG` | Most customizable; you maintain the service, credentials, and connectivity |

::: tip Recommended
Use Cloudflare `send_email` binding as the default send channel. On Workers Paid, bind `SEND_MAIL` and onboard the sender domain to Email Service, then allowed sender domains can send to any external address directly. With Email Routing only, you can send free of charge only to verified destination addresses in the account.

Workers Paid includes 3,000 messages/month, then $0.35 per 1,000 messages.
:::

## Send Channel Priority

Each `/api/send_mail` request matches channels in order; **the first hit sends**:

| Order | Condition | Channel | Deducts balance |
|-------|-----------|---------|----------------|
| 1 | `SEND_MAIL` bound **AND** recipient in `verifiedAddressList` | Cloudflare binding (compat mode) | No if delivered directly |
| 2 | `RESEND_TOKEN` or `RESEND_TOKEN_<DOMAIN>` set | Resend API | Yes |
| 3 | `SMTP_CONFIG` has entry for current domain | worker-mailer SMTP | Yes |
| 4 | `SEND_MAIL` bound and sender domain allowed by `SEND_MAIL_DOMAINS`, or the list is unset/empty (none of the above) | **Cloudflare binding (recommended primary)** | Yes |
| — | None of the above | Throws | — |

> [!NOTE]
> Set the Worker secret `SEND_MAIL_FALLBACK_PROVIDERS` to an ordered JSON array, for example `[{"provider":"resend","resendToken":"re_..."},{"provider":"smtp","smtpConfig":{"example.com":{"host":"smtp.example.com","port":465,"secure":true,"authType":["plain","login"],"credentials":{"username":"...","password":"..."}}}}]`. Each entry uses its own Resend token or the domain map format of `SMTP_CONFIG`. After any send error, the next entry is tried until one succeeds. A timeout after acceptance can cause duplicate delivery. Successful backups use the normal balance rules.
>
> Add `"domains":["example.com"]` to a Resend fallback to match the exact sender domain, ignoring case and surrounding spaces. Omit `domains` to allow all domains. An empty array `[]` skips this entry.
>
> In Admin → User Settings, keep the primary verification sender and add backup addresses under **Fallback email senders** in the order they should be tried. Use a sending domain for each address. Every attempt uses the same verification code. Anyone with access to the sending mailbox’s Sent folder can read the code. System verification emails count toward site-wide send limits without using the sender’s address balance.

## Using the Cloudflare `send_email` Binding (Recommended)

Only available when deploying via CLI. Add to `wrangler.toml`:

```toml
# Send emails via the Cloudflare send_email binding
send_email = [
   { name = "SEND_MAIL" },
]
```

> [!warning] Important
> The binding name must be `SEND_MAIL` — different from Cloudflare's official `SEND_EMAIL` example.

After the following steps, you can send to any external address directly:

1. Onboard the sender domain in Email Service in the Cloudflare Dashboard (arbitrary-recipient sending requires Workers Paid)
2. Add the `send_email` binding shown above to `wrangler.toml`
3. Deploy the Worker

No additional env var is required by default. To restrict the fallback channel, set `SEND_MAIL_DOMAINS` to a valid JSON array such as `["example.com"]`. A non-empty array allows only the listed sender domains; leaving it unset or empty allows all domains. An invalid JSON value is parsed as an empty list and therefore also allows all domains, so do not use a bare value such as `example.com`.

## Send Emails Using Resend

Register at `https://resend.com/domains` and add DNS records according to the instructions.

> [!WARNING] DNS record proxy status on Cloudflare
> Resend domain verification CNAME records **must be set to DNS-only** (gray cloud) in
> the Cloudflare DNS dashboard. Proxied (orange cloud) records will prevent Resend from
> completing verification, and a single failed attempt can take several hours before
> Retry becomes available. See [#515](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515).

If your DNS provider automatically appends the zone to record names, enter the name relative to the zone. For example, use `a` in the `b.example.com` zone for a record named `a.b.example.com`. After adding an MX record, verify the published name:

```bash
nslookup -qt="mx" a.b.example.com 1.1.1.1
```

Create an `api key` on the `API KEYS` page.

Then execute the following command to add `RESEND_TOKEN` to secrets:

> [!NOTE]
> If you find this troublesome, you can also put it directly in plain text under `[vars]` in `wrangler.toml`, but this is not recommended

If you deployed through the UI, you can add it under `Variables and Secrets` in the Cloudflare UI interface.

```bash
# Switch to worker directory
cd worker
wrangler secret put RESEND_TOKEN
```

If you have multiple domains with different `api keys`, you can add multiple secrets in `wrangler.toml`, named `RESEND_TOKEN_` + `<UPPERCASE DOMAIN WITH . REPLACED BY _>`, for example:

```bash
wrangler secret put RESEND_TOKEN_XXX_COM
wrangler secret put RESEND_TOKEN_DREAMHUNTER2333_XYZ
```

## Send Emails Using SMTP

The format of `SMTP_CONFIG` is as follows. **The key must be your own sending domain**, and the value is the SMTP configuration.

For SMTP configuration format details, refer to [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

> [!warning] Important
> The JSON key (e.g. `your-domain.com` in the example below) must be replaced with **your own domain** — the domain configured in your `DOMAINS` variable.
> This is one of the most common configuration mistakes. Do not copy the example domain directly.

```json
{
    "your-domain.com": {
        "host": "smtp.example.com",
        "port": 465,
        "secure": true,
        "authType": [
            "plain",
            "login"
        ],
        "credentials": {
            "username": "your-smtp-username",
            "password": "your-smtp-password"
        }
    }
}
```

**Field Reference:**

| Field | Description |
|-------|-------------|
| key (e.g. `your-domain.com`) | Your sending domain, must match a domain configured in `DOMAINS` |
| `host` | SMTP server address, e.g. `smtp.mailgun.org`, `smtp.gmail.com`, or your self-hosted SMTP server |
| `port` | SMTP port, typically `465` (SSL) or `587` (STARTTLS) |
| `secure` | Whether to use SSL/TLS. Set to `true` for port 465, `false` for port 587 |
| `authType` | Authentication method, typically `["plain", "login"]` |
| `credentials.username` | SMTP server login username |
| `credentials.password` | SMTP server login password |

If you have **multiple domains** using different SMTP services, add multiple keys in the same JSON:

```json
{
    "domain-a.com": {
        "host": "smtp.mailgun.org",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@domain-a.com", "password": "xxx" }
    },
    "domain-b.com": {
        "host": "smtp.gmail.com",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@gmail.com", "password": "app-password" }
    }
}
```

Then execute the following command to add `SMTP_CONFIG` to secrets:

> [!NOTE]
> If you find this troublesome, you can also put it directly in plain text under `[vars]` in `wrangler.toml`, but this is not recommended

If you deployed through the UI, you can add it under `Variables and Secrets` in the Cloudflare UI interface.

```bash
# Switch to worker directory
cd worker
wrangler secret put SMTP_CONFIG
```

## User Accounts, Mailboxes, Email Addresses, and Send Permission

These concepts are related, but they identify different objects:

| Concept | Description |
|---------|-------------|
| User account | Signs in to the user center and can link and manage multiple mailboxes. The account email is not automatically a sending or receiving address |
| Mailbox | The user-facing object that contains an inbox, sent mail, sending capability, and mailbox settings |
| Email address | The concrete value that identifies a mailbox, such as `name@example.com`. The current mailbox is authenticated by its Address JWT |
| Send permission and balance | Permission and balance records in `address_sender` are managed independently **per email address**; user roles configured by `NO_LIMIT_SEND_ROLE` can bypass address balance checks |

Multiple email addresses bound to the same user account therefore do not share send permission or balance. To request permission for an address:

1. Switch to the mailbox that needs to send mail
2. Open the **Send Mail** page
3. Click **Request Access**

The request affects only the address selected at that time. After switching to another address, check that address's own balance and request permission separately if needed. An email address can also hold send permission without being bound to a user account.

## Send Balance Mechanism

An email address needs its own send balance to send emails. The balance mechanism works as follows:

D1 `v0.0.14` · `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE = true` · `DEFAULT_SEND_BALANCE = 5`

With these settings, a linked mailbox gets 5 credits once if it has no send-access record. Pending requests also block the grant. Automatic grants are marked Reviewed and manual requests start as Pending. Deleting a mailbox keeps any existing record as Revoked, disables sending and clears the balance. A recreated mailbox can request manual review again with a zero balance. Only an administrator deleting the record resets eligibility for default credits.

1. **Auto-initialize Default Quota**: When `DEFAULT_SEND_BALANCE > 0`, the system automatically initializes the default quota when the user opens the send page or calls the send-mail API for the first time
2. **Manual Request**: If `DEFAULT_SEND_BALANCE = 0`, switch to the target email address in the frontend and click **Request Access** to create a pending send-access record for the current address
3. **Unlimited Sending**: The following methods can bypass balance checks:
   - Add the address to the "No Limit Send Address List" in the admin console
   - Configure the `NO_LIMIT_SEND_ROLE` environment variable to specify roles that can send without limits

> [!NOTE]
> A code adds send credits to the target mailbox. An eligible mailbox without a sender record receives default credits first. If deletion revoked an existing record, redeeming a code after recreation activates only the redeemed credits. A mailbox disabled by an administrator still needs an administrator to enable it.
>
> Delivery through the compatibility channel counts toward send limits and does not deduct balance. For senders subject to balance checks, successful delivery through layers 2–4 or a backup provider deducts balance.
>
> Send limits apply to **all** send channels, including admin send endpoints.
>
> Daily and monthly windows are calculated in **UTC**.
>
> The current limit implementation is a **soft guard**. It is suitable for routine quota control, but it should not be treated as a strict hard-stop cost gate under database errors or high concurrency.

## Send Emails to Authenticated Forwarding Addresses on Cloudflare

Typical use case: non-onboarded domains or Workers free-tier users.

In this compatibility mode, mail is sent via `SEND_MAIL` binding only when the recipient is in the admin `Verified Address List`.
