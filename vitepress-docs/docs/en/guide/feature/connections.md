# Connections and integrations

## Webhooks and message filters {#webhooks-and-message-filters}

- Open **Mailbox → Webhook Settings**.
- Choose a preset or specify a destination, HTTP method and body template.
- Use the visual or JSON filter to match selected messages, check the filter against a message, then test the notification before saving.
- Administrators can also configure a global webhook or an address allowlist.

[Fields, operators and templates](./webhook)

[![Webhook editor with presets and a visual filter](/screenshots/webhook-en.webp)](/screenshots/webhook-en.webp)

## Telegram {#telegram}

- In **Admin → Telegram Bot**, connect your bot and configure its notification targets.
- Users can bind a mailbox, read incoming messages in Telegram and open the Mini App when configured.

[Bot setup, commands and Mini App](./telegram)

[![Telegram bot connection and notification settings](/screenshots/telegram-en.webp)](/screenshots/telegram-en.webp)

## Mail clients, the API and AI agents {#mail-clients-the-api-and-ai-agents}

| Connection | How to use it |
| --- | --- |
| SMTP and IMAP | Deploy the proxy, configure its host, ports and TLS, then add the mailbox to your mail client. SMTP sends messages and IMAP reads them. [Proxy setup](./config-smtp-proxy) |
| Mailbox API | [Create an address](./new-address-api), use its credential to [read mail](./mail-api) or [send mail](./send-mail-api), then [remove the address](./delete-address) when finished. |
| AI agent | In **Mailbox Settings**, open the credentials panel. Supply the API base URL and the mailbox credential to the bundled skill to read parsed messages or send a reply. [Agent setup](./agent-email) |

The AI agent instructions in the credentials dialog are shown when `ENABLE_AGENT_EMAIL_INFO` is enabled.

[![AI agent settings with a sample mailbox credential](/screenshots/agent-en.webp)](/screenshots/agent-en.webp)

![IMAP and SMTP account settings in a mail client](/feature/imap.png)

## Routing, parsing and extensions {#routing-parsing-and-extensions}

- Set up [Cloudflare Email Routing](../email-routing) to deliver incoming messages to the Worker. Operators can configure a global forwarding destination or rules matching domain, sender and recipient in the [Worker settings](../worker-vars).
- The Rust/WASM parser processes MIME messages and attachments. For integrations that need a separate parser, follow the [parser Worker setup](./mail_parser_wasm_worker).
- An additional Worker can process messages through an RPC service binding after the webhook step. [Worker extension](./another-worker-enhanced)
- Frontend deployment settings include Google Ads and analytics options. [Google Ads setup](./google-ads) · [Frontend variables](../frontend-vars)

[![Forwarding rules for domains, senders and recipients](/screenshots/forwarding-en.webp)](/screenshots/forwarding-en.webp)
