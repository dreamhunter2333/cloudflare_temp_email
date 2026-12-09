# Отправить электронную почту API {#send-email-api}

## Отправка электронной почты по HTTP API {#send-email-via-http-api}

В таблице ниже перечислены часто используемые API для отправки электронной почты:

| Конечная точка | аутентификация | Используйте |
|----------|---------------|----------|
| `/api/send_mail` | Заголовок `Authorization: Bearer <address_JWT>` | Внутренние звонки, требуется cookie / header auth |
| `/external/api/send_mail` | Поле `token` в корпусе запроса | Внешняя системная интеграция, не требуется заголовок |
| `/user_api/address/:address_id/send_mail` | Заголовок `x-user-token: <user_JWT>` | Зарегистрированные пользователи, отправляющие с одного из своих связанных адресов |
| `/admin/send_mail_by_binding` | Заголовок `x-admin-auth: <admin_password>` | Admin отправляет через привязку `SEND_MAIL` с дополнительными вложениями |

::: tip Что такое «адрес JWT»?
Адрес JWT - поле `jwt`, возвращаемое при создании адреса электронной почты через `/api/new_address` или `/admin/new_address`.
Вы можете просмотреть его в меню «Пароль» в интерфейсе интерфейса. **Нет.** тот `JWT_SECRET` переменной среды, а также паролем администратора.
:::

### Способ 1: Аутентификация заголовка (`/api/send_mail`) {#method-1-header-authentication-api-send-mail}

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

### Способ 2: Аутентификация токенов тела (`/external/api/send_mail`) {#method-2-body-token-authentication-external-api-send-mail}

Подходит для внешних системных вызовов, поместите Адрес JWT в поле `token` органа запроса:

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

### Способ 3: Пользователь JWT (`/user_api/address/:address_id/send_mail`) {#method-3-user-jwt-user-api-address-address-id-send-mail}

Получить `address_id` из заложенного ответа `GET /user_api/bind_address`. Бэкэнд проверяет, что адрес принадлежит текущему пользователю; клиенты не могут выбрать произвольный адрес отправителя.

Если сайт предоставляет неограниченную отправку роли текущего пользователя через `NO_LIMIT_SEND_ROLE`, также отправьте `access_token`, возвращенный `GET /user_api/settings`.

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

Такой же пользовательский адрес API предоставляет группа:

| метод | Конечная точка | Описание |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | Получите адрес и оставшийся баланс отправки |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | Запрос отправки доступа по адресу |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=optional-address` | Перечислите отправленные текущим пользователем элементы, необязательно отфильтрованные по связанному адресу |
| `DELETE` | `/user_api/sendbox/:mail_id` | Удалить один отправленный элемент, принадлежащий текущему пользователю |

Все конечные точки требуют пользователя JWT. Конечные точки, связанные с адресом, проверяют, что `address_id` связан с текущим пользователем, в то время как конечные точки отправленного объекта пользовательского уровня только возвращают или удаляют записи для связанных адресов пользователя. Токен доступа пользователя используется только для применения дополнительных разрешений на роль.

### Способ 4: Админ отправляет с вложениями через связывание (`/admin/send_mail_by_binding`) {#method-4-admin-send-with-attachments-via-binding-admin-send-mail-by-binding}

Требует, чтобы `SEND_MAIL` Тело следует за телом. Cloudflare `send_email` Для того, чтобы установить имя отправителя, `headers` (такие как `In-Reply-To`) и прикреплений. JSON не может нести двоичный контент: base64 кодирует каждое вложение и отмечает его `encoding: "base64"`; Worker Декодирует его перед отправкой. Немаркированные вложения передаются на связывание без изменений.

Если настроен пароль доступа к сайту, отправьте `x-custom-auth` с паролем сайта в дополнение к `x-admin-auth`.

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

## Отправка электронной почты через SMTP {#send-email-via-smtp}

Пожалуйста, сначала обратитесь к [конфигурировать SMTP Прокси](./config-smtp-proxy.html).

Это пример `python`, использующий библиотеку `smtplib` для отправки электронных писем.

`JWT Token Password`: Это пароль для входа в систему электронной почты, который можно просматривать в меню паролей в интерфейсе пользовательского интерфейса.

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
