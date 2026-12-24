# Mailbox walkthrough

## Read and find mail {#read-and-find-mail}

- Open **Mailbox → Inbox** and select a message.
- The sender, subject and preview help distinguish similar messages.
- The search box filters the current page.
- Use pagination for older mail, enable auto-refresh for incoming messages, or select multiple messages for batch actions.
- When read tracking is enabled, the message menu lets you mark mail as read or unread.

[![Inbox list, selected message and reading controls](/screenshots/inbox-en.webp)](/screenshots/inbox-en.webp)

- Open **More** to see the available message actions.
- When enabled, **Summarize** produces a summary and **Translate** translates the message in place.
- Use **Show original** to return to the source.
- Automatic extraction of codes and links is configured separately.

[AI extraction, summaries and translation](./ai-extract)

## New mail notifications {#web-push}

On HTTPS, turn on **New mail notifications** in Mailbox Settings to request permission. On iOS/iPadOS 16.4 or later, first add the site to the Home Screen and open it there. Only the last device enabled for each mailbox receives alerts. Notifications show the subject, sender and an extracted code or short preview, possibly on the lock screen. Tap to open the message. Undelivered alerts expire after one hour.

Upgrade D1 to `v0.0.13`. Generate keys with `npx web-push generate-vapid-keys` and store the private key with `wrangler secret put VAPID_PRIVATE_KEY`. `ENABLE_WEB_PUSH=true` · `VAPID_PUBLIC_KEY` · `VAPID_SUBJECT=mailto:admin@example.com`

Bindings last up to 180 days, capped by mailbox and browser expiry. Returning in the final 30 days renews the current binding. Turning off one mailbox leaves other mailboxes on this device subscribed.

## Compose, reply and forward {#compose-reply-and-forward}

- Before upgrading, copy any unsent draft you want to keep. Earlier versions did not record which mailbox it belonged to, so the editor cannot safely restore it automatically.
- Use **Send Mail** to choose the sender, enter the recipient and subject, then write in plain text or HTML.
- Open **Templates**, enter a name and select **Save template**. Use the same name to update a template. Applying one keeps the sender and recipient.
  - Template actions require a connection to verify access. If sending is disabled site-wide, delete templates from Mailbox Settings or the mailbox’s row in User Center.
  - Each mailbox has its own templates. The subject, message and format stay in this browser only. Reusing a deleted mailbox’s address won’t restore its templates. Admin templates are separate.
  - If another tab changes the template while you confirm an overwrite or deletion, review the updated list and try again.
  - Signing out or deleting the mailbox on the server leaves local copies behind. Use **Delete template** to remove one. Clearing this site’s data in your browser removes all copies, including those from deleted mailboxes, and other local site data.
- Use **Reply** or **Forward** in the reader to start with the selected message.
- Check **Sent** after sending.
- The site needs a configured sending method and the mailbox needs sending access.

[Sending setup](../config-send-mail) · [Sending API](./send-mail-api)

[![Compose form showing the sender, remaining credits and editor](/screenshots/compose-en.webp)](/screenshots/compose-en.webp)

## Attachments {#attachments}

- Open a message to view its attachments and preview supported images.
- If the administrator configured S3 or R2, save the attachment from the message, then open **S3 Attachment** to download or delete the stored copy.

[Storage setup and illustrated example](./s3-attachment)

[![Stored attachment with download and delete controls](/screenshots/attachments-en.webp)](/screenshots/attachments-en.webp)

## Automatic replies {#automatic-replies}

- Open **Auto Reply**, enable the rule, enter the display name, subject and response, then save.
- Leave the sender filter empty to match all senders, or enter the required prefix or regular expression.
- New matching messages trigger the reply.

Enable `ENABLE_AUTO_REPLY` on the Worker before configuring the mailbox rule. Wrap regular expressions in slashes, for example `/@example\.com$/`.

Automatic replies require a Message-ID. Internally forwarded copies skip the target mailbox’s auto-reply rule.

[![Automatic reply form and sender filter](/screenshots/auto-reply-en.webp)](/screenshots/auto-reply-en.webp)

## Appearance and reading layout {#appearance-and-reading-layout}

- Use the header to switch theme or language.
- **Appearance** controls split-pane width, full-width list mode, preview lines and refresh interval.
- The main inbox and Simple Mode use Previous and Next by default. Enable **Show total pages** in **Appearance** to request the exact count. The main inbox then shows numbered page buttons on desktop, or a page number field and the total number of pages on mobile; Simple Mode keeps Previous and Next and shows the current position and total when there is more than one email. Both views also use this behavior when an older Worker returns `count`. This preference is saved in the current browser.
- **Simple Mode** opens a compact reader.
- HTML mail is displayed separately from the page styles.

[![Mailbox layout, preview and refresh controls](/screenshots/appearance-en.webp)](/screenshots/appearance-en.webp)

[![Compact view of a single message](/screenshots/simple-en.webp)](/screenshots/simple-en.webp)
