# Configure Telegram Bot

Try it here: [@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning Note
The default `worker.dev` domain certificate for worker is not supported by Telegram. Please use a custom domain when configuring Telegram Bot.
:::

> [!NOTE]
> If you want to use Telegram Bot, please bind `KV` first
>
> If you don't need Telegram Bot, you can skip this step
>
> If you want Telegram to have stronger email parsing capabilities, refer to [Configure worker to use wasm for email parsing](./mail_parser_wasm_worker)

## Telegram Bot Configuration

Please first create a Telegram Bot, obtain the `token`, then execute the following command to add the `token` to secrets

> [!NOTE]
> If you find it troublesome, you can also put it in plain text under `[vars]` in `wrangler.toml`, but this is not recommended

If you deployed via UI, you can add it under `Variables and Secrets` in the Cloudflare UI interface

```bash
# Switch to worker directory
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### Webhook authentication {#webhook-authentication}

Store a dedicated `TELEGRAM_WEBHOOK_SECRET` as a Worker Secret. Use 1–256 letters (A–Z or a–z), digits, underscores, or hyphens. A 32-byte random value encoded in hex is suitable. For a new bot, set the secret before clicking **Initialize**.

Existing bots continue working when the secret is unset or empty. To enable verification, set the Worker Secret and click **Initialize** again. You can also register the existing URL with the same `secret_token` using Telegram’s `setWebhook` before setting the Worker Secret. Leave `drop_pending_updates` unset to keep pending updates. During the switch, deliveries without a matching secret may receive HTTP 401. Telegram retries unsuccessful deliveries and keeps undelivered updates for up to 24 hours.

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## Bot

- Can set whitelist users
- Click `Initialize` to complete the configuration.
- Click `View Status` to check the current configuration status.

![telegram](/feature/telegram.png)

## Language Switching

> [!NOTE]
> This feature is available since v1.2.0

Use `/lang <code>` to choose a language. Supported codes: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`.

### Enable Language Switching

You need to configure `TG_ALLOW_USER_LANG = true` in worker variables to enable this feature.

### Usage

- `/lang zh` - Switch to Chinese
- `/lang en` - Switch to English
- `/lang` - View current language setting

Language preferences are saved to KV, and each user can set their preference independently.

## Per-User Mail Push

Telegram Bot supports **per-user push notifications**. After a user binds an address, emails received at that address are automatically pushed to the corresponding user.

### User Workflow

1. Find your deployed Bot in Telegram
2. Use `/new [name@domain]` to create a new address, or `/bind <credential>` to bind an existing address
3. Once bound, you will **automatically receive push notifications** when the address receives mail
4. Use `/address` to view your bound addresses
5. Use `/unbind <address>` to unbind an address

> [!TIP]
> Each user can bind up to `TG_MAX_ADDRESS` (default 5) addresses

### Link a Site Account (`/login`, `/logout`)

You can link the Telegram chat to a site user account so the bot operates on the mailboxes already bound to that account:

- `/login <user_token>` — link this Telegram chat with a site account **User JWT** (the `jwt` from `POST /user_api/login` or the frontend User Center). The token must be an unexpired User JWT; an Address JWT is rejected. On success the bot replies with the linked account email.
- `/logout` — unlink the current site account from this Telegram chat and clear push ownership for its bound addresses.

When linked, `/new`, `/address`, `/bind`, `/unbind`, `/delete`, `/mails`, and the Mini App use the site account's bound mailboxes (`users_address`):

- `/new` creates a mailbox through the same user mailbox flow: it requires `ENABLE_USER_CREATE_EMAIL`, uses the site user's role domains/prefix, enforces the role/global address limit, auto-binds the new mailbox to the site user, and syncs Telegram push.
- `/bind <credential>` binds an existing address to the site user (address quota is checked); `/unbind <address>` removes the binding from the site user; `/delete <address>` deletes the mailbox.
- Telegram push is synced through the linked account's `users.telegram_id`; a Telegram chat can be linked to only one site user at a time, and a site user stores a single `telegram_id`.

When not linked, the bot keeps the legacy KV binding behavior described above (up to `TG_MAX_ADDRESS`, default 5, bindings stored in KV).

### Global Push

Admins can enable **global mail push** in the admin panel under `Settings` -> `Telegram`, pushing all emails to a specified list of Telegram user IDs.

- `enableGlobalMailPush`: Enable global push
- `globalMailPushList`: List of Telegram user IDs to receive global push

> [!NOTE]
> Global push and per-user push can work simultaneously. If an address is bound to a user who is also in the global push list, they will receive two notifications.

### Attachment Push

> [!NOTE]
> This feature is available since v1.5.0

Set `ENABLE_TG_PUSH_ATTACHMENT = true` to send attachments as Telegram media groups. Groups must contain at least two files, so a single attachment or a final batch of one is not delivered.

- Single file size limit is 50MB (Telegram Bot API limit), oversized attachments are skipped
- Multiple attachments are sent in batches via `sendMediaGroup`, up to 6 per batch
- The first attachment includes the sender and subject as caption

## Mini App

Can be deployed via command line or UI interface

### UI Deployment

[EN · Cloudflare Pages](/en/guide/ui/pages)

> [!NOTE]
> Download the zip from here, [telegram-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip)
>
> Modify the index-xxx.js file in the zip, where xx is a random string
>
> Search for `https://temp-email-api.xxx.xxx`, replace it with your worker domain, then deploy the new zip file

### Command Line Deployment

```bash
cd frontend
pnpm install
```

Create `.env.prod` in `frontend` from `.env.example` on the first deployment. Use the command for your shell below.

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

Edit `.env.prod` before building. Set `VITE_IS_TELEGRAM=true` and replace the example `VITE_API_BASE` with your deployed Worker’s HTTPS URL without a trailing slash.

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

Replace `YOUR_TELEGRAM_PAGES_PROJECT` with the name of the Pages project reserved for the Mini App. Set the dedicated Mini App Pages project’s production branch to `production`. Both deployment commands below target that branch.

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> Windows users: The inline `VITE_IS_TELEGRAM=true` environment variable in npm scripts does not work on Windows.
> Please set `VITE_IS_TELEGRAM=true` in your `.env.prod` file manually, then use the regular build command instead:
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- After deployment, please fill in the web URL in the `Settings` -> `Telegram Mini App` page `Telegram Mini App URL` in the admin backend.
- Please execute `/setmenubutton` in `@BotFather`, then enter your web address to set the `Open App` button in the lower left corner.
- Please execute `/newapp` in `@BotFather` to create a new app and register the mini app.
