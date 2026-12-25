# Mail API {#mail-api}

## Mailbox Password JWT Validation and Renewal {#mailbox-password-jwt-validation-and-renewal}

قبول وثائق تفويض البريد وجلسات كلمة السر التي تتضمن وثائق تفويض البريد القديمة `type: "address_password_login"`, `address`, `address_id`, `iat`و `exp`التحقق من التوقيعات والهوية البريدية، ويشترط أن تكون جلسات كلمة السر غير مكتملة، وأن تصدر في موعد لا يتجاوز الوقت الحالي، وأن تكون صالحة لمدة لا تزيد على 30 يوما.

- وتحتفظ أجهزة البريد الآلي بقاعدة بيانات `Authorization: Bearer <jwt>` دون نقل قاعدة بيانات.
- `GET /api/settings` العائدات `address`, `new_address_token`و(بوليان) `enableMailProcessing`مما يدل على أن صندوق البريد يمكن أن يستخدم خدمة الموقع JWT مع بقاء أقل من سبعة أيام، يتلقى رمزا جديدا لمدة 30 يوما؛ وإلا `new_address_token` هو `null`- لا تجدد وثائق التفويض المتعلقة بالإرث، ولا بد من تسجيل الجلسات التي انتهت صلاحيتها مرة أخرى.
- `GET /api/send_balance` يعيد `address`, `send_balance`. حقول اختيارية (`send_access_status`, `can_claim_send_balance`).
- لا تستبدل الرمز الحالي إلا إذا كانت قيمة `new_address_token` غير `null`. إذا كانت `null`، فاستمر في استخدام الرمز الحالي.

عملاء الشبكة يستكملون فقط JWT من إحدى البيئات الناجحة، يحتفظ المخبأ المحلي بالسلاسل المكسورة وسلوكه القائم والملزم، دون استبدال أو تفككات تاريخية، ويستلزم التحول إلى دورة مخبأة انتهت صلاحيتها قطع الأشجار مرة أخرى. JWT الزينة هي فقط لصناديق البريد، وقطع الخشب، وعرض التكسينات؛ والإذن يبقى في الخلف.

عند ضبط `ENABLE_ADDRESS_PASSWORD=true` و`ADDRESS_PASSWORD_LOGIN_ONLY=true` معًا، يصدر تسجيل الدخول بكلمة المرور وإنشاء صندوق بريد والوصول المصرّح به للمستخدم أو المسؤول أو Telegram رموز JWT لجلسات مدتها 30 يومًا. تتيح هذه الرموز استخدام API لصندوق البريد، ويمكن تجديدها من الإعدادات عندما يتبقى أقل من سبعة أيام. عند ضبط `ENABLE_ADDRESS_PASSWORD=false`، يفشل الدخول بكلمة المرور برمز HTTP 403. وإذا كانت كلمات المرور مفعّلة مع ضبط `ADDRESS_PASSWORD_LOGIN_ONLY=false`، يصدر الدخول بكلمة المرور بيانات الاعتماد القديمة. ويصدر إنشاء الصندوق ونقاط الدخول المصرّح بها الأخرى بيانات الاعتماد القديمة عندما لا يعمل وضع كلمة المرور فقط. تبقى الجلسات الصالحة السابقة قابلة للاستخدام والتجديد، وتظل بيانات الاعتماد القديمة وروابط الدخول بها والوصول المباشر إلى API متوافقة. لا تستبدل تطبيقات API رمزها الحالي إلا إذا لم تكن قيمة `new_address_token` فارغة. لا يؤدي تغيير كلمة مرور الصندوق إلى إلغاء رموز JWT الصادرة. ما دامت الجلسة تُجدد قبل انتهاء صلاحيتها، فلا موعد انتهاء نهائي ثابت لها.

وتحتفظ وحدة التفتيش المشتركة بإمكانية الوصول إلى الاجتماعات وتظهر فترة الانهيار المكسور، وتحتفظ وصلات الشعار الآلي ورموز الأشعة السينية باستخدام تلك اللفظة في نفس الوقت، وتخفي طريقة السر وحدها محتويات الإبداع القديمة، وتفاصيل الاتصال، وخيارات تحويل صندوق البريد القديمة، ويحتفظ جدول الإدارة بسجلات الكيماويات القديمة لإزالتها يدوياً ويخفي عمل التبديل الخاص بها، ويظهر المختار ما يُعرف من إرث البريد الحالي.

وتحتفظ شركة Telegram بعلاماتها الداخلية الدائمة الملزمة، ولا يُتجاهل هذا الكسب إلا بالنسبة للملزمات التاريخية المخزنة التي تُقرأ بعد التصديق على شركة Telegram، ولا تزال هوية التوقيع والبريد مدققة، وتحتاج الملزمات الجديدة إلى التوثيق العادي لصناديق البريد.

## Viewing Emails via Mail API {#viewing-emails-via-mail-api}

هذا هو مثال `python` باستخدام مكتبة `requests` لرؤية البريد الإلكتروني.

```python
import requests

limit = 10
offset = 0
res = requests.get(
    f"https://<your-worker-address>/api/mails?limit={limit}&offset={offset}",
    headers={
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)
```

**ملاحظة**: `/api/mails` يعود بيانات خام RFC822 حسب التصميم (على سبيل المثال) `source`/`raw`ولا تضمن حقول مقسمة مثل `subject`, `text`أو `html`- تطهير المصدر الخام من جانب العملاء (على سبيل المثال مع) `mail-parser-wasm` أو `postal-mime`إذا كنت بحاجة لمحتوى الرسائل قابل للقراءة

للاستعلام الدوري، استخدم `GET /api/mails?limit=20&offset=0&pagination=simple`. يُرجع `results` ما يصل إلى `limit` رسالة بدون حساب العدد الإجمالي، ويشير `hasMore` إلى وجود صفحة تالية. احذف `pagination` لاستلام حقل `count` المعتاد.

تعرض القوائم رسائل صندوق الوارد افتراضيًا. لعرض البريد العشوائي، استخدم `GET /api/mails?limit=20&offset=0&folder=junk`. تدعم المسارات `/api/parsed_mails`، `/user_api/mails`، `/admin/mails` و`/admin/mails_unknow` أيضًا المعامل `folder=junk`. تبقى أذونات الوصول والحذف كما هي. بعد الترحيل، تكون قيمة `is_junk` هي `1` للبريد العشوائي و`0` لصندوق الوارد.

[إعدادات تصفح صفحات صندوق الوارد على الويب](./mailbox#appearance-and-reading-layout)

## Summarize or translate an email {#summarize-or-translate-an-email}

أرسل صندوق البريد JWT مع أي من الطلبين أدناه `enableMailProcessing` في `GET /api/settings` للتوافر والتوافر `enableMailProcessingReadFromServer` من أجل طريقة المصدر، من خلال إرسال الفشل JSON `{ "subject": "...", "text": "..." }`; Worker يفحص ملكية البريد دون قراءة أو تطابق الأصل.

- `POST /api/mails/:mail_id/summarize` Returns `{ "text": "..." }`.
- يعيد `POST /api/mails/:mail_id/translate` القيمة `{ "subject": "...", "text": "..." }`. يقبل `targetLanguage` الاختياري الرموز `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. إذا لم تحدده، تُستخدم اللغة في `x-lang`.

For HTML الترجمة التحريرية في طريقة عمل العملاء، إرسال `html` بدلاً من `text`عندما يُمكن قراءة الخادم، أرسل `{}` للملخصات أو `{ "format": "html" }` الترجمة التحريرية )الاستعمال( `"text"` لترجمة الجزء الخاص بالمصدر العادي فقط Worker يقرأ البريد الإلكتروني المخزن ويتجاهل موضوع العميل وجسده `html` أو `text` الميدان: HTML الطلب يعود `text` إذا كان البريد الإلكتروني المخزن لا يوجد HTML جزء من ذلك، يقوم المصفوف بتطبيق مرشحات الأمان البريدية المعتادة دون مقارنة التصميم أو الروابط مع الأصلي. **العرض الأصلي** للتراجع.

النتائج ليست مخبأة أو مستمرة)٦(. [الموقع AI الخدمة](./ai-extract#mail-processing).

الحد الأقصى المشترك لمخرجات التلخيص والترجمة هو 8192 رمزًا. مهلة طلب المتصفح ومهلة طلب Worker إلى نموذج خارجي هي 120 ثانية لكل منهما. لم يتغير حدّ المدخلات.

## Admin Mail API {#admin-mail-api}

تصفية `address`

```python
import requests

url = "https://<your-worker-address>/admin/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**ملاحظة**: `/admin/mails` يعقب نفس التصميم `/api/mails`: يعود خام مخزن MIME البيانات، إذا كنت بحاجة إلى موضوع/جسد قابل للقراءة، جهز المحتوى الخام على جانب العملاء.

**ملاحظة**: تصفية الكلمات الرئيسية قد أزيلت من الخلفية APIإذا كنت بحاجة إلى تصفية البريد الإلكتروني بالمحتوى، يرجى استخدام مدخلات مرشحة الجبهة في UI، الذي يرشّح الصفحة المعروضة حاليا.

## Mail Read Status API {#mail-read-status-api}

(ج) البريد التاريخي (`ENABLE_MAIL_READ_STATUS`) ويعالج على النحو التالي: (`is_unread = NULL`)، البريد الجديد (`is_unread = 1`)، وفتح البريد غير الجاهز من قائمة البريد على شبكة الإنترنت، كما يلي نصه:

- `PATCH /api/mails/:id/read`: حدد بريدا واحدا من عنوانه الحالي؛ واستخدام `{ "isUnread": true }` لغير قراءته أو `{ "isUnread": false }` للقراءة

## Admin Get Mail API {#admin-get-mail-api}

أحضر بريداً واحداً بواسطة بطاقة بريد بدون صندوق بريد JWT- التحقّق مع `x-admin-auth`.
ويطابق الرد بنداً واحداً أعادته شركة `/admin/mails`: المحتوى الخام المضغط على الزبيب مكتظاً في `raw`، ويستبعد `raw_blob`.

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers)

print(response.json())
```

## Admin Delete Mail API {#admin-delete-mail-api}

تحذف رسالة واحدة بواسطة هويّة بريدية

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## العنوان: API {#admin-delete-address-api}

يحذف عنوان بريد إلكتروني عن طريق عنوان الهوية (يحذف أيضا الرسائل المرتبطة بها، وتصاريح المرسلين، وملزمات المستعملين).

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/delete_address/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Admin Clear Inbox API {#admin-clear-inbox-api}

يفرغ صندوق الوارد للعنوان المحدد بمعرّفه ويحتفظ برسائل البريد العشوائي.

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_inbox/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## البنود المحددة بوضوح API {#admin-clear-sent-items-api}

نظفوا جميع البريدات المرسلة من أجل عنوان بواسطة هويّة العنوان

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_sent_items/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## مستعمل البريد API {#user-mail-api}

::: warning ملاحظة: مستخدم JWT ضد عنوان JWT
تستخدم هذه الواجهات **JWT للمستخدم** (يحصل عليه بعد التسجيل عبر `/user_api/login`) في الرأس `x-user-token`. يتطلب ربط عنوان تقديم JWT خاصًا بذلك العنوان في الطلب نفسه أيضًا.

**لا تخلط مع العنوان JWT**:
- استخدامات JWT `Authorization: Bearer <jwt>` للوصول إلى نقاط نهاية `/api/*`
- يستخدم المستعمل JWT `x-user-token: <jwt>` للوصول إلى نقطة النهاية `/user_api/*`
:::

### ربط عنوان البريد الإلكتروني بحساب المستعمل {#bind-an-email-address-to-a-user-account}

يربط صندوق بريدي قائم بحساب المستخدم الموجود حاليا بحيث يمكن إدارته في مركز المستعملين. Telegram الملزمات، انظر [Telegram Bot](./telegram.md#per-user-mail-push).

`POST /user_api/bind_address` يتطلب كلا الوثيقتين:

| Header | القيمة |
| --- | --- |
| `x-user-token` | مستعمل الحساب الحالي JWT من حقل `jwt` عاد من قبل `POST /user_api/login` |
| `Authorization` | `Bearer <Address-JWT>`باستخدام `jwt` عندما عادت [إنشاء صندوق بريد](./new-address-api.md) أو العنوان JWT تم الحصول عليها بعد تسجيل صندوق البريد |

ولا حاجة إلى أي هيئة طلب، فالهويات التي ينتمي إليها المستعملون وصناديق البريد تأتي من هاتين المؤسستين؛ `user_id`, `address_id`ولا يمكن توفير عناوين البريد الإلكتروني من خلال هيئة الطلب. `x-custom-auth` إذا كان الموقع يتطلب كلمة مرور

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/bind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"success": True}
```

ويعود النجاح إلى `{"success": true}`؛ ويخلف أيضا العنوان نفسه إلى نفس المستخدم، كما أن عنوانا مرتبطا بالفعل بمستعمل آخر أو مستخدم بلغ حد العنوان 400 نسخة.

### قائمة أسماء المباني {#bound-address-list}

وتستخدم شركة `GET /user_api/bind_address` تمهيد جانب الخادم وتقبل بارامترات الاستفسار هذه:

وتعيد الطلبات التي لا تتضمن معايير تمهيد الصفحة الأولى من القائمة، ولا يُدعم الاطلاع على جميع العناوين الملزمة في أحد الطلبات.

| البارامترات | التقصير | الوصف |
| --- | --- | --- |
| `limit` | `20` | حجم الصفحة من 1 إلى 100 |
| `offset` | `0` | التعويض عن الهبات |
| `query` | فارغة | عنوان البريد الإلكتروني الاختياري هو مرشّح الكلمات الرئيسية لعناوين المستخدمين الحاليين، على الأكثر 100 شخص، بدون `%` أو `_` (الاستفسار غير قابل للتردد 400) |

تحتوي `results` على عناصر الصفحة الحالية فقط. يُحسب الإجمالي بعد التصفية عند `offset=0` فقط؛ تُعيد الصفحات اللاحقة `count: 0`، لذا احتفظ بالإجمالي من الصفحة الأولى.

```python
import requests

url = "https://<your-worker-address>/user_api/bind_address"
headers = {
    "x-user-token": "<your-user-JWT-token>",
}
querystring = {
    "limit": "20",
    "offset": "0",
}
response = requests.get(url, headers=headers, params=querystring)
print(response.json())
```

### الحصول على عنوان JWT ل Bound Mailbox {#get-an-address-jwt-for-a-bound-mailbox}

`GET /user_api/bind_address_jwt/:address_id` استخدام المستعمل JWT وتعيد فقط وثائق التفويض لصناديق البريد المتجهة إلى المستخدم الحالي. `address_id` من `results[].id` في قائمة العنوان المقيد أعلاه. `jwt` as `Authorization: Bearer <jwt>` for `/api/*` نقاط نهاية صندوق البريد.

```python
import requests

address_id = 1
response = requests.get(
    f"https://<your-worker-address>/user_api/bind_address_jwt/{address_id}",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"jwt": "..."}
```

### Unbind an Email Address {#unbind-an-email-address}

`POST /user_api/unbind_address` استخدام المستعمل JWT مع جسم `{"address_id": 1}` والعودة `{"success": true}` إنه يزيل فقط ارتباط المستخدم الحالي بصندوق البريد بدون حذف صندوق البريد أو رسائله أو إلغاء خطابات (جو تي)

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/unbind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
    json={"address_id": 1},
)
print(response.json())  # {"success": True}
```

### قائمة المستخدمين {#user-mail-list}

تصفية `address`

```python
import requests

url = "https://<your-worker-address>/user_api/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**ملاحظة**: `/user_api/mails` أيضاً يعيدون محتوى خام RFC822 من التخزين؛ يقطعونه في زبونك لاستخراجه `subject`, `text`و `html`.

**ملاحظة**: تصفية الكلمات الرئيسية قد أزيلت من الخلفية APIإذا كنت بحاجة إلى تصفية البريد الإلكتروني بالمحتوى، يرجى استخدام مدخلات مرشحة الجبهة في UI، الذي يرشّح الصفحة المعروضة حاليا.

## الحصول على توك مع عنوان البريد و كلمة السر {#get-a-token-with-a-mailbox-address-and-password}

مع `ENABLE_ADDRESS_PASSWORD=true`أرسل `POST /api/address_login` إلى Workerأنت لا تحتاج إلى قائمة JWT لهذا الطلب.

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<lowercase hexadecimal SHA-256 hash of the mailbox password>"
}
```

استخدم العنوان البريدي الكامل `email`:: القيام مرة بسحب كلمة السر من طراز UTF-8 مع SHA-256، وإرسال نتائج سداسيية ذات قيمة منخفضة قدرها 64 سمساراً `password`ليس كلمة سر أو عجل من الحضيض Turnstile مُمكَّن، ويُرسل أيضاً `cf_token` في JSON الجسم، إذا تم تشكيل كلمة سر الموقع الخاص، يشمل `x-custom-auth` رأس.

الاستجابة الناجحة تتضمن `{ "jwt": "...", "address": "mailbox@example.com" }`أرسلوا المُعادين `jwt` في `Authorization: Bearer <jwt>` رئيس صندوق البريد اللاحق API الطلبات، مثل `GET /api/settings`حماية عجل كلمة السر JWT كما لو أنك ستعرف كلمة السر

ومع وجود زيكسيدز (`ADDRESS_PASSWORD_LOGIN_ONLY=true`)، فإن الباخرة صالحة لمدة 30 يوماً من إصدارها، وليس بعد 30 يوماً من عدم النشاط، وإلا فإن تسجيل كلمة السر يعيد إبداعاً قديماً دون انقضاء 30 يوماً.
