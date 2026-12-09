# Invia e-mail API {#send-email-api}

## Invia email tramite HTTP API {#send-email-via-http-api}

La tabella qui sotto elenca le API di invio e-mail comunemente usate:

| Punto di arrivo | Autenticazione | Utilizzare il caso |
|----------|---------------|----------|
| `/api/send_mail` | Intestazione `Authorization: Bearer <address_JWT>` | Chiamate interne, richiede cookie / intestazione auth |
| `/external/api/send_mail` | Campo `token` nel corpo di richiesta | Integrazione esterna del sistema, non necessita di intestazione |
| `/user_api/address/:address_id/send_mail` | Intestazione `x-user-token: <user_JWT>` | Utenti firmati che inviano da uno dei loro indirizzi |
| `/admin/send_mail_by_binding` | Intestazione `x-admin-auth: <admin_password>` | Admin invia attraverso il binding `SEND_MAIL`, con allegati opzionali |

::: tip Cos'è "Indirizzo JWT "?
L'indirizzo JWT è il campo `jwt` restituito quando si crea un indirizzo e-mail tramite `/api/new_address` o `/admin/new_address` .
È possibile visualizzarlo nel menu "Password" nel frontend UI. **N.** il `JWT_SECRET` ambiente variabile, né la password di amministratore.
:::

### Metodo 1: Autenticazione dell'intestazione ( `/api/send_mail`) {#method-1-header-authentication-api-send-mail}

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

### Metodo 2: Autenticazione del token del corpo ( `/external/api/send_mail`) {#method-2-body-token-authentication-external-api-send-mail}

Adatto per chiamate di sistema esterne, posizionare l'indirizzo JWT nel campo `token` del corpo di richiesta:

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

### Metodo 3: Utente JWT ( `/user_api/address/:address_id/send_mail`) {#method-3-user-jwt-user-api-address-address-id-send-mail}

Ottenere `address_id` dalla risposta paginata `GET /user_api/bind_address`. Il backend verifica che l'indirizzo appartiene all'utente corrente; i client non possono scegliere un indirizzo di mittente arbitrario.

Se il sito concede l'invio illimitato al ruolo dell'utente corrente tramite `NO_LIMIT_SEND_ROLE`, invia anche la `access_token` restituita da `GET /user_api/settings` . Il frontend gestisce automaticamente questo token.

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

Lo stesso gruppo di indirizzi utente API fornisce anche:

| Metodo | Punto di arrivo | Designazione |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | Ottieni l'indirizzo e resta il saldo di invio |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | Richiedi l'accesso per l'indirizzo |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=optional-address` | Elenca gli elementi inviati dall'utente corrente, eventualmente filtrati da un indirizzo limitato |
| `DELETE` | `/user_api/sendbox/:mail_id` | Eliminare un elemento inviato di proprietà dell'utente corrente |

Tutti gli endpoint richiedono un utente JWT . Gli endpoint contrassegnati dagli indirizzi verificano che `address_id` è legato all'utente corrente, mentre gli endpoint inviati a livello utente restituiscono o eliminano solo i record per gli indirizzi legati all'utente.

### Metodo 4: Invio di Admin con allegati tramite binding ( `/admin/send_mail_by_binding` ) {#method-4-admin-send-with-attachments-via-binding-admin-send-mail-by-binding}

Richiede il `SEND_MAIL` legante. Il corpo segue Cloudflare `send_email` vincolante, in modo da poter impostare il nome del mittente, `headers` (come ad esempio) `In-Reply-To`) e gli allegati. JSON non può portare contenuto binario: base64-encode ogni allegato e contrassegnarlo `encoding: "base64"`; Worker decodifica prima dell'invio. Gli allegati non contrassegnati sono passati al binding invariato.

Se viene configurata una password di accesso al sito, inviare `x-custom-auth` con la password del sito oltre a `x-admin-auth` .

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

## Invia email tramite SMTP {#send-email-via-smtp}

Si prega di fare riferimento al [Configurazione SMTP Prixi](./config-smtp-proxy.html).

Questo è un esempio `python` che utilizza la libreria `smtplib` per inviare e-mail.

`JWT Token Password`: Questa è la password di accesso e-mail, che può essere visualizzata nel menu password nell'interfaccia UI.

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
