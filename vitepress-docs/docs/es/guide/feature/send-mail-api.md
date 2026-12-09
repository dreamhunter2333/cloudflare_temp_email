# API de envío de correo {#send-email-api}

## Envíe un correo electrónico a través de la API HTTP {#send-email-via-http-api}

La tabla a continuación enumera las API de envío de correos electrónicos comúnmente utilizadas:

| Endpoint | Autenticación | Caso de uso |
|----------|---------------|----------|
| `/api/send_mail` | `Authorization: Bearer <address_JWT>` encabezado | Llamadas internas, requiere autenticación con cookie / encabezado |
| `/external/api/send_mail` | Campo `token` en el cuerpo de la solicitud | Integración con sistemas externos, no se necesita autenticación de encabezado |
| `/user_api/address/:address_id/send_mail` | `x-user-token: <user_JWT>` encabezado | Usuarios autenticados enviando desde una de sus direcciones vinculadas |
| `/admin/send_mail_by_binding` | `x-admin-auth: <admin_password>` encabezado | El administrador envía a través de la asociación `SEND_MAIL`, con archivos adjuntos opcionales. |

::: tip ¿Qué es "Address JWT"?
La dirección JWT es el campo `jwt` que se devuelve al crear una dirección de correo electrónico a través de `/api/new_address` o `/admin/new_address`.
Puede verlo en el menú “Contraseña” de la interfaz de usuario frontend. **NO** es la variable de entorno `JWT_SECRET`, ni la contraseña de administrador.
:::

### Método 1: Autenticación de encabezado (`/api/send_mail`) {#method-1-header-authentication-api-send-mail}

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

### Método 2: Autenticación con token de cuerpo (`/external/api/send_mail`) {#method-2-body-token-authentication-external-api-send-mail}

Adecuado para llamadas de sistema externas, coloque la dirección JWT en el campo `token` del cuerpo de la solicitud:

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

### Método 3: JWT del usuario (`/user_api/address/:address_id/send_mail`) {#method-3-user-jwt-user-api-address-address-id-send-mail}

Obtenga `address_id` de la respuesta paginada `GET /user_api/bind_address`. El backend verifica que la dirección pertenezca al usuario actual; los clientes no pueden elegir una dirección de envío arbitraria.

Si el sitio permite el envío ilimitado para el rol del usuario actual a través de `NO_LIMIT_SEND_ROLE`, también envíe el `access_token` devuelto por `GET /user_api/settings`. La interfaz frontend gestiona este token automáticamente.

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

El mismo grupo de API de dirección de usuario también proporciona:

| Método | Endpoint | Descripción |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | Obtén la dirección y el saldo restante para enviar. |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | Solicitar acceso a la dirección |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=optional-address` | Lista los elementos enviados por el usuario actual, con opción de filtrar por dirección específica |
| `DELETE` | `/user_api/sendbox/:mail_id` | Eliminar un elemento enviado propiedad del usuario actual |

Todos los extremos requieren un JWT de usuario. Los extremos de dirección son verificados para asegurar que `address_id` esté vinculado al usuario actual, mientras que los extremos de artículo enviado a nivel de usuario solo devuelven o eliminan registros de las direcciones vinculadas al usuario. El token de acceso del usuario se utiliza únicamente para aplicar permisos de rol opcionales.

### Método 4: Administrador envía con archivos adjuntos mediante binding (`/admin/send_mail_by_binding`) {#method-4-admin-send-with-attachments-via-binding-admin-send-mail-by-binding}

Requiere la asociación `SEND_MAIL`. El cuerpo sigue la interfaz `send_email` de Cloudflare, por lo que puede establecer el nombre del remitente, `headers` (como `In-Reply-To`) y archivos adjuntos. El JSON no puede contener contenido binario: codifique cada archivo adjunto con base64 y marque el encabezado como `encoding: "base64"`; el Worker lo decodifica antes de enviarlo. Los archivos adjuntos sin marcas se pasan al enlace sin cambios.

Si se ha configurado una contraseña de acceso al sitio, envíe `x-custom-auth` junto con la contraseña del sitio, además de `x-admin-auth`.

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

## Envíe correos electrónicos mediante SMTP {#send-email-via-smtp}

Por favor, consulte primero [Configurar el proxy SMTP](./config-smtp-proxy.html).

Este es un ejemplo en `python` que utiliza la biblioteca `smtplib` para enviar correos electrónicos.

`JWT Token Password`: Esta es la contraseña de inicio de sesión por correo electrónico, que se puede ver en el menú de contraseñas en la interfaz de usuario.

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
