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
        # "expiresAt": "2026-12-31T23:59:59Z",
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

### وقت الاستكشاف الاختياري (`expiresAt`) {#optional-expiration-time-expiresat}

وهذه السمة تخضع لسيطرة `ENABLE_ADDRESS_EXPIRY` (default `false`):
- **Migrate before Enabling**: عمليات النشر الحالية يجب أن تجري `v0.0.11` هجرة قاعدة البيانات`Admin -> Quick Setup -> Database -> Migrate Database`, `POST /admin/db_migration`أو `db/2026-11-18-address-expires-at.sql`) **من قبل** وضع `ENABLE_ADDRESS_EXPIRY = true`- بالنسبة لقاعدة بيانات قائمة لا يوجد بها سجل صيغي، تحقق من شيمتها الفعلية وتطبق المفقود الأكبر سنا SQL رقائق قبل تشغيل `POST /admin/db_migration`تطبيق الهجرة الكاملة لك Worker إطلاق سراحه قبل الإنهاء SQL ملف `db/2026-11-18-address-expires-at.sql` هو فقط رقعة الإنهاء `v0.0.10` ولا تسجل نسخة جديدة من الكيماويات.
- **منظمة &quot; بيفايور &quot; للمعوقين**عندما `ENABLE_ADDRESS_EXPIRY` هو `false` (العجز)، مراقبة الإنهاء المُخفّفة، وفحص الإنهاء والتنظيف مُمَوَّد (دون أن يُحْطَم أيّ مُنقذ سابقاً) `expires_at` القيم، والتجاوزات غير القائمة `expiresAt` يُرجع خطأ ()`403`بدلاً من إنشاء صندوق بريد دائم بصمت

وعندما تقبل شركة `ENABLE_ADDRESS_EXPIRY = true`، تقبل كل من شركة `/api/new_address` و `/admin/new_address` المجال الاختياري للشركة `expiresAt`:
- Omit or pass `null` (default) so the address never expires.
- `expiresAt`: Pass future Unix epoch milliseconds or an ISO 8601 timestamp with a time zone (e.g. `"2026-12-31T23:59:59Z"`) and the database format `YYYY-MM-DD HH:mm:ss` is also accepted as UTC. The deadline must be before `2100-01-01T00:00:00Z`. The web UI converts duration presets to this field at submission.
- وبعد انتهاء مدة صلاحية الصندوق المشترك للتوثيق/اللوائح وإجراءات مستخدمي الملابس الواحدة يرفضون الدخول فورا. `blockReceiveUnknowAddressEmail` حتى يزيل التنظيف العنوان
- الحذف الفعلي للعناوين التي انتهت صلاحيتها و البريد الذي يرسلونها يحدث في الخفافيش المحصورة خلال فترة القرون المقررة (الخط الزمني المقرر)`expiredAddress`عندما `[triggers]` `crons` مُمكّن من ذلك `wrangler.toml` (يتبعه التخلف عن الدفع) `wrangler.toml.template`توقيت الإزاله الدقيق يعتمد على جدول مواعيدك و التقدم المتأخر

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
