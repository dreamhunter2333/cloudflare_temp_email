# AI Email Recognition

> [!NOTE]
> This feature is supported from version v1.1.0
>
> This feature is inspired by the [Alle project](https://github.com/bestruirui/Alle/blob/62e74629ded0c7966c12d4e1c54f0bcc2e54f12c/src/lib/email/extract.ts#L54)

## Features

The email recognition feature automatically analyzes incoming email content and extracts important information. It supports two mutually exclusive modes:

| Mode | Extracts | Privacy | Requires |
| ---- | -------- | ------- | -------- |
| `local` (default) | **Verification codes** (auth_code) only | Built-in rules run inside the Worker; mail content is **never sent to any AI model** | Nothing, zero cost |
| `ai` | Verification codes, auth links, service links, subscription links, other links | Mail content is sent to the Workers AI model in your Cloudflare account | Workers AI binding |

Types recognized in `ai` mode:

- **Verification Code** (auth_code) - OTP, security code, confirmation code, etc.
- **Authentication Link** (auth_link) - Login, verify, activate, password reset links
- **Service Link** (service_link) - GitHub, GitLab, deployment notifications and other service-related links
- **Subscription Link** (subscription_link) - Unsubscribe, manage subscription links
- **Other Link** (other_link) - Other valuable links

Extraction results are automatically saved to the `metadata` field in the database, the frontend can directly display extracted verification codes or links, and Telegram pushes and webhook placeholders reuse the same result.

## Configuration Variables

| Variable Name              | Type      | Description                                                                                                                      | Example                          |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `ENABLE_AI_EMAIL_EXTRACT`  | Text/JSON | Whether to enable email recognition (master switch, required by both modes)                                                        | `true`                           |
| `AI_EXTRACT_MODE`          | Text      | Recognition mode: `local` uses built-in rules only, `ai` prefers Workers AI. Defaults to `local` when unset; any other value logs an error and skips recognition | `local` |
| `AI_EXTRACT_MODEL`         | Text      | `ai` mode only. AI model name, choose from [models supporting JSON mode](https://developers.cloudflare.com/workers-ai/features/json-mode/#supported-models) | `@cf/meta/llama-3.1-8b-instruct-fast` |

> [!WARNING] Upgrading from older versions
> Older versions automatically used AI recognition whenever a Workers AI binding was configured. Now, when `AI_EXTRACT_MODE` is unset, local rules are used by default. To keep using AI recognition, explicitly set `AI_EXTRACT_MODE = "ai"`.

The two modes behave as follows:

- `local` mode never calls AI, even if a Workers AI binding is configured
- `ai` mode logs an error and skips recognition for that mail when the Workers AI binding is missing or the model call fails; it does not switch to local rules
- In `ai` mode, an address allowlist miss skips only the Workers AI call; local rules still run to try extracting verification codes

## Local Rule Mode (local)

- Extracts **verification codes** (`auth_code`) only; links are not extracted
- Zero dependency, zero cost, runs locally inside the Worker; mail content never leaves the Worker
- Reads both the **subject** and the body, so codes in the subject (e.g. `123456 is your verification code`) are extracted too
- Supports common formats in Chinese, English, Japanese and Korean, plus Russian, Spanish, Portuguese, French, German, Italian, Turkish and Hebrew, e.g.:
  - Keyword first: `验证码：123456`, `Apple ID代码为：724818`, `認証コードは 123456 です`, `인증번호 [123456]`, `Ваш код: 123456`
  - Code first: `123456 是您的验证码`, `116352（动态验证码）`, `G-123456 is your Google verification code`, `123456 est votre code de sécurité`
  - Words between keyword and code: `Your OTP for payment of Rs 5000 is 482913`
- Supports codes with separators, spaces, zero-width characters or full-width digits (e.g. `123-456`, `8 4 9 2 0 1`, `K9X-4B2`, `１２３４５６`); separators and letter prefixes such as `G-` are removed from the result
- Alphanumeric codes must contain a digit; letters-only codes (e.g. `QGFDAE`) are not recognized, so words like `EXPIRED` are never taken as codes
- Automatically rejects years and `YYYYMMDD` dates, numbers longer than 8 digits (e.g. phone numbers), decimals and amounts, times, digits inside URLs and email addresses, and promo / tracking / order / reference / voucher codes
- Without an explicit keyword, a number is only recognized in a verification-looking mail when it is **on its own line** or right after "use / enter / 输入", so order numbers, hotlines and zip codes are not mistaken for codes
- The subject (up to its first 1000 characters) and body are combined, and only the first 20000 characters of the combined text are analyzed, keeping CPU time predictable for large mails

## AI Mode (ai)

We recommend `@cf/meta/llama-3.1-8b-instruct-fast` as the default model because it supports the JSON Mode used by this feature, and Cloudflare says `-fast` variants will remain active. The cheaper `@cf/meta/llama-3.1-8b-instruct-fp8-fast` is not currently listed as a JSON Mode supported model, so it is not recommended for this feature. Cloudflare's newer recommended model `@cf/zai-org/glm-4.7-flash` is suitable for multilingual scenarios, but confirm structured JSON output support in your account/region before using it for this feature. The previous default model `@cf/meta/llama-3.1-8b-instruct` was deprecated by Cloudflare on 2026-05-30 and is no longer recommended.

### Content Length Limit

To avoid AI model token limits, the maximum email content length for processing is **4000 characters**. Email content exceeding this limit will be truncated before AI analysis.

### Workers AI Binding

Configure Workers AI binding in `wrangler.toml`:

Configure `AI_EXTRACT_MODE` in the existing `[vars]` section and put the AI binding in the top-level `[ai]` section.

```toml
[vars]
AI_EXTRACT_MODE = "ai"

[ai]
binding = "AI"
```

Or add in Cloudflare Dashboard Worker settings:
- **Variable name**: `AI`
- **Type**: Workers AI

## Address Allowlist (Optional)

To control costs and resource usage, you can configure an address allowlist in the Admin console's **AI Extract Settings** page. When enabled, only matching mailbox addresses can use Workers AI verification-code extraction or the site's [on-demand summaries and translations](#mail-processing), including when the configured provider is OpenAI or Claude. Local verification-code rules are not restricted; in `ai` mode, addresses outside the allowlist still fall back to local rules.

### Configuration

- **Allowlist Disabled**: Workers AI extraction can process all email addresses
- **Allowlist Enabled**: Workers AI is called only for addresses in the allowlist; addresses outside it skip Workers AI and fall back to local verification-code extraction

### Allowlist Format

One address per line, supporting wildcard `*` to match any characters:

- **Exact Match**: `user@example.com` - Only matches this specific email
- **Domain Wildcard**: `*@example.com` - Matches all emails under example.com domain
- **User Wildcard**: `admin*@example.com` - Matches emails starting with admin
- **Wildcard Anywhere**: `*test*@example.com` - Matches emails containing test
- **Multiple Wildcards**: `admin*@*.com` - Matches emails starting with admin under any .com domain

### Configuration Example

```text
user@example.com
*@mydomain.com
admin*@company.com
```

This configuration will only call Workers AI for:
- `user@example.com` (exact match)
- All emails under `@mydomain.com` (e.g., `test@mydomain.com`, `admin@mydomain.com`)
- All emails starting with `admin` under `@company.com` (e.g., `admin@company.com`, `admin123@company.com`)

## On-demand summaries and translations {#mail-processing}

Set `ENABLE_MAIL_PROCESSING = true` and configure a valid `MAIL_PROCESSING_PROVIDER` to show **Summarize** and **Translate** in the mail actions. Summaries can be dismissed. Translation replaces the subject and body in the reader. The model is asked to preserve HTML layout and links, but results may vary. Select **Show original** to switch back. Both follow the interface language by default. Expand **Mail AI Assistant** at the bottom of **Mailbox Settings** to choose a different translation language; only this browser saves the preference. Opening a message never calls the model. Results are not saved, the original message is unchanged, and no database migration is needed.

| Provider | Value | Setup |
| --- | --- | --- |
| Workers AI | `workers-ai` | Bind `AI` to the Worker. The default model is `@cf/meta/llama-3.1-8b-instruct-fast`. |
| OpenAI Chat Completions | `openai-chat` | Set `MAIL_PROCESSING_MODEL` and the `MAIL_PROCESSING_API_KEY` secret. |
| OpenAI Responses | `openai-responses` | Set `MAIL_PROCESSING_MODEL` and the `MAIL_PROCESSING_API_KEY` secret. |
| Claude Messages | `claude-messages` | Set `MAIL_PROCESSING_MODEL` and the `MAIL_PROCESSING_API_KEY` secret. |

`ENABLE_MAIL_PROCESSING` controls only the site's AI summary and translation service. It is off by default and does not affect `ENABLE_AI_EMAIL_EXTRACT`. For an external provider you can optionally set `MAIL_PROCESSING_BASE_URL` to an HTTPS API prefix, such as `https://api.openai.com/v1`; the Worker appends the protocol-specific path.

Optionally set `MAIL_PROCESSING_SUMMARY_PROMPT` and `MAIL_PROCESSING_TRANSLATION_PROMPT` in the Worker to replace each action's default style instructions. The action and target language still come from the request.

By default the browser supplies the subject and body. Set `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER = true` to have the Worker read and parse the original message after checking mailbox ownership. The model receives only the content needed for the action, not the raw message or separate attachments. HTML can include links and inline content. Both modes use `MAIL_PROCESSING_MAX_INPUT_LENGTH` (24,000 characters by default); model context and output limits still apply. Use the address allowlist and Worker rate limiter on public deployments; AI requests do not count toward the existing shared daily IP limit.

The site model uses the existing address allowlist under **AI Extract Settings**. When enabled, only matching mailboxes can use the site model; otherwise it is available to all mailboxes. Configure the site model and prompts in the Worker.

### Browser-configured models {#custom-mail-models}

Set `ENABLE_CUSTOM_MAIL_PROCESSING = true` to show **Custom model** under **Mailbox Settings → Mail AI Assistant**. Mailboxes with site access use the site model by default. Saving a custom model overrides it for summaries and translations; removing it restores the site model. This flag is off by default and works even if no site model is configured. If the Worker cannot verify access to a configured site model, custom models are unavailable until it can check again. The existing allowlist and automatic verification-code extraction are unchanged.

Select **Configure model**, choose OpenAI Chat Completions, OpenAI Responses, or Claude Messages, and enter an HTTPS API base URL (including the version prefix if required), a model name, and a dedicated API key. The profile is saved per mailbox in this browser; the key is kept only in the tab session. Use a trusted provider and avoid long-lived primary keys.

By default, clicking **Summarize** or **Translate** sends the subject and body directly from the browser. Direct access requires the provider to allow this site's origin and the protocol's request headers (CORS). HTML translation uses the existing reader and asks the model to preserve links and layout; the result depends on the model.

The optional server-side proxy requires HTTPS but no extra compatibility flag. Same-zone requests follow the Worker’s existing routing rules and may go directly to the origin.

Users enter a public HTTPS model hostname. IP literals and local hostnames are not supported for proxying. The browser checks proxy availability and the URL with `GET /api/mails/custom-model?baseUrl=...` before sending email content and the API key to `POST /api/mails/:mail_id/custom-model`. The Worker checks the URL and mailbox ownership before forwarding, and does not follow redirects or save, cache, or log the content or key. If proxying is unavailable, uncheck **Use server-side proxy** and save to connect directly; the app never switches automatically.

## AI review of outgoing mail {#send-review}

The Worker stops suspected phishing, impersonation, fraud and spam before delivery or fallback, without charging the sender. Admin mail and system verification codes are exempt.

The selected provider receives display names, subject and body. Review includes hidden HTML text that remains after image removal. Text inside SVG images is removed with the images. Clef flags scores ≥ 0.8. Review failures, model request timeouts (15 s), rate limits and inputs over 24,000 JSON characters prevent sending.

Review applies to user-initiated sends. Automatic replies bypass it. The Worker removes HTML images before checking length and retains link destinations. It rejects mail with no remaining text or links. The original message is delivered unchanged if approved. Temporary review failures return HTTP 503 (SMTP 451).

[`AI_SEND_REVIEW_*`](../worker-vars) · `workers-ai` (`AI`) · `openai-chat` · `openai-responses` · `claude-messages`

Leave the inbound extraction mode (`AI_EXTRACT_MODE`) unchanged. Add these variables to the existing `[vars]` section of `wrangler.toml`.

```toml
ENABLE_AI_SEND_REVIEW = true
AI_SEND_REVIEW_PROVIDER = "workers-ai"
AI_SEND_REVIEW_MODEL = "@cf/cloudflare/clef-flash"
```

For Workers AI, reuse the binding named `AI`. If it is missing, add this separate top-level `[ai]` section.

```toml
[ai]
binding = "AI"
```
