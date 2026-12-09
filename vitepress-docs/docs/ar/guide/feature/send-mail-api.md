# إرسال Email API {#send-email-api}

## إرسال Email عبر HTTP API {#send-email-via-http-api}

الجدول الوارد أدناه يُستخدم عادة البريد الإلكتروني المرسل إلى مراكز الإعلام:

| نقطة النهاية | التوثيق | الحالة |
|----------|---------------|----------|
| `/api/send_mail` | رئيس شركة `Authorization: Bearer <address_JWT>` | المكالمات الداخلية تتطلب كوكي/رئيس |
| `/external/api/send_mail` | `token` ميدان الطلب | تكامل النظام الخارجي، لا حاجة إلى أي رئيس |
| `/user_api/address/:address_id/send_mail` | رئيس شركة `x-user-token: <user_JWT>` | مستعملو الموقع يرسلون من أحد عناوينهم |
| `/admin/send_mail_by_binding` | رئيس شركة `x-admin-auth: <admin_password>` | يرسل أمين من خلال `SEND_MAIL` الملزمة، مع ملحقات اختيارية |

::: tip ما هو "إيدي" ؟ JWT"?
The Address JWT is the `jwt` field returned when creating an email address via `/api/new_address` or `/admin/new_address`.
يمكنك رؤيتها في قائمة "الكلمات" في مكتب التحقيقات الفدرالي. **لا** الـ `JWT_SECRET` تغير البيئة، ولا كلمة السر الخاصة.
:::

### المنهجية 1: التوثيق الرأسي (`/api/send_mail`) {#method-1-header-authentication-api-send-mail}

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

### المنهجية 2: الجسد المثبط (`/external/api/send_mail`) {#method-2-body-token-authentication-external-api-send-mail}

مناسبة لمكالمات النظام الخارجي، وضع العنوان JWT في ميدان `token` لهيئة الطلب:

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

### Method 3: User JWT (`/user_api/address/:address_id/send_mail`) {#method-3-user-jwt-user-api-address-address-id-send-mail}

Obtain `address_id` from the paginated `GET /user_api/bind_address` response. The backend verifies that the address belong to the current user; clients cannot choose an arbitrary sender address.

إذا منح الموقع إرسال غير محدود لدور المستخدم الحالي خلال `NO_LIMIT_SEND_ROLE`وأرسل أيضاً `access_token` أعيدت `GET /user_api/settings`المُقدمة تتعامل مع هذا الأمر تلقائياً.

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

كما تنص نفس المجموعة من مجموعة &quot; API &quot; على ما يلي:

| المنهجية | نقطة النهاية | الوصف |
| --- | --- | --- |
| `GET` | `/user_api/address/:address_id/settings` | احصل على العنوان وتبقى رصيد ارسال |
| `POST` | `/user_api/address/:address_id/request_send_mail_access` | طلب إرسال العنوان |
| `GET` | `/user_api/sendbox?limit=20&offset=0&address=optional-address` | قائمة بأصناف المستعمل الحالي التي أرسلها، ممزقة بشكل اختياري بواسطة عنوان ملزم |
| `DELETE` | `/user_api/sendbox/:mail_id` | يحذف بند مرسل يملكه المستخدم الحالي |

كل النقاط النهائية تتطلب مستعملاً من طراز JWT نقاط النهاية المجهولة تتأكد من أن `address_id` متجهة إلى المستعمل الحالي بينما نقاط النهاية على مستوى المستخدم تعود أو تحذف السجلات للعناوين المتجهة للمستعملين فقط

### Method 4: Admin send with attacheds via binding ( `/admin/send_mail_by_binding`) {#method-4-admin-send-with-attachments-via-binding-admin-send-mail-by-binding}

يتطلب `SEND_MAIL` الملزمة، الهيئة تتبع Cloudflare `send_email` مُلزمة، حتى يُمكنها تحديد اسم المرسل `headers` (مثل) `In-Reply-To`و ملحقات JSON لا يمكن أن يحمل محتوى ثنائي: المادة 64 من القانون الأساسي لكل ملحق وعلامة عليه `encoding: "base64"`; Worker يفصلها قبل إرسالها، وتُنقل الملحقات غير المخصصة إلى الملزمة دون تغيير.

إذا تم تشكيل كلمة المرور في الموقع، أرسل `x-custom-auth` مع كلمة المرور في الموقع بالإضافة إلى `x-admin-auth`.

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

## إرسال Email عبر SMTP {#send-email-via-smtp}

يرجى الإشارة أولا إلى [الثقة SMTP Proxy](./config-smtp-proxy.html).

هذا هو مثال `python` باستخدام مكتبة `smtplib` لإرسال البريد الإلكتروني.

`JWT Token Password`: استخدم JWT الخاص بعنوان صندوق البريد، والذي يمكنك نسخه من بيانات اعتماد العنوان في الواجهة. لا تستخدم كلمة مرور تسجيل الدخول إلى الصندوق بدلًا منه.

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
