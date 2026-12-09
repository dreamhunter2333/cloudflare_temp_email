# 发送邮件 API

## 通过 HTTP API 发送邮件

下表列出常用发信 API：

| 端点 | 认证方式 | 适用场景 |
|------|---------|---------|
| `/api/send_mail` | `Authorization: Bearer <地址JWT>` header | 内部调用，需要先通过 cookie / header 鉴权 |
| `/external/api/send_mail` | 请求体中的 `token` 字段 | 外部系统集成，无需 header 鉴权 |
| `/user_api/address/:address_id/send_mail` | `x-user-token: <用户JWT>` header | 已登录用户使用自己的绑定邮箱发信 |
| `/admin/send_mail_by_binding` | `x-admin-auth: <管理员密码>` 请求头 | 管理员通过 `SEND_MAIL` 绑定发信，可附带附件 |

::: tip 什么是"地址 JWT"？
地址 JWT 是通过 `/api/new_address` 或 `/admin/new_address` 创建邮箱地址时返回的 `jwt` 字段。
你可以在前端 UI 的「密码」菜单中查看它。它**不是** `JWT_SECRET` 环境变量，也**不是** admin 密码。
:::

### 方式一：通过 Header 认证（`/api/send_mail`）

```python
import requests

send_body = {
    "from_name": "发件人名字",
    "to_name": "收件人名字",
    "to_mail": "收件人地址",
    "subject": "邮件主题",
    "is_html": False,  # 根据内容设置是否为 HTML
    "content": "<邮件内容：html 或者 文本>",
}

res = requests.post(
    "https://你的worker域名/api/send_mail",
    json=send_body, headers={
        "Authorization": "Bearer <ADDRESS_JWT>",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
        "Content-Type": "application/json"
    }
)
```

### 方式二：通过 Body Token 认证（`/external/api/send_mail`）

适合外部系统调用，将地址 JWT 放在请求体的 `token` 字段中：

```python
import requests

send_body = {
    "token": "<地址JWT>",
    "from_name": "发件人名字",
    "to_name": "收件人名字",
    "to_mail": "收件人地址",
    "subject": "邮件主题",
    "is_html": False,  # 根据内容设置是否为 HTML
    "content": "<邮件内容：html 或者 文本>",
}
res = requests.post(
    "https://你的worker域名/external/api/send_mail",
    json=send_body, headers={
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
        "Content-Type": "application/json"
    }
)
```

### 方式三：使用用户 JWT（`/user_api/address/:address_id/send_mail`）

`address_id` 可从分页接口 `GET /user_api/bind_address` 的结果中获取。后端会验证该地址属于当前用户，客户端不能自行指定发件邮箱。

如果站点通过 `NO_LIMIT_SEND_ROLE` 为当前用户角色配置了无限发信额度，还需要传入 `GET /user_api/settings` 返回的 `access_token`。前端会自动处理该令牌。

```python
import requests

send_body = {
    "from_name": "发件人名字",
    "to_name": "收件人名字",
    "to_mail": "收件人地址",
    "subject": "邮件主题",
    "is_html": False,
    "content": "邮件内容",
}

res = requests.post(
    "https://你的worker域名/user_api/address/123/send_mail",
    json=send_body,
    headers={
        "x-user-token": "<用户JWT>",
        # 'x-custom-auth': '<SITE_PASSWORD>',  # Only for password-protected sites.
        # "x-user-access-token": "<用户访问令牌>",  # 使用角色权限时需要
        "Content-Type": "application/json",
    },
)
```

同一组用户地址接口还包括：

| 方法 | 端点 | 说明 |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | 获取地址和剩余发信额度 |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | 为该地址申请发信权限 |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=可选地址` | 分页获取当前用户的发件箱，可按绑定地址过滤 |
| `DELETE` | `/user_api/sendbox/:mail_id` | 删除当前用户的一条发件记录 |

以上接口都需要用户 JWT。地址级接口验证 `address_id` 是否绑定到当前用户，用户级发件箱接口只返回或删除当前用户绑定地址的记录；用户访问令牌仅用于应用可选的角色权限。

### 方式四：管理员通过 binding 发送带附件的邮件（`/admin/send_mail_by_binding`）

需要绑定 `SEND_MAIL`。参数与 Cloudflare `send_email` binding 一致，可设置发件人名字、`headers`（如 `In-Reply-To`）和附件。JSON 无法携带二进制内容，附件请用 base64 编码并标记 `encoding: "base64"`，Worker 会先解码再发送；未标记的附件按原样交给 binding。

如果配置了站点访问密码，除了 `x-admin-auth`，还需要通过 `x-custom-auth` 请求头传入站点密码。

```python
import base64
from pathlib import Path

import requests

res = requests.post(
    "https://你的worker域名/admin/send_mail_by_binding",
    json={
        "from": {"email": "发件地址", "name": "发件人名字"},
        "to": "收件人地址",
        "subject": "邮件主题",
        "text": "邮件内容",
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
        "x-admin-auth": "<管理员密码>",
        # "x-custom-auth": "<站点访问密码>",  # 配置了站点密码时必填
    },
    timeout=30,
)
```

## 通过 SMTP 发送邮件

请先参考 [配置 SMTP 代理](./config-smtp-proxy.html)。

这是一个 `python` 的例子，使用 `smtplib` 库发送邮件。

`JWT令牌密码`: 即为邮箱登录密码，可以在 UI 界面中查看密码菜单中查看。

```python
import smtplib

from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


with smtplib.SMTP('localhost', 8025) as smtp:
    smtp.login("jwt", "此处填写你的JWT令牌密码")
    message = MIMEMultipart()
    message['From'] = "Me <me@awsl.uk>"
    message['To'] = "Admin <admin@awsl.uk>"
    message['Subject'] = "测试主题"
    message.attach(MIMEText("测试内容", 'html'))
    smtp.sendmail("me@awsl.uk", "admin@awsl.uk", message.as_string())
```
