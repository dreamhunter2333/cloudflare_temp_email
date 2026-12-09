# API für den E-Mail-Versand {#send-email-api}

## E-Mail über HTTP API senden {#send-email-via-http-api}

Die untenstehende Tabelle listet die häufig verwendeten E-Mail-Send-APIs auf:

| Endpunkt | Authentifizierung | Anwendungsfall |
|----------|---------------|----------|
| `/api/send_mail` | `Authorization: Bearer <address_JWT>`-Header | Innere Aufrufe, erfordert Cookie-/Header-Authentifizierung |
| `/external/api/send_mail` | `token`-Feld im Anfragetext | Externes Systemintegration – keine Header-Authentifizierung erforderlich |
| `/user_api/address/:address_id/send_mail` | `x-user-token: <user_JWT>` Header | Angemeldete Benutzer, die Nachrichten von einer ihrer verbundenen Adressen senden |
| `/admin/send_mail_by_binding` | `x-admin-auth: <admin_password>` Header | Der Administrator sendet über die `SEND_MAIL`-Anbindung, mit optionalen Anhängen |

::: tip Was ist „Address JWT“?
Die Adresse JWT ist das `jwt`- Feld, das beim Erstellen einer E-Mail-Adresse über `/api/new_address` oder `/admin/new_address` zurückgegeben wird.
Sie können es im „Passwort“-Menü der Frontend-UI ansehen. Es ist **NIEMALS** die `JWT_SECRET`-Umgebungsvariable oder das Admin-Passwort.
:::

### Methode 1: Header-Authentifizierung (`/api/send_mail`) {#method-1-header-authentication-api-send-mail}

```python
import requests

send_body = {
    "from_name": "Sender Name",
    "to_name": "Recipient Name",
    "to_mail": "Recipient Address",
    "subject": "Email Subject",
    "is_html": False,  # Set whether it's HTML based on content
    "content": "<Email content: html or text>",
}

res = requests.post(
    "https://your_worker_domain/api/send_mail",
    json=send_body, headers={
        "Authorization": f"Bearer {address_JWT}",
        # "x-custom-auth": "<your_website_password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)
```

### Methode 2: Body Token-Authentifizierung (`/external/api/send_mail`) {#method-2-body-token-authentication-external-api-send-mail}

Geeignet für externe Systemanrufe – legen Sie den Address JWT in das `token`- Feld des Anfragen-Bodys ein:

```python
import requests

send_body = {
    "token": "<address_JWT>",
    "from_name": "Sender Name",
    "to_name": "Recipient Name",
    "to_mail": "Recipient Address",
    "subject": "Email Subject",
    "is_html": False,  # Set whether it's HTML based on content
    "content": "<Email content: html or text>",
}
res = requests.post(
    "https://your_worker_domain/external/api/send_mail",
    json=send_body, headers={
        # "x-custom-auth": "<your_website_password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)
```

### Methode 3: Benutzer-JWT (`/user_api/address/:address_id/send_mail`) {#method-3-user-jwt-user-api-address-address-id-send-mail}

Erhalten Sie `address_id` aus der pagierten Antwort von `GET /user_api/bind_address`. Das Backend überprüft, dass die Adresse zum aktuellen Benutzer gehört; Clients können keine beliebige Absenderadresse wählen.

Wenn die Website eine unbegrenzte Sendung für die Rolle des aktuellen Benutzers über `NO_LIMIT_SEND_ROLE` ermöglicht, senden Sie auch den `access_token`, der durch `GET /user_api/settings` zurückgegeben wird. Das Frontend handhabt diesen Token automatisch.

```python
import requests

send_body = {
    "from_name": "Sender Name",
    "to_name": "Recipient Name",
    "to_mail": "Recipient Address",
    "subject": "Email Subject",
    "is_html": False,
    "content": "Email content",
}

res = requests.post(
    "https://your_worker_domain/user_api/address/123/send_mail",
    json=send_body,
    headers={
        "x-user-token": "<user_JWT>",
        # 'x-custom-auth': '<SITE_PASSWORD>',  # Only for password-protected sites.
        # "x-user-access-token": "<user_access_token>",  # Required for role permissions
        "Content-Type": "application/json",
    },
)
```

Die gleiche User-Adresse API-Gruppe bietet außerdem:

| Methode | Endpunkt | Beschreibung |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | Erhalten Sie die Adresse und den verbleibenden Sendungsbestand |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | Anfrage zur Sendung von Zugriff auf die Adresse |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=optional-address` | Liste der gesendeten Items des aktuellen Benutzers, optional nach einer festgelegten Adresse filtriert |
| `DELETE` | `/user_api/sendbox/:mail_id` | Löschen eines gesendeten Elements, das dem aktuellen Benutzer gehört |

Alle Endpunkte erfordern einen User-JWT. Adress-gesteuerte Endpunkte überprüfen, ob `address_id` an den aktuellen Benutzer gebunden ist, während Benutzer-ebene Endpunkte für gesendete Artikel nur die für die gebundenen Adressen des Benutzers gespeicherten Datensätze zurückgeben oder löschen. Das Benutzerzugriffstoken wird nur verwendet, um optionalen Rollenrechte anzuwenden.

### Methode 4: Admin sendet mit Anhängen über Binding (`/admin/send_mail_by_binding`) {#method-4-admin-send-with-attachments-via-binding-admin-send-mail-by-binding}

Benötigt die `SEND_MAIL`-Bindung. Der Body folgt der Cloudflare `send_email`-Bindung, so dass er den Absendernamen, `headers` (z. B. `In-Reply-To`) und Anhänge festlegen kann. JSON kann keine binäre Inhalte tragen: Encode jede Anhangdatei mit Base64 und markiere sie mit `encoding: "base64"`; der Worker decodiert sie vor der Versendung. Unmarkierte Anhänge werden unverändert an die Bindung übergeben.

Wenn eine Site-Zugangspasswort konfiguriert ist, senden Sie `x-custom-auth` zusammen mit der Site-Passwort sowie `x-admin-auth`.

```python
import base64
from pathlib import Path

import requests

res = requests.post(
    "https://your_worker_domain/admin/send_mail_by_binding",
    json={
        "from": {"email": "sender address", "name": "Sender Name"},
        "to": "recipient address",
        "subject": "Email Subject",
        "text": "Email content",
        # "headers": {"In-Reply-To": "<message-id>"},
        "attachments": [{
            "filename": "a.pdf",
            "type": "application/pdf",
            "disposition": "attachment",
            "encoding": "base64",
            "content": base64.b64encode(Path("a.pdf").read_bytes()).decode("ascii"),
        }],
    },
    headers={
        "x-admin-auth": "<your_admin_password>",
        # "x-custom-auth": "<your_site_password>",  # Required if configured
    },
    timeout=30,
)
```

## E-Mail über SMTP senden {#send-email-via-smtp}

Bitte besuchen Sie zunächst [Configure SMTP Proxy](./config-smtp-proxy.html).

Dies ist ein `python`-Beispiel, das die `smtplib`-Bibliothek verwendet, um E-Mails zu senden.

`JWT Token Password`: Dies ist das E-Mail-Login-Passwort, das im Passwortmenü in der Benutzeroberfläche angezeigt werden kann.

```python
import smtplib

from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


with smtplib.SMTP('localhost', 8025) as smtp:
    smtp.login("jwt", "Enter your JWT token password here")
    message = MIMEMultipart()
    message['From'] = "Me <me@awsl.uk>"
    message['To'] = "Admin <admin@awsl.uk>"
    message['Subject'] = "Test Subject"
    message.attach(MIMEText("Test Content", 'html'))
    smtp.sendmail("me@awsl.uk", "admin@awsl.uk", message.as_string())
```
