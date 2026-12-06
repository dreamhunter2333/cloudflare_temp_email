# Mailbox addresses {#mailbox-addresses}

## Create and reopen a mailbox {#create-and-reopen-a-mailbox}

- At the mailbox entry point, choose a permitted domain and generate or enter a name.
- Depending on site policy you may also choose a subdomain or expiration time.
- Save the credential or set a mailbox password to reopen the address.
- Administrators can create addresses individually or in batches.

[Login methods](../login) · [Subdomains](./subdomain) · [Address creation API](./new-address-api)

A mailbox password is available when `ENABLE_ADDRESS_PASSWORD` is enabled. In password-only mode, the session token expires after 30 days unless renewed. Save the mailbox password so you can sign in again when the token expires.

[![Sign in to an individual mailbox or create an address](/screenshots/mailbox-login-en.webp)](/screenshots/mailbox-login-en.webp)

[![Address creation in the admin console](/screenshots/create-en.webp)](/screenshots/create-en.webp)

## Mailbox settings {#mailbox-settings}

- Open **Mailbox Settings** to view the available credentials, change the mailbox password, clear received or sent mail, or delete the address if allowed.
- Clearing mail and deleting an address affect stored data.

[Mailbox API and session renewal](./mail-api) · [Address deletion](./delete-address)

[![Mailbox credentials, password and cleanup actions](/screenshots/mailbox-settings-en.webp)](/screenshots/mailbox-settings-en.webp)
