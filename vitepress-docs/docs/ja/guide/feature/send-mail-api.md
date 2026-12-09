# メール送信 API {#send-email-api}

## HTTP APIを通じてメールを送信する {#send-email-via-http-api}

以下の表は、よく使われるメール送信APIをまとめたものです：

| エンドポイント | 認証 | ユースケース |
|----------|---------------|----------|
| `/api/send_mail` | `Authorization: Bearer <address_JWT>`ヘッダー | 内部呼び出しは、クッキー/ヘッダー認証が必要です |
| `/external/api/send_mail` | リクエストボディ内の`token`フィールド | 外部システム連携、ヘッダー認証は不要 |
| `/user_api/address/:address_id/send_mail` | `x-user-token: <user_JWT>`ヘッダー | ログイン済みユーザーが、割り当てられたアドレスのいずれかから送信する場合 |
| `/admin/send_mail_by_binding` | `x-admin-auth: <admin_password>`ヘッダー | 管理者は`SEND_MAIL`バインディングを通じて、オプションの添付ファイルを送信します |

::: tip 「Address JWT」とは何ですか？
アドレスJWTは、`/api/new_address`または `/admin/new_address`を通じてメールアドレスを作成する際に返される`jwt`フィールドです。
フロントエンドUIの「パスワード」メニューで表示できます。**免責事項**は`JWT_SECRET`環境変数、管理者パスワードです。
:::

### 方法1：ヘッダー認証（`/api/send_mail`） {#method-1-header-authentication-api-send-mail}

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

### 方法2：ボディトークン認証（`/external/api/send_mail`） {#method-2-body-token-authentication-external-api-send-mail}

外部システム呼び出しに適しています。Address JWTをリクエストボディの`token`フィールドに記載してください。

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

### 方法3：ユーザーによるJWT（`/user_api/address/:address_id/send_mail`） {#method-3-user-jwt-user-api-address-address-id-send-mail}

ページングされた `GET /user_api/bind_address` の応答から `address_id` を取得する。バックエンドは、そのアドレスが現在のユーザーに属するかを確認する。クライアントは任意の送信者アドレスを選ぶことはできない。

サイトが`NO_LIMIT_SEND_ROLE`を通じて現在のユーザーの役割に対して無制限の送信を許可している場合は、`GET /user_api/settings`から返される`access_token`も送信してください。フロントエンドはこのトークンを自動的に処理します。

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

同じユーザーアドレスAPIグループでは、以下も提供されています：

| メソッド | エンドポイント | 説明 |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | アドレスと残り送金残高を確認する |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | アドレスへのアクセスリクエストの送信 |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=optional-address` | 現在のユーザーが送信したアイテムを一覧表示。指定されたアドレスでフィルタリングも可能 |
| `DELETE` | `/user_api/sendbox/:mail_id` | 現在のユーザが所有する送信済みアイテムを1つ削除する |

すべてのエンドポイントではUser JWTが必要です。 アドレスを対象としたエンドポイントは、`address_id`が現在のユーザーに紐付けられているかを確認します。一方、ユーザーレベルの送信アイテムエンドポイントは、ユーザーが紐付けているアドレスに関する記録のみを返したり削除したりします。 ユーザーアクセストークンは、オプションのロール権限を適用するためにのみ使用されます。

### 方法4：バインドを利用した添付ファイル付きの管理者送信（`/admin/send_mail_by_binding`） {#method-4-admin-send-with-attachments-via-binding-admin-send-mail-by-binding}

`SEND_MAIL`バインディングが必要です。 ボディはCloudflareの`send_email`バインディングに従っているため、送信者名、`headers`（`In-Reply-To`など）や添付ファイルを設定できます。 JSONではバイナリコンテンツを含めることはできません。各添付ファイルをbase64エンコードし、`encoding: "base64"`とマークしてください。Workerは送信前にそれをデコードします。 マークのない添付ファイルは、変更なくバインディングに渡されます。

サイトアクセスパスワードが設定されている場合は、`x-admin-auth`に加えてサイトパスワードを含む`x-custom-auth`を送信してください。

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

## SMTPを利用してメールを送信する {#send-email-via-smtp}

まず [SMTPプロキシの設定](./config-smtp-proxy.html)を参照してください。

これは、`smtplib`ライブラリを使用してメールを送信する`python`の例です。

`JWT Token Password`: これは、UIインターフェイスのパスワードメニューで見ることができる電子メールのログインパスワードです。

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
