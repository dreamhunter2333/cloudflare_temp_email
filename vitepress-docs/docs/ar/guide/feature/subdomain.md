# Subdomain Email {#configure-subdomain-email}

::: warning ملاحظة
ولا يمكن إرسال رسائل البريد الإلكتروني الفرعية إلى البريد الإلكتروني، ويوصى باستخدام البريد الإلكتروني الرئيسي للمجالات اللازمة لإرسالها وتلقيها فقط.

ولم تعد قناة البريد مدعومة، فالإشارة الواردة أدناه تقتصر على الجزء المتلقي فقط.
:::

المرجع

- [Subdomain Email](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/164#issuecomment-2082612710)

## Create Random Second-level Subdomain Addresss {#create-random-second-level-subdomain-addresses}

إذا كان طريق بريدك الأساسي مصمم بالفعل يمكنك أيضا أن تجعل المستخدمين يخلق صندوق بريد
عناوين بمنطقة فرعية من المستوى الثاني تتولد تلقائيا، على سبيل المثال:

- المجال الأساسي: `abc.com`
- العنوان المبتكر: `name@x7k2p9q1.abc.com`

وهذا مفيد لعزلة صندوق البريد والحد من الضربات المتكررة على العنوان نفسه.

يضاف متغيرات العمال هذه:

```toml
RANDOM_SUBDOMAIN_DOMAINS = ["abc.com"]
RANDOM_SUBDOMAIN_LENGTH = 8
```

- `RANDOM_SUBDOMAIN_DOMAINS`: مجالات أساسية تسمح بدخول المناطق الفرعية بشكل عشوائي أو يدوي
- `RANDOM_SUBDOMAIN_LENGTH`: عشوائي طول الخط، مدى `1-63`، تخلف `8`

لا تنشئ واجهات إنشاء العناوين نطاقًا فرعيًا عشوائيًا إلا إذا مرّر الطلب صراحةً
`enableRandomSubdomain: true`. ترسل الواجهة هذا الحقل عند اختيار وضع النطاق الفرعي العشوائي.
إذا استدعيت `/api/new_address` أو `/admin/new_address` مباشرةً،
فأضف الحقل إلى نص الطلب:

```json
{
  "name": "test",
  "domain": "abc.com",
  "enableRandomSubdomain": true
}
```

`domain` must be the base domain configured in `RANDOM_SUBDOMAIN_DOMAINS`, such as `abc.com`.
إذا كنت تريد أن تخلق عنواناً تحت شلالات محددة مثل `team.abc.com`، لا تمر
`enableRandomSubdomain: true` ; use the direct-subdomain flow below instead.

للمجالات الأساسية في `RANDOM_SUBDOMAIN_DOMAINS`عرض الشبكة و الصفحات الإعلانية **العادية دومين**,
**Subdomain**و **Subdomain** كطريقة واحدة، في طريقة العرف
أدخل فقط `team`؛ والواجهة تجمع بينه وبين `team.abc.com`.

> [!NOTE]
> ولا تذيع هذه الميزة إلا شباكاً عشوائياً من المستوى الثاني عندما يتم إنشاء صندوق البريد.
>
> ولا يوجد حالياً أي تبديل خلفي يُستخدم على نطاق العالم في المناطق الفرعية العشوائية؛ وتسميات API التي تقوم بها
> لا تمر `enableRandomSubdomain: true` لن يكون عشوائياً تلقائياً

> [!IMPORTANT] بطاقة برية MX DNS لا بد من التسجيل في المناطق الفرعية العشوائية
> العامل فقط يولد عناوين مثل `name@<random>.abc.com` — **ما إذا كان البريد في الواقع
> الوصول يعتمد كلياً على DNS / Email Routing being confiifying for `*.abc.com`**و
> Cloudflare Email Routing يفعل **لا** نشر تشكيلة القاعدة على شوارع
> انظر Cloudflare's [Email Routing - Subdomains](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> الوثائق.
>
> هناك طريقتان لجعل `*.abc.com` قابلة للتنفيذ:
>
> 1. **DNS- بطاقة مكس (أسرع عمل)** -فيك DNSنسخة **كل ما هو قائم من MX
>    سجل `abc.com`** لاستضافة `*`الحفاظ على كل سجل **الأولوية والقيمة المستهدفة**.
>    وهذا يجعل `*.abc.com` عازمة على نفس أهداف MX مثل الرنين المغناطيسي، لذا تدفق البريد إلى
>    نفس منطقة Cloudflare Email Routing ويلتقطها قاعدة Apex Catch-all التي تشير إلى
>    في Workerلا مزيد Cloudflare-العمل الجانبي مطلوب
> 2. **Cloudflare لوحة "أضلاع"** - يضاف النفقة المحددة في البريد الإلكتروني Routing
>    لوح تزلج وتلفيقها DNS "و "التحكم في كل شيء على حدة هذا لا يغطي سوى
>    تحتية محددة أضفتها، لذا ليس ملائماً للضواحي العشوائية.
>
> لصناديق البريد العشوائية **(1)** هو الطريق الموصى به بدونه
> يبدو أن سمة الشبهات العشوائية تعمل في وحدة التفتيش المشتركة لكن في البريد السريع لن تصل أبداً
> Worker.
>
> المسألة المرجعية: [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035)

## Let APIs Specify Other Subdomains Directly {#let-apis-specify-other-subdomains-directly}

إذا لم يكن هناك مجال أساسي في `RANDOM_SUBDOMAIN_DOMAINS`، ولكن لا يزال يتعين على أجهزة الاتصال من طراز API إنشاء
عناوين مثل `team.abc.com` مباشرة، تمكين:

```toml
ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH = true
```

وعندما يُمكن ذلك، ما دام `abc.com` في القائمة الرئيسية المسموح بها، فإن ما يلي:
ويمكن إنشاء عناوين عن طريق `/api/new_address` أو `/admin/new_address`:

- `name@team.abc.com`
- `name@dev.team.abc.com`

> [!NOTE]
> لا يفعل الخيار سوى تخفيف التحقق من النطاق في واجهات إنشاء العناوين. ولا يغيّر
> نطاقات الواجهة، ولا يضيف مسارات للنطاقات الفرعية في Cloudflare تلقائيًا.
>
> بعد حفظ تجاوز في لوحة الإدارة، اختر **اتّباع متغير البيئة** لإزالة التجاوز والعودة إلى استخدام متغير البيئة.
