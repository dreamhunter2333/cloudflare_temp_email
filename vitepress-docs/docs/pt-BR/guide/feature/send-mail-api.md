# API de envio de e-mails {#send-email-api}

## Enviar e-mail via API HTTP {#send-email-via-http-api}

A tabela abaixo lista as APIs de envio de e-mails comumente usadas:

| Endpoint | Autenticação | Caso de Uso |
|----------|---------------|----------|
| `/api/send_mail` | `Authorization: Bearer <address_JWT>` cabeçalho | Chamadas internas, requer autenticação por cookie / cabeçalho |
| `/external/api/send_mail` | Campo `token` no corpo da requisição | Integração com sistemas externos, sem necessidade de autenticação no cabeçalho |
| `/user_api/address/:address_id/send_mail` | `x-user-token: <user_JWT>` cabeçalho | Usuários autenticados enviando de uma de suas endereços vinculados |
| `/admin/send_mail_by_binding` | `x-admin-auth: <admin_password>` cabeçalho | O administrador envia através do binding `SEND_MAIL`, com anexos opcionais |

::: tip O que é "Endereço JWT"?
O Endereço JWT é o campo `jwt` retornado ao criar um endereço de e-mail via `/api/new_address` ou `/admin/new_address`.
Você pode visualizá-lo no menu "Senha" na interface de usuário. **NÃO** é a variável de ambiente `JWT_SECRET`, nem a senha de administrador.
:::

### Método 1: Autenticação de Cabeçalho (`/api/send_mail`) {#method-1-header-authentication-api-send-mail}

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

### Método 2: Autenticação com Token de Corpo (`/external/api/send_mail`) {#method-2-body-token-authentication-external-api-send-mail}

Adequado para chamadas de sistema externas, coloque o Address JWT no campo `token` do corpo da solicitação:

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

### Método 3: JWT do usuário (`/user_api/address/:address_id/send_mail`) {#method-3-user-jwt-user-api-address-address-id-send-mail}

Obtenha `address_id` a partir da resposta paginada `GET /user_api/bind_address`. O backend verifica se o endereço pertence ao usuário atual; os clientes não podem escolher um endereço de remetente arbitrário.

Se o site permite envio ilimitado para o papel do usuário atual por meio de `NO_LIMIT_SEND_ROLE`, envie também o `access_token` retornado por `GET /user_api/settings`. A interface frontend lida com esse token automaticamente.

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

O mesmo grupo de API de endereço de usuário também fornece:

| Método | Endpoint | Descrição |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | Obtenha o endereço e o saldo restante para envio |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | Solicitar acesso ao endereço |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=optional-address` | Liste os itens enviados pelo usuário atual, opcionalmente filtrados por um endereço específico |
| `DELETE` | `/user_api/sendbox/:mail_id` | Excluir um item enviado pertencente ao usuário atual |

Todos os endpoints exigem um JWT de usuário. Os endpoints escopados por endereço verificam se `address_id` está associado ao usuário atual, enquanto os endpoints de itens enviados em nível de usuário retornam ou excluem registros apenas para os endereços associados ao usuário. O token de acesso do usuário é usado apenas para aplicar permissões de papel opcionais.

### Método 4: Administrador envia com anexos por meio de binding (`/admin/send_mail_by_binding`) {#method-4-admin-send-with-attachments-via-binding-admin-send-mail-by-binding}

Requer a binding `SEND_MAIL`. O corpo segue a binding `send_email` da Cloudflare, permitindo definir o nome do remetente, `headers` (como `In-Reply-To`) e anexos. JSON não pode transportar conteúdo binário: encode cada anexo com base64 e marque-o como `encoding: "base64"`; o Worker decodifica antes de enviar. Anexos sem marcação são passados para o binding inalterados.

Se a senha de acesso ao site estiver configurada, envie `x-custom-auth` com a senha do site, além de `x-admin-auth`.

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

## Enviar e-mail via SMTP {#send-email-via-smtp}

Por favor, consulte primeiro [Configurar Proxy SMTP](./config-smtp-proxy.html).

Este é um exemplo em `python` que utiliza a biblioteca `smtplib` para enviar e-mails.

`JWT Token Password`: Esta é a senha de login por e-mail, que pode ser visualizada no menu de senhas na interface de UI.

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
