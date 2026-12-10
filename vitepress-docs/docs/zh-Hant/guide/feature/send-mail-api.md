# 傳送郵件 API

## 透過 HTTP API 傳送郵件

下表列出常用發信 API：

| 端點 | 認證方式 | 適用場景 |
|------|---------|---------|
| `/api/send_mail` | `Authorization: Bearer <地址JWT>` header | 內部呼叫，需要先透過 cookie / header 鑑權 |
| `/external/api/send_mail` | 請求體中的 `token` 欄位 | 外部系統整合，無需 header 鑑權 |
| `/user_api/address/:address_id/send_mail` | `x-user-token: <用户JWT>` header | 已登入使用者使用自己的繫結郵箱發信 |
| `/admin/send_mail_by_binding` | `x-admin-auth: <管理员密码>` 請求頭 | 管理員透過 `SEND_MAIL` 繫結發信，可附帶附件 |

::: tip 什麼是"地址 JWT"？
地址 JWT 是透過 `/api/new_address` 或 `/admin/new_address` 建立郵箱地址時返回的 `jwt` 欄位。
你可以在前端 UI 的「密碼」選單中檢視它。它**不是** `JWT_SECRET` 環境變數，也**不是** admin 密碼。
:::

### 方式一：透過 Header 認證（`/api/send_mail`）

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

### 方式二：透過 Body Token 認證（`/external/api/send_mail`）

適合外部系統呼叫，將地址 JWT 放在請求體的 `token` 欄位中：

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

### 方式三：使用使用者 JWT（`/user_api/address/:address_id/send_mail`）

`address_id` 可從分頁介面 `GET /user_api/bind_address` 的結果中獲取。後端會驗證該地址屬於當前使用者，客戶端不能自行指定發件郵箱。

如果站點透過 `NO_LIMIT_SEND_ROLE` 為當前使用者角色配置了無限發信額度，還需要傳入 `GET /user_api/settings` 返回的 `access_token`。前端會自動處理該令牌。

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

同一組使用者地址介面還包括：

| 方法 | 端點 | 說明 |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | 獲取地址和剩餘發信額度 |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | 為該地址申請發信許可權 |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=可选地址` | 分頁獲取當前使用者的發件箱，可按繫結地址過濾 |
| `DELETE` | `/user_api/sendbox/:mail_id` | 刪除當前使用者的一條發件記錄 |

以上介面都需要使用者 JWT。地址級介面驗證 `address_id` 是否繫結到當前使用者，使用者級發件箱介面只返回或刪除當前使用者繫結地址的記錄；使用者訪問令牌僅用於應用可選的角色許可權。

### 方式四：管理員透過 binding 傳送帶附件的郵件（`/admin/send_mail_by_binding`）

需要繫結 `SEND_MAIL`。引數與 Cloudflare `send_email` binding 一致，可設定發件人名字、`headers`（如 `In-Reply-To`）和附件。JSON 無法攜帶二進位制內容，附件請用 base64 編碼並標記 `encoding: "base64"`，Worker 會先解碼再傳送；未標記的附件按原樣交給 binding。

如果配置了站點訪問密碼，除了 `x-admin-auth`，還需要透過 `x-custom-auth` 請求頭傳入站點密碼。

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

## 透過 SMTP 傳送郵件

請先參考 [配置 SMTP 代理](./config-smtp-proxy.html)。

這是一個 `python` 的例子，使用 `smtplib` 庫傳送郵件。

`JWT令牌密码`: 即為郵箱登入密碼，可以在 UI 介面中檢視密碼選單中檢視。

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
