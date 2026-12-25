# Admin Console

> [!NOTE]
> You need to configure `ADMIN_PASSWORDS` or `ADMIN_USER_ROLE` to access the admin console
> Admin role configuration: if the user role equals ADMIN_USER_ROLE, they can access the admin console

After deploying the frontend application, click the upper-left logo 5 times or visit the `/admin` path to enter the Admin Console.

You need to configure `ADMIN_PASSWORDS` in the backend or ensure the current user role is `ADMIN_USER_ROLE`, otherwise access to the console will be denied.

## Batch Mailbox Creation and Login Link Export

In **Admin Console → Mailbox Management → Create Email Address**, switch the creation mode from the default **Single creation** to **Batch creation**. Select the domain, prefix and optional random/custom subdomain, then enter a batch count from **1 to 100** (default 10) and click **Create batch**. Each mailbox receives a browser-generated random name. Single mode shows the name field; batch mode shows the count field. Both modes share the domain settings.

Creation runs sequentially and displays completed/requested progress. If a request fails, creation stops without retrying and preserves confirmed successes. An interrupted request may already have created a mailbox with an unknown outcome; check the mailbox list before starting another batch. Leaving the view stops further requests.

Click **Export CSV** to open the export dialog, choose a format, then click **Download CSV** to download UTF-8 CSV containing only `address` and `login_url`. Each link opens the created mailbox on this frontend. Successful rows accumulate across batches and remain when switching creation modes, until **Clear results** is clicked or you leave the view; they are kept only in memory. Mode switching, shared settings, export and clear are unavailable during creation.

- **Spreadsheet-safe CSV** (`mailbox-login-links.csv`): for Excel or Google Sheets. A cell that starts with `=`, `+`, `-`, `@`, tab or carriage return (for example an address from such a `PREFIX`) is written with a leading `'` so spreadsheets keep it as text. Programs reading this file see the `'` as part of the value.
- **Lossless CSV** (`mailbox-login-links-raw.csv`): for scripts and programs. Standard CSV quoting only, so a CSV parser returns the original addresses and login links unchanged. Do not open it in a spreadsheet if an address starts with one of the characters above.

Anyone holding a login link can access that mailbox. Treat the CSV as mailbox credentials and share it privately. Private deployments still require their existing site-access credentials; these are not included in the export.

## Admin Passwords vs User Accounts

`ADMIN_PASSWORDS` is the password for the Admin Console. It is not a site user account
and does not correspond to any mailbox. Logging in with an admin password grants access to
the console, but that login itself cannot receive mail.

Site user accounts are stored in the `users` table and use the user login flow. Whether a user can
receive mail depends on whether they created or bound a mailbox. Creating a normal user
whose account email is `admin@example.com` does not automatically grant admin permissions.

If you want a user account to access the Admin console, configure `ADMIN_USER_ROLE` and assign the
same role to that user in user management.

![admin](/feature/admin.png)

## Statistics

The Statistics page shows site-wide totals for received mail, mailboxes, users, and sent mail, plus active mailboxes and users over the last 7 and 30 days. Activity is based on each record's last update time.

Use the date picker to view trends for received and sent mail, mailbox creation, and user registrations. Charts count retained records by UTC date, and custom ranges can span up to 30 days.

## Mailbox List Sorting

**Admin Console → Mailbox Management → Mailboxes** supports column sorting. Click a column header to toggle ascending/descending order for:

- ID
- Email Address
- Created At
- Updated At
- Mail Count
- Send Count

When searching for email addresses, pagination automatically resets to page 1.

## Received-email sender blocklist {#received-email-sender-blocklist}

Open **Mailbox Management → Global Mailbox Settings** and find **Block Keywords for receive email**.

Enter a sender address or part of one, such as `@example.com`. The Worker checks for a case-sensitive match anywhere in the SMTP envelope sender or any address in the `From` header. It ignores display names. By default, it rejects matches before parsing or storing the message body.

**Address Block Keywords for Users (Admin can skip)** applies separately to address names when creating mailboxes.

Saving a non-empty sender blocklist in the Admin Console requires a `KV` binding. Without it, the API returns HTTP 400. For a deployment without KV, set the Worker environment variable [`BLACK_LIST`](../worker-vars#email-reception-related-variables) to a comma-separated list of keywords. It uses the same matching rules.

Upgrade every Worker that shares this D1 database and all connected frontends. To keep matches from either list, upgrade D1 to `v0.0.15` under **Admin → Quick Setup → Database → Migrate Database**. `GET /admin/account_settings` reports `junkFolderAvailable: true` once the migration is complete.

On databases older than `v0.0.4` without the `metadata` column, Inbox delivery continues. Forwarding keeps the original until migration because the Worker cannot reliably identify it for deletion.

If an existing database has no `db_version`, follow the [D1 upgrade guide](../ui/d1#update-database-schema). Check the schema, apply missing patches in release order, then run `POST /admin/db_migration`. Do not initialize a partially upgraded database.

If you manually applied `db/2026-12-24-mail-junk.sql` to `v0.0.14`, still click **Migrate Database** to record the new version. The SQL file only updates the schema.

In **Global Mailbox Settings**, enable **Move blocked mail to Junk** (`emailRuleSettings.moveBlockedToJunk`) and click **Save** at the top of the page.

If unknown addresses are allowed, only admins can read Junk delivered before the address was registered.

To clear sender keywords, first fetch the current settings with `GET /admin/account_settings`. Preserve the other values, merge `{"fromBlockList": [], "clearFromBlockList": true}` into the full settings object and submit it with `POST /admin/account_settings`. An empty list alone preserves the keywords.

Before submitting, omit `emailRuleSettings.moveBlockedToJunk` if unchanged. This preserves only the current Junk switch. Coordinate other edits with fellow admins so that older values do not overwrite their changes. If `verifiedAddressList` is nonempty, restore the `SEND_MAIL` binding before saving or the API will return HTTP 400.

Configured checks for unknown recipients and failed sender authentication still apply. The Worker stores matching messages in **Junk** and skips forwarding, automatic replies, AI extraction and notifications. Open Junk in the full mailbox view, User Center or Admin Console. Scheduled cleanup covers both Inbox and Junk.

::: warning Rolling back to a version without Junk
Older Workers can show Junk in the Inbox, send it in a webhook test or delete it when clearing an address’s Inbox. Older frontends may automatically preview messages and load remote images.

Turn off the option, click **Save** and wait for pending deliveries to finish. Keep the upgraded versions running while you back up and remove all Junk messages from D1, including their chunks in `raw_mail_chunks`. Roll back only after confirming that no Junk data remains.
:::

## If your website is for private access only, you can disable this check

`DISABLE_ADMIN_PASSWORD_CHECK = true`

Configure independent access controls for all Admin routes before enabling this setting. It bypasses the Admin password check, so anyone who can reach those routes, including users with access through the site password, can perform Admin operations.

## IP Blacklist / Whitelist

Configure access control in Admin Console → **IP Blacklist Settings**. Applies to: create address, send mail, external send mail API, user registration, and verify code endpoints.

### IP Whitelist (Strict Mode)

When enabled, **only** whitelisted IPs can access protected endpoints; all others receive 403.

- Plain entries: exact match (no substring), e.g. `1.2.3.4`
- Regex entries: use anchored patterns, e.g. `^192\.168\.1\.\d+$`
- Whitelisted IPs skip blacklist checks
- If whitelist is enabled but the list is empty, the server ignores the switch (fail-open to prevent lockout)

### IP Blacklist

When enabled, matching IPs receive 403. Supports substring text matching or regex.

### ASN Organization Blacklist

Block by ISP/provider name, case-insensitive. Supports text or regex matching.

### Browser Fingerprint Blacklist

Block requests by the `x-fingerprint` header using case-sensitive substring matching or a regular expression.

### Daily Request Limit

The per-IP daily counter requires a `KV` binding. It resets at midnight UTC and returns 429 when the recorded count reaches the configured limit (1–1,000,000). Concurrent requests can exceed this count.
