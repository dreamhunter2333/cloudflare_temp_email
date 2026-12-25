
# Conigure Email Sending {#configure-email-sending}

ولا يتطلب استلام البريد قناة إرسال، إذ أن إرسال البريد من هذا المشروع يصف على الأقل إحدى الأساليب التالية، ويمكن أن تتعايش هذه الأساليب؛ ويختار النظام قناة لكل طلب باستخدام الأولوية في الفرع التالي.

| المنهجية | الأفضل | التشكيلة المطلوبة | الخصائص |
|--------|----------|------------------------|-----------------|
| Cloudflare `send_email` | النشرات التي تستخدم بالفعل دائرة البريد الإلكتروني Cloudflare والتي تريد عددا أقل من المعالين من أطراف ثالثة | `SEND_MAIL` binding and a sender domain onboarded to Email Service; a non-empty `SEND_MAIL_DOMAINS` restricts the sender domains for the fallback channel only | Direct Worker الإدماج؛ يتطلب إرسال الأشخاص الذين يتلقون العلاج التعسفي دفعة من العمال |
| Resend API | اعتماد خدمة إرسال مُدارة بسرعة | `RESEND_TOKEN` or a domain-specific `RESEND_TOKEN_<DOMAIN>`, plus a sending domain verified in Resend | وضع بسيط؛ وتتوقف الحصص والقيود على خطة Resend |
| SMTP | القائمة SMTP خدمات أو هياكل أساسية ذاتية الإدارة للإرسال | `SMTP_CONFIG` | أكثر ما يمكن تكييفه؛ أنت تحافظ على الخدمة، وثائق التفويض، والربط |

::: tip الموصى بها
الاستخدام Cloudflare `send_email` مُلزِم كقناة إرسالية، على العمال يدفعون الثمن، `SEND_MAIL` وعلى متن مرسل خدمة البريد الإلكتروني، ثم يسمح لمجالات المرسل أن ترسل إلى أي عنوان خارجي مباشرة مع البريد الإلكتروني Routing فقط، يمكنك أن ترسل مجانا فقط إلى عناوين الوجهة المتحقق منها في الحساب.

تشمل خطة Workers المدفوعة 3000 رسالة شهريًا، ثم تُحتسب 0.35 دولار أمريكي لكل 1000 رسالة إضافية.
:::

## أولوية إرسال القناة {#send-channel-priority}

كل واحد `/api/send_mail` - الطلب يطابق القنوات حسب الترتيب؛ **أول إرسال للضرب**:

| الأمر | الشرط | القناة | الرصيد المخصوم |
|-------|-----------|---------|----------------|
| 1 | `SEND_MAIL` ملزمة **و** المتلقي `verifiedAddressList` | Cloudflare binding (compat mode) | لا عند نجاح الإرسال المباشر |
| 2 | `RESEND_TOKEN` or `RESEND_TOKEN_<DOMAIN>` set | Resend API | نعم |
| 3 | `SMTP_CONFIG` has entry for current domain | مرسل بريد عامل SMTP | نعم |
| 4 | `SEND_MAIL` bound and sender domain allowed by `SEND_MAIL_DOMAINS`, or the list is unset/empty (none of the above) | **Cloudflare الملزم (المصدر الموصى به)** | نعم |
| — | لا شيء مما سبق | رميات | — |

> [!NOTE]
> اضبط سر Worker المسمى `SEND_MAIL_FALLBACK_PROVIDERS` على مصفوفة JSON مرتبة، مثل `[{"provider":"resend","resendToken":"re_..."},{"provider":"smtp","smtpConfig":{"example.com":{"host":"smtp.example.com","port":465,"secure":true,"authType":["plain","login"],"credentials":{"username":"...","password":"..."}}}}]`. يحتوي كل عنصر على رمز Resend مستقل أو إعداد نطاقات بتنسيق `SMTP_CONFIG`. عند فشل الإرسال، تُجرَّب القنوات التالية بالترتيب حتى ينجح الإرسال. قد تصل الرسالة مرتين إذا انتهت مهلة الرد بعد قبولها. تسري قواعد خصم الرصيد المعتادة عند نجاح الإرسال عبر قناة احتياطية.
>
> أضف `"domains":["example.com"]` إلى إعدادات قناة Resend الاحتياطية لمطابقة نطاق المرسل تمامًا مع تجاهل حالة الأحرف والمسافات في البداية والنهاية. إذا حذفت `domains` تنطبق القناة على جميع النطاقات، وإذا حددت `[]` يتم تخطيها.
>
> في إعدادات المستخدم بلوحة الإدارة، احتفظ بعنوان المرسل الأساسي وأضف العناوين الاحتياطية بالترتيب في **مرسلو بريد التحقق الاحتياطيون**. استخدم نطاق إرسال لكل عنوان. تُستخدم نفس شفرة التحقق في كل محاولة. يمكن لكل من لديه حق الوصول إلى مجلد الرسائل المرسلة في صندوق البريد المستخدم قراءة الرمز. تُحتسب رسائل التحقق التي يرسلها النظام ضمن حد الإرسال العام دون خصم رصيد عنوان المرسل.

## استخدام Cloudflare `send_email` Binding (Recommended) {#using-the-cloudflare-send-email-binding-recommended}

Only available when deploying via CLI. Add to `wrangler.toml`:

```toml
# Send emails via the Cloudflare send_email binding
send_email = [
   { name = "SEND_MAIL" },
]
```

> [تحذير] Important
> يجب أن يكون الاسم الملزم هو `SEND_MAIL` - مختلف عن Cloudflare's official `SEND_EMAIL` example.

بعد الخطوات التالية، يمكنك إرسال أي عنوان خارجي مباشرة:

1. أضف نطاق المرسِل إلى Email Service في لوحة تحكم Cloudflare. يتطلب الإرسال إلى أي مستلِم خطة Workers Paid؛ أما الإرسال المجاني عبر Email Routing فقط فيقتصر على عناوين الوجهة المتحقق منها.
2. يضاف `send_email` الملزمة المبينة أعلاه إلى `wrangler.toml`
3. Deploy the Worker

لا حاجة إلى غطس إضافي بالفشل، لتقييد قناة التصفيات، المجموعة `SEND_MAIL_DOMAINS` to a valid JSON صفائف من قبيل `["example.com"]`- لا تسمح صفيفة غير فارغة إلا بمجالات المرسل المدرجة في القائمة؛ وتتركها غير ثابتة أو فارغة تسمح بجميع المجالات. JSON القيمة مقومة كقائمة فارغة، وبالتالي فإنها تسمح أيضاً بجميع المجالات، لذا لا تستخدم قيمة عارية مثل `example.com`.

## إرسال Emails Using Resend {#send-emails-using-resend}

سجل في `https://resend.com/domains` وإضافة سجلات DNS وفقا للتعليمات.

> [!WARNING] DNS record proxy status on Cloudflare
> Resend سجلات النظم الإيكولوجية البحرية **يجب أن يكون جاهزا DNS-فقط** (سحابة جراي) في
> الـ Cloudflare DNS لوح التزلج، السجلات (السحابة البرتقالية) ستمنع Resend من
> إنجاز التحقق، ومحاولة فاشلة واحدة يمكن أن تستغرق عدة ساعات قبل ذلك
> ويمكن الرجوع إلى هذه المادة. [#515](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515).

إذا كان مقدم الـ DNS يرفق تلقائيا المنطقة لتسجيل الأسماء، يدخل الاسم إلى المنطقة، مثلا، يستخدم `a` في منطقة `b.example.com` لسجل اسمه `a.b.example.com`، بعد إضافة سجل MX، التحقق من الاسم المنشور:

```bash
nslookup -qt="mx" a.b.example.com 1.1.1.1
```

Create an `api key` on the `API KEYS` page.

ثم تنفيذ الأمر التالي لإضافة `RESEND_TOKEN` إلى الأسرار:

> [!NOTE]
> إذا وجدت هذا المزعج، يمكنك أيضا أن تضعه مباشرة في نص عادي تحت `[vars]` في `wrangler.toml`، ولكن هذا لا يوصي

إذا أنت منتشرة من خلال UI، يمكنك إضافة ذلك تحت `Variables and Secrets` في واجهة Cloudflare UI.

```bash
# Switch to worker directory
cd worker
wrangler secret put RESEND_TOKEN
```

إذا كان لديك مجالات متعددة مع مختلف `api keys`، يمكنك إضافة أسرار متعددة في `wrangler.toml`، يدعى `RESEND_TOKEN_` + `<UPPERCASE DOMAIN WITH . REPLACED BY _>`، على سبيل المثال:

```bash
wrangler secret put RESEND_TOKEN_XXX_COM
wrangler secret put RESEND_TOKEN_DREAMHUNTER2333_XYZ
```

## إرسال Emails Using SMTP {#send-emails-using-smtp}

شكل `SMTP_CONFIG` كما يلي: **المفتاح يجب أن يكون مجال إرسالك الخاص**والقيمة هي SMTP تشكيلة.

For SMTP تفاصيل شكل التشكيل، تشير إلى [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

> [تحذير] Important
> The JSON المفتاح (مثلاً) `your-domain.com` في المثال الوارد أدناه يجب الاستعاضة عنه **مجالك الخاص** -المجال الذي تم تشكيله في `DOMAINS` متغير
> هذه واحدة من أكثر الأخطاء شيوعاً لا تنسخي المجال المثالي مباشرة

```json
{
    "your-domain.com": {
        "host": "smtp.example.com",
        "port": 465,
        "secure": true,
        "authType": [
            "plain",
            "login"
        ],
        "credentials": {
            "username": "your-smtp-username",
            "password": "your-smtp-password"
        }
    }
}
```

**المرجع الميداني:**

| الميدان | الوصف |
|-------|-------------|
| المفتاح (مثل `your-domain.com`) | مجال إرسالك، يجب أن يطابق مجالاً مهيأً `DOMAINS` |
| `host` | SMTP server address, e.g. `smtp.mailgun.org`, `smtp.gmail.com`, or your self-hosted SMTP server |
| `port` | SMTP port, typically `465` (SSL) or `587` (STARTTLS) |
| `secure` | ما إذا كان ينبغي استخدام SSL/TLS. Set to `true` for port 465, `false` for port 587 |
| `authType` | طريقة التوثيق، عادة `["plain", "login"]` |
| `credentials.username` | SMTP serve login username |
| `credentials.password` | SMTP server login password |

إذا كان لديك **مجالات متعددة** استخدام مختلف SMTP الخدمات، إضافة مفاتيح متعددة في نفس JSON:

```json
{
    "domain-a.com": {
        "host": "smtp.mailgun.org",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@domain-a.com", "password": "xxx" }
    },
    "domain-b.com": {
        "host": "smtp.gmail.com",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@gmail.com", "password": "app-password" }
    }
}
```

ثم تنفيذ الأمر التالي لإضافة `SMTP_CONFIG` إلى الأسرار:

> [!NOTE]
> إذا وجدت هذا المزعج، يمكنك أيضا أن تضعه مباشرة في نص عادي تحت `[vars]` في `wrangler.toml`، ولكن هذا لا يوصي

إذا أنت منتشرة من خلال UI، يمكنك إضافة ذلك تحت `Variables and Secrets` في واجهة Cloudflare UI.

```bash
# Switch to worker directory
cd worker
wrangler secret put SMTP_CONFIG
```

## حسابات المستخدمين، صناديق البريد، عناوين البريد الإلكتروني، والبريد الإلكتروني {#user-accounts-mailboxes-email-addresses-and-send-permission}

وهذه المفاهيم ذات صلة، ولكنها تحدد أهدافا مختلفة:

| المفهوم | الوصف |
|---------|-------------|
| حساب المستعملين | التوقيعات على مركز المستخدم ويمكنها ربط وإدارة صناديق البريد المتعددة وليس البريد الإلكتروني للحساب تلقائيا عنوان إرسال أو استقبال |
| صندوق البريد | الجسم الذي يصف المستخدم والذي يحتوي على صندوق بريدي، أرسل القدرة، والبريد، والبريد |
| عنوان البريد الإلكتروني | القيمة الملموسة التي تحدد صندوق بريد، مثل `name@example.com`. ويصدق على صندوق البريد الحالي بعنوانه JWT |
| إرسال الإذن والتوازن | سجلات الإذن والرصيد في `address_sender` إدارة مستقلة **كل عنوان بريدي**:: أدوار المستعملين التي تم تشكيلها `NO_LIMIT_SEND_ROLE` يمكن أن تتعدى على حساب الميزان |

ولذلك لا تتقاسم العناوين البريدية المتعددة المتجهة إلى نفس حساب المستخدم إذنا أو توازنا لطلب الإذن بالعنوان:

1. تحويل إلى صندوق البريد الذي يحتاج إلى إرسال البريد
2. افتح الباب **إرسال البريد** Page
3. Click **الطلب**

الطلب يؤثر فقط على العنوان الذي تم اختياره في ذلك الوقت بعد التحول إلى عنوان آخر تحقق من توازن العنوان وطلب الإذن بشكل منفصل إذا لزم الأمر

## آلية الرصيد الإرسالي {#send-balance-mechanism}

ويحتاج عنوان البريد الإلكتروني إلى ميزان إرساله الخاص لإرسال الرسائل الإلكترونية، وتعمل آلية التوازن على النحو التالي:

D1 `v0.0.14` · `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE = true` · `DEFAULT_SEND_BALANCE = 5`

بهذه الإعدادات يحصل الصندوق المرتبط على رصيد 5 رسائل مرة واحدة إذا لم يكن له سجل إذن إرسال. ويمنع الطلب المعلق المنح التلقائي أيضاً. يُصنّف المنح التلقائي على أنه مُراجَع والطلب اليدوي على أنه معلّق. عند حذف الصندوق يُحتفظ بالسجل الموجود بصفة ملغى ويتوقف الإرسال ويُصفّر الرصيد. بعد إعادة إنشاء الصندوق يمكن طلب المراجعة مجددًا برصيد صفر. لا تعود أهلية الرصيد الافتراضي إلا إذا حذف المسؤول السجل.

1. **Auto-initialize Default Quota**عندما `DEFAULT_SEND_BALANCE > 0`النظام يشرع تلقائياً في تحديد الحصة الافتراضية عندما يفتح المستخدم صفحة الإرسال أو يسمي البريد الإلكتروني API لأول مرة
2. **الطلب الدليلي**: `DEFAULT_SEND_BALANCE = 0`اتجهي إلى عنوان البريد الإلكتروني المستهدف في المقدمة ونقر **الطلب** إنشاء سجل منتظر للوصول إلى العنوان الحالي
3. **إرسال غير محدود**: الطرق التالية يمكن أن تتعدى على الميزان:
   - أضف العنوان إلى "لا حدود عنوان إرسال" في لوحة الإعلانات
   - Configure the `NO_LIMIT_SEND_ROLE` environment variable to specify roles that can send without limits

> [!NOTE]
> يضيف الرمز رصيد إرسال للصندوق المحدد. إذا كان الصندوق مؤهلاً ولا سجل له، يحصل أولاً على الرصيد الافتراضي. إذا أُلغي سجل موجود عند حذف الصندوق، يتفعّل فقط الرصيد المستبدل بالرمز بعد إعادة الإنشاء. إذا عطّل المسؤول الإرسال فلا يعيد تفعيله إلا المسؤول.
>
> يُحتسب الإرسال المباشر الناجح عبر قناة التوافق ضمن حدود الإرسال دون خصم الرصيد. يُخصم الرصيد من المرسلين الخاضعين للتحقق من الرصيد عند نجاح الإرسال عبر المستويات من 2 إلى 4 أو عبر قناة احتياطية.
>
> تنطبق حدود الإرسال **كل شيء** أرسل القنوات، بما في ذلك إرسال (إدمين) للنقاط النهائية
>
> النوافذ اليومية والشهرية محسوبة في **UTC**.
>
> التنفيذ المحدود الحالي هو **الحرس الناعم**وهو مناسب للرقابة الروتينية على الحصص، ولكن لا ينبغي معاملته على أنه بوابة تكاليف ثابتة جدا تحت أخطاء قواعد البيانات أو على درجة عالية من الاتساق.

## إرسال الرسائل الإلكترونية إلى عناوين صعودية مشفوعة برقم Cloudflare {#send-emails-to-authenticated-forwarding-addresses-on-cloudflare}

حالة استخدام نموذجي: مجالات غير محمولة أو مستخدمين مستقلين.

In this compatibility mode, mail is sent via `SEND_MAIL` binding only when the recipient is in the admin `Verified Address List`.
