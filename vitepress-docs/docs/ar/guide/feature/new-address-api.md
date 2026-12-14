# Create New Email Address API {#create-new-email-address-api}

::: warning ملاحظة: العنوان JWT vs User JWT
هذه الصفحة تصف **العنوان JWT**الذي يختلف عن **مستعمل JWT**:

- **العنوان JWT**: عُدت عند إنشاء صندوق بريد عبر `/api/new_address` أو `/admin/new_address`
  - Use `Authorization: Bearer <jwt>` header
  - الوصول إلى نقاط نهاية `/api/*` (البريد المقابل، حذف البريد، إلخ)

- **مستعمل JWT**: Obtained via `/user_api/login` أو `/user_api/register`
  - Use `x-user-token: <jwt>` header
  - الوصول `/user_api/*` نقاط نهاية (إدارة حساب المستعملين)

**لا تخلط بين هذين الاثنين JWT أنواع!**
:::

## Create Email Address via Admin API {#create-email-address-via-admin-api}

هذا هو مثال `python` باستخدام مكتبة `requests` لإرسال البريد الإلكتروني.

```python
import requests

res = requests.post(
    # Replace xxxx.xxxx with your worker domain
    "https://xxxx.xxxx/admin/new_address",
    json={
        # Enable prefix (True/False)
        "enablePrefix": True,
        "name": "<email_name>",
        "domain": "<email_domain>",
        # Optional: ISO 8601 string or epoch ms; omit or null for never expiring
        # "expiresAt": "2030-12-31T23:59:59Z",  # Replace with a future date when using expiry.
    },
    headers={
        'x-admin-auth': "<your_website_admin_password>",
        # "x-custom-auth": "<your_website_password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)

# Returns {"jwt": "<Jwt>", "address": "<email_address>", "address_id": 123}
print(res.json())
```

### الأسماء العشوائية والبادئات المخصصة

- أرسل `randomNameLength` عددًا صحيحًا من 1 إلى 30 بدلًا من `name`. يتكون الاسم المولّد من هذا العدد من الحروف اللاتينية الصغيرة. يعيد العامل المحاولة عند تكرار العنوان.
- اضبط `enablePrefix` على `true` وأرسل `customPrefix` لتجاوز بادئة الموقع لهذا الطلب. يُسمح بـ 1 إلى 34 حرفًا لاتينيًا أو رقمًا أو شرطة أو شرطة سفلية. تُزال المسافات الطرفية وتُحوَّل البادئة إلى أحرف صغيرة وتُلحق بالاسم مباشرةً.

### وقت انتهاء الصلاحية الاختياري (`expiresAt`) {#optional-expiration-time-expiresat}

تتحكم في هذه الميزة قيمة `ENABLE_ADDRESS_EXPIRY` (القيمة الافتراضية `false`):
- **ترقية قاعدة البيانات قبل التفعيل**: في عمليات النشر الحالية، رقِّ المخطط إلى `v0.0.11` على الأقل قبل ضبط `ENABLE_ADDRESS_EXPIRY = true`. استخدم **Admin → Quick Setup → Database → Migrate Database** أو `POST /admin/db_migration`. إذا لم يكن للإصدار سجل، افحص المخطط وأكمل ترقيات SQL الأقدم الناقصة أولًا. ملف `db/2026-11-18-address-expires-at.sql` يضيف حقل الانتهاء إلى مخطط `v0.0.10` فقط ولا يسجّل إصدارًا جديدًا للمخطط.
- **عند إيقاف الميزة**: تختفي إعدادات انتهاء الصلاحية وتتوقف عمليات التحقق والتنظيف دون حذف قيم `expires_at` المحفوظة. إذا مرّرت قيمة `expiresAt` غير `null` في هذه الحالة، يعيد هذا الفحص `403`.

عند ضبط `ENABLE_ADDRESS_EXPIRY = true`، تقبل النقطتان `/api/new_address` و`/admin/new_address` الحقل الاختياري `expiresAt`:
- احذف الحقل من الطلب أو مرّر `null` كي لا تنتهي صلاحية العنوان.
- `expiresAt`: أرسل وقتًا مستقبليًا على هيئة عدد المللي ثانية منذ بداية حقبة Unix، أو طابعًا زمنيًا بتنسيق ISO 8601 الموسّع مع منطقة زمنية (مثل `"2030-12-31T23:59:59Z"`). يُقبل أيضًا تنسيق قاعدة البيانات `YYYY-MM-DD HH:mm:ss` ويُفسَّر على أنه UTC. يجب أن يكون الوقت قبل `2100-01-01T00:00:00Z`. تحوّل واجهة الويب المدة المحددة إلى هذه القيمة عند الإرسال.
- فور انتهاء الصلاحية، يُرفض تسجيل الدخول إلى صندوق البريد والعمليات المصادَق عليها للعنوان. لا يمنع انتهاء الصلاحية وحده وصول البريد؛ يطبّق `blockReceiveUnknowAddressEmail` قواعد العناوين المجهولة بعد حذف العنوان في مهمة التنظيف.
- يُحذف فعليًا كل عنوان منتهي الصلاحية وبريده بدُفعات محدودة ضمن مهمة Cron المجدولة (`expiredAddress`). يجب تفعيل `[triggers]` و`crons` في `wrangler.toml`؛ الجدولة معطّلة افتراضيًا بالتعليق في `wrangler.toml.template`. يعتمد وقت الحذف الفعلي على موعد Cron وكمية الرسائل المتبقية.

### إنشاء عنوان بريد فرعي {#create-a-subdomain-mailbox-address}

إذا كان مجالك الأساسي مهيأ بالفعل في `DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES`،
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` is enabled ( it can also be toggled in the admin panel),
يمكن للمسدسات المتطورة أن تقبل الرؤوس الفرعية مباشرة:

```python
import requests

res = requests.post(
    "https://xxxx.xxxx/admin/new_address",
    json={
        "enablePrefix": True,
        "name": "project001",
        "domain": "team.example.com",
    },
    headers={
        'x-admin-auth': "<your_website_admin_password>",
        "Content-Type": "application/json"
    }
)
```

- إذا كان `example.com` هو مجال أساسي مسموح به، فإن `team.example.com` و `dev.team.example.com` يمكن أن يتطابقا بنجاح
- مجالات مثل `badexample.com` (ويل) **لا** يعامل على أنه `example.com`
- هذا مختلف عن `RANDOM_SUBDOMAIN_DOMAINS`ها هو المتصل **التحديد الصريح** الغواصة، بدلاً من النظام الذي يُولّدُ واحد عشوائي
- في الفريق المخصص، يمكن وضع هذا **البيئة المتغيرة/قوة التمكين/القوة**- الاختيار **التغير البيئي** يُوضّحُ الإلغاءَ ويَعُودُ إلى سلوكِ الإنهيارِ.

An explicit `false` in `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` disables this feature even when the Admin setting is enabled.

## Batch Create Random Username Email Addresses API Examp {#batch-create-random-username-email-addresses-api-example}

### Batch Create Email Addresses via Admin API {#batch-create-email-addresses-via-admin-api}

هذا هو مثال `python` باستخدام مكتبة `requests` لإرسال البريد الإلكتروني.

```python
import os
import requests
import random
import string
from concurrent.futures import ThreadPoolExecutor, as_completed


def generate_random_name():
    # Generate 5 lowercase letters
    letters1 = ''.join(random.choices(string.ascii_lowercase, k=5))
    # Generate 1-3 digits
    numbers = ''.join(random.choices(string.digits, k=random.randint(1, 3)))
    # Generate 1-3 lowercase letters
    letters2 = ''.join(random.choices(string.ascii_lowercase, k=random.randint(1, 3)))
    # Combine into final name
    return letters1 + numbers + letters2


def fetch_email_data(name):
    try:
        res = requests.post(
            "https://<worker_domain>/admin/new_address",
            json={
                "enablePrefix": True,
                "name": name,
                "domain": "<email_domain>",
            },
            headers={
                'x-admin-auth': "<your_website_admin_password>",
                # "x-custom-auth": "<your_website_password>", # If private site password is enabled
                "Content-Type": "application/json"
            }
        )

        if res.status_code == 200:
            response_data = res.json()
            email = response_data.get("address", "no address")
            jwt = response_data.get("jwt", "no jwt")
            return f"{email}----{jwt}\n"
        else:
            print(f"Request failed, status code: {res.status_code}")
            return None
    except requests.RequestException as e:
        print(f"Request error: {e}")
        return None


def generate_and_save_emails(num_emails, output_file):
    def open_private(path, flags):
        return os.open(path, flags, 0o600)

    with ThreadPoolExecutor(max_workers=30) as executor, open(output_file, 'x', encoding='utf-8', opener=open_private) as file:
        futures = [executor.submit(fetch_email_data, generate_random_name()) for _ in range(num_emails)]

        for future in as_completed(futures):
            result = future.result()
            if result:
                file.write(result)


# Choose a new filename for each run. Existing files are left intact.
generate_and_save_emails(10, 'email.txt')

```
