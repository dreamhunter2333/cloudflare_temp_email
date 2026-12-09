# Envoyer un courriel API {#send-email-api}

## Envoyer un courriel via HTTP API {#send-email-via-http-api}

Le tableau ci-dessous énumère les API d'envoi d'emails couramment utilisées:

| Point d'arrivée | Authentification | Cas d'utilisation |
|----------|---------------|----------|
| `/api/send_mail` | En-tête `Authorization: Bearer <address_JWT>` | Appels internes, nécessite cookie / header auth |
| `/external/api/send_mail` | Champ `token` dans l'organisme de demande | Intégration externe du système, pas d'auth en-tête nécessaire |
| `/user_api/address/:address_id/send_mail` | En-tête `x-user-token: <user_JWT>` | Utilisateurs inscrits envoyant de l'une de leurs adresses liées |
| `/admin/send_mail_by_binding` | En-tête `x-admin-auth: <admin_password>` | Admin envoie par la liaison `SEND_MAIL`, avec des pièces jointes optionnelles |

::: tip Qu'est - ce que "Adresse JWT"?
L'adresse JWT est le champ `jwt` retourné lors de la création d'une adresse e-mail via `/api/new_address` ou `/admin/new_address` .
Vous pouvez le voir dans le menu "Mot de passe" dans l'interface utilisateur frontend. **PAS** des `JWT_SECRET` variable d'environnement, ni le mot de passe admin.
:::

### Méthode 1: Authentification de l'en-tête ( `/api/send_mail` ) {#method-1-header-authentication-api-send-mail}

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

### Méthode 2: Authentification des jetons du corps ( `/external/api/send_mail` ) {#method-2-body-token-authentication-external-api-send-mail}

Adapté aux appels externes du système, placez l'adresse JWT dans le champ `token` de l'organisme de demande:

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

### Méthode 3: Utilisateur JWT ( `/user_api/address/:address_id/send_mail` ) {#method-3-user-jwt-user-api-address-address-id-send-mail}

Obtenez `address_id` à partir de la réponse paginée `GET /user_api/bind_address`. Le moteur vérifie que l'adresse appartient à l'utilisateur actuel; les clients ne peuvent pas choisir une adresse d'expéditeur arbitraire.

Si le site accorde l'envoi illimité au rôle de l'utilisateur actuel par l'intermédiaire de `NO_LIMIT_SEND_ROLE` , envoyez également le `access_token` retourné par `GET /user_api/settings` . La façade gère ce jeton automatiquement.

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

Le même groupe d'adresses utilisateur API fournit également:

| Méthode | Point d'arrivée | Désignation des marchandises |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | Obtenir l'adresse et le solde de l'envoi |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | Demande d'accès pour l'adresse |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=optional-address` | Lister les éléments envoyés par l'utilisateur actuel, éventuellement filtrés par une adresse liée |
| `DELETE` | `/user_api/sendbox/:mail_id` | Supprimer un élément envoyé appartenant à l'utilisateur actuel |

Tous les paramètres nécessitent un Utilisateur JWT . Les paramètres d'affichage de l'adresse vérifient que `address_id` est lié à l'utilisateur actuel, tandis que les paramètres d'affichage de l'utilisateur ne renvoient ou suppriment que les enregistrements des adresses liées de l'utilisateur. Le jeton d'accès de l'utilisateur est utilisé uniquement pour appliquer des permissions de rôle optionnelles.

### Méthode 4: Admin envoyer avec les pièces jointes par liaison ( `/admin/send_mail_by_binding` ) {#method-4-admin-send-with-attachments-via-binding-admin-send-mail-by-binding}

Nécessite le `SEND_MAIL` L ' organe suit la procédure Cloudflare `send_email` liant, afin qu'il puisse définir le nom de l'expéditeur, `headers` (telles que `In-Reply-To`) et les pièces jointes. JSON ne peut pas porter de contenu binaire : base64-encoder chaque pièce jointe et le marquer `encoding: "base64"`; les Worker les décodages avant l'envoi. Les pièces jointes non marquées sont passées à la liaison inchangée.

Si un mot de passe d'accès au site est configuré, envoyez `x-custom-auth` avec le mot de passe du site en plus de `x-admin-auth` .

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

## Envoyer un courriel via SMTP {#send-email-via-smtp}

Veuillez d'abord vous référer à [Configurer SMTP Proxy](./config-smtp-proxy.html).

C'est un exemple de `python` utilisant la bibliothèque `smtplib` pour envoyer des courriels.

`JWT Token Password` : Il s'agit du mot de passe de connexion par courriel, qui peut être consulté dans le menu de mot de passe de l'interface de l'interface utilisateur.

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
