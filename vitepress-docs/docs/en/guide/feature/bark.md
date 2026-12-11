# Configure Bark Push Notifications

[Bark](https://github.com/Finb/Bark) is an iOS push notification app. The native Bark channel pushes incoming mail (including extracted verification codes) straight to your iPhone, independent from Telegram and the generic webhook.

> [!NOTE]
> Bark settings are stored in `KV`, so bind `KV` first. No Worker variables or secrets are required.

## Configuration

Open the admin panel and select the top-level `Bark` tab, then:

1. Enable **Enable Bark** and **Notify on incoming mail**.
2. Paste your Bark **device key** (from the Bark app). The key is stored in KV, is never shown again after saving, and is only sent in the POST body — never in a URL or log.
3. Set the **server URL**: the official `https://api.day.app` or your self-hosted Bark server. Only `https` is accepted, and URLs with a query string or fragment are rejected. Private/internal addresses are blocked.
4. Optionally set group, sound, level (`active`, `timeSensitive`, `passive`, `critical`) and archive.
5. Customize the title/body templates with the placeholders `{to}`, `{from}`, `{subject}`, `{date}`, `{preview}` and `{code}`.
6. Click **Test push** to verify, then **Save**. Settings take effect immediately.

To remove the key, click **Clear key**. Leaving the key field empty while saving keeps the stored key.

## Verification codes and QR page

When a verification code is detected in an incoming mail, it is included in the push and can be copied from the notification (`copy` / `autoCopy`).

If **QR code page on tap** is enabled, tapping the push opens this site's own `/bark-qr` page. The QR code is rendered locally in the browser — no third-party QR service sees the code. Note the Bark server does receive the code: it is sent in the push request body as the `copy` field and inside the tap URL fragment. This requires `FRONTEND_URL` to be configured for the Worker.

The settings page also shows a QR code of the configured server URL, rendered locally; it never encodes the device key.

## Failure isolation

Bark failures never affect mail receiving or other notification channels. A push is only reported as successful when the Bark server returns HTTP 200 with a numeric business `code` of 200.
