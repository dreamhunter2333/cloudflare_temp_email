# Admin walkthrough

Open the Admin Console at `/admin` using an admin password or an account with the admin role. [Admin access and permissions](./admin)

## Mailboxes, users and roles {#mailboxes-users-and-roles}

- In **Mailbox Management**, query or sort addresses, inspect their mail counts, create addresses in batches and manage existing mailboxes.
- Use the **Emails** section to inspect received, unknown-address and sent mail.
- Use sender access settings to grant or limit sending.

[Mailbox management and batch export](./admin) · [Sending configuration](../config-send-mail)

[![Admin mailbox list with per-address operations](/screenshots/addresses-en.webp)](/screenshots/addresses-en.webp)

- In **User**, inspect an account's bound addresses, assign its role or manage access.
- Per-role limits control how many addresses a user can bind.
- Worker settings can also restrict domains and prefixes by role.

[User administration](./admin-user-management) · [Worker variables](../worker-vars)

[![Account list in the admin console](/screenshots/users-en.webp)](/screenshots/users-en.webp)

[![Address limits for two example roles](/screenshots/roles-en.webp)](/screenshots/roles-en.webp)

Use the **OAuth2** settings under **User** to register a provider and configure its callback.

[OAuth2 guide](./user-oauth2)

[![OAuth2 provider settings](/screenshots/oauth-en.webp)](/screenshots/oauth-en.webp)

## Abuse controls and AI {#abuse-controls-and-ai}

- Mailbox administration includes IP and ASN restrictions, fingerprint blocking, request limits and sender access.
- Operators can also configure site passwords, Turnstile, spam rules and forwarding.

[Admin access controls](./admin) · [Worker configuration](../worker-vars) · [Received-email sender blocklist](./admin#received-email-sender-blocklist)

[![IP and request-limit settings](/screenshots/access-en.webp)](/screenshots/access-en.webp)

- The AI extraction allowlist selects which mailboxes may process incoming codes and links.
- Extraction supports local rules or a configured AI model.
- On-demand summaries and translations have separate settings.

[AI configuration](./ai-extract)

[![AI extraction address allowlist](/screenshots/ai-en.webp)](/screenshots/ai-en.webp)

## Redemption codes {#redemption-codes}

- Choose a benefit type, generate codes in batches, then search, disable or export codes as needed.
- Users can look up a code before claiming it.

[Redemption code guide](./redeem-code)

[![Redemption code types and batch actions](/screenshots/redeem-en.webp)](/screenshots/redeem-en.webp)

## Database, statistics and cleanup {#database-statistics-and-cleanup}

- **Quick Setup → Database** shows the running and expected schema versions.
- Use this page to initialize or migrate the database when required.
- Select the D1 plan to compare usage with its capacity.
- Optional features such as address expiry or chunked raw mail can require a schema migration.

[D1 setup](../ui/d1) · [Worker feature flags](../worker-vars)

[![Schema versions and D1 storage capacity](/screenshots/database-en.webp)](/screenshots/database-en.webp)

- **Statistics** displays mail, address and account totals plus daily trends.
- Select a time range to inspect changes in incoming mail, outgoing mail, registrations and new addresses.

[Statistics details](./admin#statistics)

[![Admin statistics with daily trends from sample data](/screenshots/statistics-en.webp)](/screenshots/statistics-en.webp)

- In **Maintenance**, select a cleanup category and age threshold.
- Review it before running cleanup or enabling the scheduled task.
- Scheduled cleanup requires a Worker cron trigger.
- Policies cover old mail, inactive or unbound mailboxes and expired addresses.

[Cron configuration](../worker-vars)

[![Maintenance controls for scheduled or manual cleanup](/screenshots/cleanup-en.webp)](/screenshots/cleanup-en.webp)
