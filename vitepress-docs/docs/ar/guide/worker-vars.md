# Worker Variables {#worker-variables}

> [!NOTE] ملاحظة
> بالنسبة لسلسلة الوصل الخاصة بالنشر في كلي، يرجى الرجوع إلى `worker/wrangler.toml.template`

## القيم الافتراضية والأمثلة {#defaults-and-example-values}

يبيّن كل جدول ما إذا كان المتغير مطلوبًا، وما قيمته الافتراضية عند عدم ضبطه، ومثالًا على استخدامه. يجب ضبط المتغيرات المطلوبة عند النشر. وتصف القيم الافتراضية سلوك Worker عند عدم ضبط المتغير، لا القيم النموذجية في `wrangler.toml.template`.

ما لم يُذكر خلاف ذلك، يكون المتغير المنطقي من نوع `Text/JSON` صحيحًا فقط عند ضبطه على القيمة المنطقية `true` أو النص `"true"`. إذا لم يُضبط المتغير، يُعامل على أنه `false`: فلا تُفعَّل ميزة `ENABLE_*` ولا يُطبَّق قيد `DISABLE_*`. أما النصوص والأرقام والمصفوفات والكائنات، فيوضح وصف كل متغير سلوكه عند عدم ضبطه.

## المتغيرات الأساسية {#core-variables}

| الاسم المتغير              | النوع        | المطلوب | الوصف                                                            | التقصير/عندما يكون غير محدد | مثال                              |
| -------------------------- | ----------- | -------- | ---------------------------------------------------------------------- | -------------------- | ------------------------------------ |
| `DOMAINS`                  | JSON        | نعم      | جميع مجالات البريد الإلكتروني المؤقت، تدعم مجالات متعددة             | لا شيء                 | `["awsl.uk", "dreamhunter2333.xyz"]` |
| `JWT_SECRET` | نص/سر | نعم | مفتاح سري لتوقيع رموز JWT المستخدمة لتسجيل الدخول والمصادقة. استخدم قيمة عشوائية، مثل القيمة الناتجة من `openssl rand -hex 32`. | لا شيء | `a1b2c3d4...` |
| `ADMIN_PASSWORDS`          | JSON        | لا       | كلمات السر الخاصة بالأمينات المؤمنة؛ تسجيل كلمة المرور معوق عندما لا يوضع   | `[]`                 | `["123", "456"]`                     |
| `DISABLE_USER_SYSTEM`      | النص/الرمز JSON   | لا       | نظام استخدام القفل (Plock user)                        | `false`              | `true` |
| `ENABLE_USER_CREATE_EMAIL` | النص/الرمز JSON   | لا       | ما إذا كان يسمح للمستعملين بإنشاء صناديق بريدية                             | `false`              | `true` |
| `ENABLE_USER_DELETE_EMAIL` | النص/الرمز JSON   | لا       | ما إذا كان يسمح للمستعملين بحذف البريد الإلكتروني                                | `false`              | `true` |
| `ENABLE_MAIL_READ_STATUS`  | النص/الرمز JSON   | لا       | يمكن قراءة/غير قراءة البريد، رفع مستوى شيمة قاعدة البيانات قبل تمكينها | `false` | `true` |
| `ENABLE_WEB_PUSH` | Text/JSON | لا | [إشعارات البريد الجديد](./feature/mailbox#web-push) · D1 `v0.0.13` | `false` | `true` |
| `VAPID_PUBLIC_KEY` | Text | لا | Web Push · المفتاح العام | — | Base64url |
| `VAPID_PRIVATE_KEY` | Secret | لا | Web Push · المفتاح الخاص | — | Base64url |
| `VAPID_SUBJECT` | Text | لا | Web Push · جهة الاتصال | — | `mailto:admin@example.com` |
| `ENABLE_MAIL_PROCESSING`   | النص/الرمز JSON   | لا       | يمكن الحصول على ملخصات وترجمة حسب الطلب عن طريق [خدمة الموقع AI](./feature/ai-extract#mail-processing)مستقلة عن الاستخراج التلقائي | `false` | `true` |
| `ENABLE_CUSTOM_MAIL_PROCESSING` | النص/الرمز JSON | لا | السماح لجميع صناديق البريد باستخدام [نماذج مخصصة في المتصفح](./feature/ai-extract#custom-mail-models) | `false` | `true` |
| `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER` | النص/الرمز JSON | لا | قراءة ونسخ البريد الإلكتروني المخزن للملخصات والترجمة بدلا من قبول المحتوى المقدم من المصفوفين | `false` | `true` |
| `MAIL_PROCESSING_MAX_INPUT_LENGTH` | النص/الرمز JSON | لا | الحد الأقصى لخصائص المدخلات النموذجية لكلا الواسطين، حتى 120000؛ حدود النموذج لا تزال سارية | `24000` | `36000` |
| `MAIL_PROCESSING_PROVIDER` | النص        | متى تم ذلك | مزود نموذجي للملخصات والترجمة التحريرية حسب الطلب | لا شيء | `workers-ai` |
| `MAIL_PROCESSING_MODEL`    | النص        | لأغراض التطبيقات الخارجية | الاسم النموذجي لتجهيز البريد بناء على الطلب | Workers AI default only | `@cf/meta/llama-3.1-8b-instruct-fast` |
| `MAIL_PROCESSING_BASE_URL` | النص        | لا       | الاختيـار HTTPS API prefix for the selected external provider | عجز مقدِّم الخدمات | `https://api.openai.com/v1` |
| `MAIL_PROCESSING_API_KEY`  | السرية      | لأغراض التطبيقات الخارجية | API مفتاح مقدِّم الخدمات المزوَّد | لا شيء | المجموعة كمجموعة Worker سر سري |
| `MAIL_PROCESSING_SUMMARY_PROMPT` | النص | لا | التعليمات العرفية للملخصات | تعليمات البناء | `Highlight deadlines.` |
| `MAIL_PROCESSING_TRANSLATION_PROMPT` | النص | لا | التعليمات العرفية للترجمة | تعليمات البناء | `Preserve paragraph breaks.` |
| `ENABLE_AI_SEND_REVIEW` | النص/الرمز JSON   | لا       | [مراجعة الرسائل الصادرة بالذكاء الاصطناعي](./feature/ai-extract#send-review) | `false` | `true` |
| `AI_SEND_REVIEW_PROVIDER` | النص | لا | مزوّد المراجعة | `workers-ai` | `openai-chat` |
| `AI_SEND_REVIEW_MODEL` | النص | لأغراض التطبيقات الخارجية | نموذج المراجعة | `@cf/cloudflare/clef-flash` (Workers AI) | `@cf/cloudflare/clef` |
| `AI_SEND_REVIEW_BASE_URL` | النص        | لا       | الاختيـار HTTPS API prefix for the selected external provider | عجز مقدِّم الخدمات | `https://api.openai.com/v1` |
| `AI_SEND_REVIEW_API_KEY`  | السرية      | لأغراض التطبيقات الخارجية | API مفتاح مقدِّم الخدمات المزوَّد | لا شيء | المجموعة كمجموعة Worker سر سري |
| `AI_SEND_REVIEW_PROMPT` | النص | لا | قواعد إضافية | — | `Flag fake support notices.` |
| `ENABLE_ADDRESS_EXPIRY` | نص/JSON | لا | يفعّل الحقل الاختياري `expiresAt` لكل عنوان، والتحقق من تاريخ الانتهاء، والتنظيف عبر Cron. حدّث مخطط قاعدة البيانات إلى `v0.0.11` قبل التفعيل. يؤدي إيقافه إلى تعليق التحقق والتنظيف دون مسح تواريخ الانتهاء المحفوظة. | `false` | `true` |
| `ENABLE_REDEEM_CODE`       | النص/الرمز JSON   | لا       | يمكّن من الحصول على صفحة الاسترداد، وأجهزة إعادة التشغيل العامة، وإدارة إلغاء الإعفاءات | `false` | `true` |
| `REDEEM_CODE_URL`          | النص        | لا       | External URL for obtaining redemption codes                           | فارغة، رابط مخبأ   | `https://example.com/redeem-codes` |

> [!IMPORTANT] `DOMAINS` and `DEFAULT_DOMAINS` must already be set up in Cloudflare
> كل مجال وضعته هنا `DEFAULT_DOMAINS`, `USER_ROLES.domains`, `RANDOM_SUBDOMAIN_DOMAINS` ما يلي: **يجب أن يكون بالفعل Cloudflare Email Routing مكنت والبريد الإلكتروني DNS السجلات المقدمة**بعد Worker يتم نشرها، ربط قاعدة القبضة على كلّ تلك المنطقة Worker; وإلا فإن البريد المرسل لن يصل أبداً إلى Worker.
> انظر [Cloudflare Email Routing](/ar/guide/email-routing) لخطوات الإعداد.

## التغيرات ذات الصلة {#console-related-variables}

| الاسم المتغير                  | النوع      | المطلوب | الوصف                                             | التقصير/عندما يكون غير محدد | مثال          |
| ------------------------------ | --------- | -------- | ------------------------------------------------------- | -------------------- | ---------------- |
| `PASSWORDS`                    | JSON      | لا       | :: كلمات السر الخاصة في الموقع الشبكي؛ يجب أن تكون صفيفة (تدخل أيضاً) JSON صفائف الأسرار - عودة التكوين غير المستقرة `500 / Invalid PASSWORDS configuration` بدلاً من عدم حماية كلمة المرور | غير مقصود أو خامل أو لا كلمة سر غير فارغة: وصول الجمهور | `["123", "456"]` |
| `ADMIN_API_IP_WHITELIST`       | JSON      | لا       | Admin API IP whitelist; when configured, only listed IPs may access `/admin/*` | `[]`; no IP restriction | `["203.0.113.10"]` |
| `DISABLE_ADMIN_PASSWORD_CHECK` | النص/الرمز JSON | لا       | تحذير: تخطى كلمة المرور الخاصة بآدامين كونول أو شيكات المستعملين     | `false`              | `true`           |

عندما `ADMIN_API_IP_WHITELIST` لا يُقيَّد المصدر الأولياء، بمجرد تشكيله، فإنه ينطبق على كل من كلمة جواز السفر المسمّاة وإتاحة الوصول المكشوف للمستخدمين، لا تثق إلاّ Cloudflare's `CF-Connecting-IP` رئيس، ويرفض الطلبات بدون ذلك الرأس.

## Email Related Variables {#email-related-variables}

| الاسم المتغير                         | النوع      | المطلوب | الوصف                                                                                                                                                                                                       | التقصير/عندما يكون غير محدد | مثال                                   |
| ------------------------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------- |
| `PREFIX`                              | النص      | لا       | الافتراض الافتراضي الافتراضي للاسمين الجديدين من طراز `email address`                                                                                                                                                                      | فارغة، لا يوجد ما قبل الزواج     | `tmp`                                     |
| `MIN_ADDRESS_LEN`                     | العدد    | لا       | الحد الأدنى من طول اسم `email address`                                                                                                                                                                            | `1`                  | `1`                                       |
| `MAX_ADDRESS_LEN`                     | العدد    | لا       | الحد الأقصى لطول الاسم `email address`                                                                                                                                                                            | `30`                 | `30`                                      |
| `DISABLE_CUSTOM_ADDRESS_NAME`         | النص/الرمز JSON | لا       | اسماء البريد الإلكتروني المسموعة؛ وعندما يكون ذلك ممكنا، لا يمكن للمستعملين أن يدخلوا الأسماء العرفية ويولدوا تلقائيا                                                                                            | `false`              | `true`                                    |
| `DISABLE_ADDRESS_UPDATED_AT`          | النص/الرمز JSON | لا       | وقف التحديثات المُستمرة للنشاطات على نطاق الأفراد وعلى نطاق المستعملين، ووضع دليل مُنقَّل للملابس، وتنظيف الملابس غير النشطة المقرر، وتظل مُؤقتات العنوان الأولي، وعمليات كلمة السر، وقواعد التنظيف الأخرى دون تغيير | `false` | `true` |
| `ADDRESS_CHECK_REGEX`                 | النص      | لا       | التعبير المنتظم عن اسم `email address`، المستخدم في التصديق فقط                                                                                                                                             | فارغ؛ لا يوجد شيك      | `^(?!.*admin).*`                          |
| `ADDRESS_REGEX`                       | النص      | لا       | (ج) استخدام التعبير المنتظم الذي يُستخدم لاستبدال الرموز غير القانونية بأسماء `email address`، بحذر لأن بعض الرموز قد تمنع استقبال البريد                                                                     | `[^a-z0-9]`          | `[^a-z0-9]`                               |
| `DEFAULT_DOMAINS`                     | JSON      | لا       | المتاح للمستعملين (غير المقيدين أو المستخدمين الذين لا يؤدون أدوارا محددة)                                                                                                                                | Falls back to `DOMAINS` | `["awsl.uk", "dreamhunter2333.xyz"]`   |
| `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` | النص/الرمز JSON | لا       | إعطاء الأولوية للمجال الافتراضي الأول عند إنشاء عنوان دون نطاق صريح، وذلك أساساً بالنسبة لتصورات الحد من الفقر المدقع (Telegram Bot)                                                                                        | `false`              | `true`                                    |
| `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` | النص/الرمز JSON | لا     | اسمحوا لي بخلق ملابس داخلية لإستخدام تطابق الطبق الأساسي `example.com` مسموح به `/api/new_address` و `/admin/new_address` يمكن أن تقبل أيضاً `foo.example.com` أو `a.b.example.com` | `false` عندما لا يوجد تداخل بين الأقدام | `true` |
| `RANDOM_SUBDOMAIN_DOMAINS`            | JSON      | لا       | نطاقات قاعدية تسمح بقطع غيار عشوائية أو يدوية؛ ويمكن للطريقة العشوائية أن تحول `name@abc.com` إلى `name@<random>.abc.com`                                                                                              | `[]`; disabled       | `["abc.com"]`                            |
| `RANDOM_SUBDOMAIN_LENGTH`             | العدد    | لا       | طولها دون الحد الأدنى، النطاق الصحيح `1-63`                                                                                                                                                                       | `8`                  | `8`                                       |
| `DOMAIN_LABELS`                       | JSON      | لا       | بالنسبة للمجالات الصينية، استخدام DOMAIN_LABELS لعرض الأسماء المحلية                                                                                                                                                 | `[]`; original names | `["中文.awsl.uk", "dreamhunter2333.xyz"]` |
| `ENABLE_AUTO_REPLY`                   | النص/الرمز JSON | لا       | السماح بالردود التلقائية على البريد الإلكتروني.`source_prefix`دعم ثلاثة طرق: فارغة لمطابقة جميع المرسلين، `startsWith` تطابق أو `/regex/` Syntax for regex matching (e.g. `/@example\.com$/`) | `false` | `true` |
| `DEFAULT_SEND_BALANCE`                | العدد/الفئة الفنية | لا     | :: الرصيد غير المباشر للإرسال بالبريد الإلكتروني: عندما يكون أكبر من الرقم `0`، يتم بدء تشغيله آليا عندما يفتح المستخدمون الصفحة أو يرسلون البريد لأول مرة                                                                   | `0`                  | `1`                                       |
| `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE` | النص/الرمز JSON | لا | منح رصيد الإرسال الافتراضي فقط للصناديق المرتبطة بحسابات مسجلة. | `false` | `true` |
| `ENABLE_ADDRESS_PASSWORD`             | النص/الرمز JSON | لا       | دعم كلمة المرور المتاح؛ تولد كلمات السر للعناوين الجديدة ويمكن استخدامها في قطع الأشجار والتعديل                                                                                            | `false`              | `true`                                    |
| `ADDRESS_PASSWORD_LOGIN_ONLY`         | النص/الرمز JSON | لا       | فعالة فقط `ENABLE_ADDRESS_PASSWORD=true`- لا يظهر سوى لوجستي كلمة السر والمسائل المتجددة في صندوق البريد المشترك الذي يدوم 30 يوما عند إنشاءه، وقطعه، وإمكانية الوصول إليه المأذون بها. API ولا يزال الوصول متوافقاً. [الدورات البريدية](./feature/mail-api#mailbox-password-jwt-validation-and-renewal) | `false` | `true` |
| `ENABLE_AGENT_EMAIL_INFO`             | النص/الرمز JSON | لا       | أظهر للعميلة معلومات دخول في المقدمة "توثيق العضلات" JWTالبريد الإلكتروني: APIs, skills link)                                                                           | `false`              | `true`                                    |
| `SMTP_IMAP_PROXY_CONFIG`              | JSON      | لا       | العرض SMTP/IMAP معلومات عن الاتصال المباشر في محل "وثائق التفويض "الطرق الاصطناعية" لا تبدأ خدمة العميلة التي يجب نشرها بشكل منفصل                         | فارغة؛ مخفية        | انظر المثال أدناه:                         |
| `SEND_MAIL_DOMAINS`                   | JSON      | لا       | التقييد الذي يمكن لمجالات الإرسال أن تستخدم نظام `SEND_MAIL` الملزم                                                                                                                                                     | `[]`; all domains allowed | `["example.com", "mail.example.com"]` |

> [!NOTE]
> وعندما تكون `DEFAULT_DOMAINS` غير محددة أو مهيأة كصفيفة فارغة، تعود إلى `DOMAINS`.
>
> `RANDOM_SUBDOMAIN_DOMAINS` defines the base-domain scope shared by the frontend random and manual
> طرق فرعية لا تخلق Cloudflare-بجانب التمرين الفرعي بالنسبة لك
>
> في الحقيقة تلقي البريد على عناوين مثل `name@<random>.abc.com`, **يجب أن تضيف بطاقة برية
> `*` MX record under the base domain in DNS** بنسخ سجلات (إبكس) الحالية
> البلد المضيف `*` (يحافظ على أولوية كل سجل وهدفه). Cloudflare Email Routing لا
> وراثة تشكيلة البيكس إلى المناطق الفرعية - انظر
> [Cloudflare Email Routing - المناطق الفرعية](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> docs,
> [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035) و
> [Subdomain Email](/ar/guide/feature/subdomain).
>
> العناوين الفرعية عادة ما تستخدم على أفضل وجه لتلقيها فقط؛ وبالنسبة للإرسال، يفضل العنوان الرئيسي
> المجال.
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` is independent from those frontend modes. It lets API
> أجهزة الاتصال **التحديد المباشر** شوارع مثل `foo.example.com` تحت نطاقات القاعدة المسموح بها الأخرى.
>
> أولوية `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH`: إذا ضبطت متغير البيئة صراحةً على `false`،
> يُعطّل الخيار على مستوى الموقع حتى لو كان مفعّلًا في إعدادات الإدارة؛ خلاف ذلك، يكون للإعداد المحفوظ في لوحة الإدارة الأولوية على متغير البيئة.
> وعند عدم حفظ إعداد في لوحة الإدارة، تُستخدم قيمة متغير البيئة.
>
> ويكشف الفريق المخصص عن ثلاث ولايات صريحة هي: **التغير البيئي**, **القوة التمكينية**,
> و **القوة**توفير **التغير البيئي** يُوضّحُ إبطالَ الإصدارَ والعودةَ
> المميزة لسلوك "الغير المستقر"
>
> `SEND_MAIL_DOMAINS` Only affects the `SEND_MAIL` binding fallback path and
> `/admin/send_mail_by_binding` - It does not affect Resend, SMTP, or `verifiedAddressList`.
>
> `SMTP_IMAP_PROXY_CONFIG` example:
>
> ```json
> {
>   "smtp": { "host": "smtp.example.com", "port": 8025, "starttls": true },
>   "imap": { "host": "imap.example.com", "port": 11143, "starttls": true }
> }
> ```
>
> ويمكن أن تستخدم SMTP و IMAP اسماً مضيفاً مختلفاً، وهو مفيد للبائن العكسية أو لرسم خرائط منفصلة للميناء.

## المتغيرات ذات الصلة بالبريد الإلكتروني {#email-reception-related-variables}

| الاسم المتغير                   | النوع      | المطلوب | الوصف                                                                                                            | التقصير/عندما يكون غير محدد | مثال                    |
| ------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------- | -------------------------- |
| `BLACK_LIST`                    | النص      | لا       | كلمات مفتاحية مفصولة بفواصل. يبحث Worker عن كل كلمة ضمن عنوان مرسل مغلف SMTP وجميع عناوين `From` مع مراعاة حالة الأحرف وتجاهل أسماء العرض. تُرفض الرسائل المطابقة افتراضيًا ويمكن [نقلها إلى البريد العشوائي](./feature/admin#received-email-sender-blocklist). | فارغة؛ لا مانع | `gov.cn,edu.cn` |
| `ENABLE_CHECK_JUNK_MAIL`        | النص/الرمز JSON | لا       | ما إذا كان يمكن التحقق من بريد الخردة، مستخدما في القائمةتين التاليتين                                                | `false`              | `true`                     |
| `JUNK_MAIL_CHECK_LIST` | JSON | لا | يفحص وجود نتائج الفشل أو الخطأ المعروفة. تُعامل `none` ونتيجة SPF أو DKIM المسماة `neutral` كأنها غير موجودة. لا تُعد نتيجة `pass` بريدًا مزعجًا. | `[]` | `["spf", "dkim", "dmarc"]` |
| `JUNK_MAIL_FORCE_PASS_LIST`     | JSON      | لا       | فحص المرور الصارم؛ ويجب أن يعيد كل بند صراحة `pass`، وإلا فإنه يعامل على أنه خردة                           | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `FORWARD_ADDRESS_LIST`          | JSON      | لا       | إرسال خارجي على الصعيد العالمي عن طريق Cloudflare؛ لا يستخدم تسليم البريد الداخلي                                | `[]`; disabled       | `["xxx@xxx.com"]`          |
| `REMOVE_EXCEED_SIZE_ATTACHMENT` | النص/الرمز JSON | لا       | إذا تجاوز الملحق 2MB، أزيله؛ ويمكن أن يفقد البريد الإلكتروني بعض المعلومات بسبب الفرز                                   | `false`              | `true`                     |
| `REMOVE_ALL_ATTACHMENT`         | النص/الرمز JSON | لا       | إزالة جميع الملحقات؛ وقد تفقد البريد الإلكتروني بعض المعلومات بسبب الفرز                                                 | `false`              | `true`                     |
| `ENABLE_MAIL_GZIP`              | النص/الرمز JSON | لا       | وعندما يُمكن ذلك، فإن البريد الإلكتروني الجديد مكتظ بالزبدة ومخزن في `raw_blob` العمود لإنقاذ D1 حيز قاعدة البيانات الموجود `raw` البيانات متوافقة تلقائياً مع القراءة. **إدارة نقل قاعدة البيانات أولا (هجرة قاعدة البيانات)`Admin -> Quick Setup -> Database -> Migrate Database` أو `POST /admin/db_migration`لضمان `raw_blob` يوجد العمود قبل التمكين، وهذا الملامح يضيف الضغط/الضغط على الرؤوس العامة لوحدة منع الحمل، مما يمكّنها من الحصول على أجر Cloudflare Worker ويوصى بالخطة.** | `false` | `true` |
| `ENABLE_RAW_MAIL_CHUNKS` | نص/JSON | لا | عند التفعيل، يُخزّن البريد الجديد في جدول `raw_mail_chunks` على هيئة أجزاء إذا تجاوز حجمه الخام أو بعد ضغطه بـ gzip حدّ 1,000,000 بايت، لتجنب حدّ صف D1 البالغ 2 ميغابايت. **هذه الميزة وحدها تحتاج إلى ترحيل قاعدة البيانات (`Admin -> Quick Setup -> Database -> Migrate Database` أو `POST /admin/db_migration`). قبل الترحيل، يبقى التخزين بالطريقة السابقة حتى مع تفعيل الخيار.** عند إيقافه، يُخزّن البريد الجديد بالطريقة السابقة، وتبقى الرسائل المجزأة قابلة للقراءة. | `false` | `true` |
| `CLEANUP_BATCH_SIZE`            | العدد    | لا       | الحد الأقصى للمرحلة بالنسبة للبريد المبني، والبريد المرسل، ومعالجة مهام التنظيف، والنطاق الصحيح `1-5000`- تقلل القيم الأصغر حجما من كل عملية D1 الضغط؛ القيم الأكبر حجماً تراكم أسرع | `3000` | `3000` |

> [!NOTE]
> تشير SPF `none` إلى عدم توفر نطاق أو سجل SPF صالح، وتُعامل `neutral` كأنها `none`. وتشير DKIM `none` و`neutral` إلى أن الرسالة غير موقّعة، بينما تعني DMARC `none` عدم وجود سياسة منطبقة. تُتجاهَل النتائج غير المسجلة والإصدارات غير المدعومة. يتعامل `JUNK_MAIL_CHECK_LIST` معها كأنها غائبة، لكن `JUNK_MAIL_FORCE_PASS_LIST` يظل يتطلب `pass` صريحة ومدعومة.
>
> وتضيف شركة `ENABLE_MAIL_GZIP` تكلفة وحدة تحليل أسعار الصرف لضغط الزبدة على الكتابة والاكتئاب على النحو التالي: فالعمال الحرون يرجحون أكثر أن يضربوا الحدود القصوى لوحدة منع الحمل، ولذلك يوصى بوضع خطة مدفوعة الأجر قبل تمكينها من ذلك.
>
> `Junk mail checking` and `attachment removal` require email parsing, free tier CPU is limited, may cause large email parsing timeout
>
> إذا كنت تريد قدرات البريد الإلكتروني الأقوى
>
> الإحالة إلى [عامل في مجال الثقة لاستخدامها كرمز لقطع البريد الإلكتروني](/ar/guide/feature/mail_parser_wasm_worker)

## Webhook Related Variables {#webhook-related-variables}

| الاسم المتغير    | النوع      | المطلوب | الوصف                                       | التقصير/عندما يكون غير محدد | مثال            |
| ---------------- | --------- | -------- | ------------------------------------------------- | -------------------- | ------------------ |
| `ENABLE_WEBHOOK` | النص/الرمز JSON | لا       | ما إذا كان سيمكّن الشبكة العالمية                         | `false`              | `true`             |
| `FRONTEND_URL`   | النص      | لا       | Frontend URL, used for sending webhook email URLs | فارغة                | `https://xxxx.xxx` |
| `BACKEND_URL`    | النص      | لا       | قاعدة المساندة العامة للوصلات الموقّعة | فارغة؛ ملحقات مسقطة | `https://temp-email-api.example.com` |

> [!NOTE]
> (ز) يتطلب تشغيلية من طراز Webhook قطع البريد الإلكتروني، وقد تكون وحدة استخدام الفينول الخماسي الكلور ذات المستوى الحر محدودة، وقد تتسبب في انقطاع إرسال بريد إلكتروني كبير
>
> إذا كنت تريد قدرات البريد الإلكتروني الأقوى
>
> الإحالة إلى [عامل في مجال الثقة لاستخدامها كرمز لقطع البريد الإلكتروني](/ar/guide/feature/mail_parser_wasm_worker)

## المتغيرات المتصلة بالمستعملين {#user-related-variables}

| الاسم المتغير                         | النوع      | المطلوب | الوصف                                                                                          | التقصير/عندما يكون غير محدد | مثال   |
| ------------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `USER_DEFAULT_ROLE` | النص | لا | الدور الافتراضي عند التسجيل مع تفعيل التحقق بالبريد أو عند تسجيل الدخول عبر OAuth2 لأول مرة. لا تضبطه على `ADMIN_USER_ROLE`. | فارغ؛ لا يوجد دور مخصص | `vip` |
| `ADMIN_USER_ROLE` | نص | لا | عندما يكون نظام المستخدمين مفعّلًا، يسمح للمستخدم الذي يطابق دوره `ADMIN_USER_ROLE` بالدخول إلى لوحة الإدارة. | غير مضبوط؛ الأدوار لا تمنح الوصول إلى الإدارة | `admin` |
| `USER_ROLES`                          | JSON      | لا       | قائمة المستخدمين العاديين؛ والزكية (`role`) هي اسم عرفي، في حين أن `vip` و `admin` هما مثالان فقط             | `[]`                 | انظر أدناه |
| `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` | النص/الرمز JSON | لا       | إنشاء صندوق بريد للمستعملين مجهول الهوية؛ وعندما يُمكن ذلك، لا يمكن للمستعملين أن يخلقوا عناوين إلا بعد تسجيل الدخول   | `false`              | `true`    |
| `NO_LIMIT_SEND_ROLE`                  | النص      | لا       | الأدوار التي يمكن أن ترسل رسائل إلكترونية غير محدودة، والأدوار المتعددة المنفصلة عن طريق الاتصالات                             | فارغة؛ جميع الأدوار تستخدم شيكات التوازن | `vip,admin` |

> [!NOTE] USER_ROLES User Role Configur
>
> - ويعرّف الناشر أسماء الأدوار؛ `vip` و `admin` ولا تُبنى في هذه الأمثلة أدوارا. `USER_DEFAULT_ROLE`, `ADMIN_USER_ROLE`و `NO_LIMIT_SEND_ROLE` الإشارة إلى هذه التشكيلات باسم نفس الدور
> - إذا كانت `domains` فارغة، فإن `DEFAULT_DOMAINS` سوف تستخدم؛ وإذا كانت `DEFAULT_DOMAINS` فارغة أيضا، فإنها تعود إلى `DOMAINS`Z.
> - إذا كان الـ (بريفيكس) لاغياً، فإن الـ (إفترس) سيُستخدم إذا كان (بريفيكس) خيط فارغ، فلن يُستخدم أيّ مُسبق.
>
> عند نشرها من خلال وحدة التفتيش المشتركة `USER_ROLES` في هذا الشكل: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`
>
> عند نشرها عن طريق هيئة التحرير الوطنية، يرجى الرجوع إلى `worker/wrangler.toml.template` و configure `USER_ROLES` في هذا الشكل: `[{ domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "vip", prefix = "vip" }, { domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "admin", prefix = "" }]`

## التغيرات المتصلة بالشبكة العالمية {#web-related-variables}

| الاسم المتغير              | النوع        | المطلوب | الوصف                                                              | التقصير/عندما يكون غير محدد | مثال               |
| -------------------------- | ----------- | -------- | ------------------------------------------------------------------------ | -------------------- | --------------------- |
| `DEFAULT_LANG` | نص | لا | لغة رسائل أخطاء Worker الافتراضية: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` | اللغة الاحتياطية للواجهات العامة هي `en` ولـ Telegram هي `zh` | `zh` |
| `TITLE`                    | النص        | لا       | موقع صفحة الاستقبال العرفي على الإنترنت، يدعم HTML                        | سند ملكية محلية | `Custom Title`    |
| `ANNOUNCEMENT`             | النص        | لا       | الإعلان عن الصفحة الأولى من صفحة الجمارك، دعم HTML                         | فارغة؛ مخفية        | `Custom Announcement` |
| `ALWAYS_SHOW_ANNOUNCEMENT` | النص/الرمز JSON   | لا       | سواء أُظهرت دائماً إعلاناً حتى عندما لم يتغيّر               | `false`              | `true`                |
| `COPYRIGHT`                | النص        | لا       | النص المقدم للزبائن، يدعم HTML                               | `Dream Hunter`       | `Custom Copyright`    |
| `ADMIN_CONTACT`            | النص        | لا       | معلومات الاتصال الخاصة بالمعلمين، يمكن أن تكون أي سلسلة                             | فارغة؛ مخفية        | `xxx@gmail.com`       |
| `DISABLE_SHOW_GITHUB`      | النص/الرمز JSON   | لا       | Globally hide the GitHub link                                            | `false`; visible     | `true`                |
| `DISABLE_SHOW_GITHUB_FOR_USER` | النص/الرمز JSON | لا     | إخفاء وصلة GitHub بالنسبة للمستعملين العاديين مع إبقاءها مرئية لمستعملي الأقدام | `false`; visible | `true` |
| `STATUS_URL`               | النص        | لا       | موقع رصد الحالة، يُظهر زر قائمة الطعام عند تشكيلها     | فارغة؛ مخفية        | `https://status.example.com` |
| `CF_TURNSTILE_SITE_KEY`    | النص/الأمانة | لا       | تشكيلة &quot; Turnstile CAPHA &quot; (لإنشاء العنوان الجديد، وقانون التسجيل، وما إلى ذلك) | فارغة؛ شيكات ذات صلة معوقة | `xxx` |
| `CF_TURNSTILE_SECRET_KEY`  | النص/الأمانة | لا       | تشكيلة &quot; Turnstile CAPHA &quot; (لإنشاء العنوان الجديد، وقانون التسجيل، وما إلى ذلك) | فارغة؛ شيكات ذات صلة معوقة | `xxx` |
| `ENABLE_GLOBAL_TURNSTILE_CHECK` | النص/الرمز JSON | لا   | (ب) يتطلب من شركة Turnstile CAPHA العالمية لجميع أشكال قطع الأخشاب (لوحة الدخان، وسجل المستخدم، وسجل كلمة السر)، مفاتيح من طراز Turnstile أعلاه | `false` | `true` |

## Telegram Bot Related Variables {#telegram-bot-related-variables}

| الاسم المتغير        | النوع      | المطلوب | الوصف                                                                 | التقصير/عندما يكون غير محدد | مثال |
| -------------------- | --------- | -------- | --------------------------------------------------------------------------- | -------------------- | ------- |
| `TELEGRAM_WEBHOOK_SECRET` | سرّ | لا | للتحقق من أن طلبات Webhook واردة من Telegram. اتركه دون ضبط للإبقاء على سلوك الإعدادات القديمة. راجع [Telegram](./feature/telegram.md#webhook-authentication). | — | — |
| `TG_MAX_ADDRESS`     | العدد    | لا       | الحد الأقصى لعدد صناديق البريد التي يمكن أن تكون مرتبطة بزجاجة Telegram Bot           | `5`                  | `5`     |
| `TG_BOT_INFO`        | النص      | لا       | يمكن أن تقلل المعلومات المحددة سلفاً من التردد على الشبكة العالمية                              | فارغة؛ طُرحت في وقت متأخر | `{}` |
| `TG_ALLOW_USER_LANG` | النص/الرمز JSON | لا       | السماح للمستعملين بتغيير اللغة عن طريق قيادة `/lang`                          | `false`              | `true`  |
| `ENABLE_TG_PUSH_ATTACHMENT` | النص/الرمز JSON | لا | يمكن إرسال ملحقات بريد إلكتروني عبر دفعة Telegram، 50MB لكل حد من الملفات | `false` | `true` |

> [!NOTE]
> (ز) يتطلب تشغيلية من طراز Telegram قطع البريد الإلكتروني، وقد تكون وحدة استخدام الفينول الخماسي الكلور ذات المستوى الحر محدودة، وقد تتسبب في انقطاع إرسال بريد إلكتروني كبير
>
> إذا كنت تريد قدرات البريد الإلكتروني الأقوى
>
> الإحالة إلى [عامل في مجال الثقة لاستخدامها كرمز لقطع البريد الإلكتروني](/ar/guide/feature/mail_parser_wasm_worker)

## Email Forwarding Related Variables {#email-forwarding-related-variables}

Admin or `SUBDOMAIN_FORWARD_ADDRESS_LIST` القواعد التي تستهدف عناوين في إطار المجالات المدرجة في القائمة `DOMAINS` وتتلقى إعادة الاستخدام تجهيزا للتخزين والاستخراج والإخطارات، ولكنها لا تتقدم أو تستعد تلقائيا مرة أخرى، وتتابع العناوين غير المعروفة الوضع القائم للرفض من جانب المتلقي، وتحتفظ هذه الأعاصير بالعجز؛ وتسمح &quot; بالبطولة الأصلية بعد إرسالها &quot; في قاعدة لحذف الأصل الحالي في نهاية تجهيز البريد بعد النجاح في التسليم. `FORWARD_ADDRESS_LIST` فقط إلى الأمام للعناوين الخارجية من خلال Cloudflare ولا تستخدم توصيل البريد الداخلي ولا يلزم نقل قاعدة البيانات.

| الاسم المتغير                     | النوع | المطلوب | الوصف                                                                              | التقصير/عندما يكون غير محدد | مثال   |
| --------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------- | -------------------- | --------- |
| `SUBDOMAIN_FORWARD_ADDRESS_LIST`  | JSON | لا       | التشكيلة الفرعية/القاعدة المرسلة، تدعم التصفية حسب النطاقات ونظم المصادر  | `[]`; disabled       | انظر أدناه |

> [!NOTE] SUBDOMAIN_FORWARD_ADDRESS_LIST Configur
>
> v1.2.0 added `sourcePatterns` and `sourceMatchMode` fields for filter by sender address regex:
>
> - `domains`: Target domain list, matches all domains if empty
> - `forward`: عنوان الوجهة الأمامية
> - `deleteOriginal` : تحذف النسخة الأصلية في نهاية تجهيز البريد بعد نجاح هذه القاعدة )العملية، الافتراضية، `false`(؛ والفشل الذاتي لا يحذفها؛ ووصلات البريد والحجز الأصلية تتوقف عن العمل بعد حذفها(
> - `sourcePatterns`: Source address regex list (optional)
> - `sourceMatchMode` : Match mode, `any` (match any, default) or `all` (match all)
> - `recipientPatterns`, `recipientMatchMode`: Optional recipient regex list and `any` (default) / `all` matching mode, using the same behavior as sender filters
>
> يجب أن تتطابق جميع مرشحات النطاق والمرسِل والمستلِم غير الفارغة. تُطابَق التعبيرات النمطية مع عنوان ظرف البريد كاملًا دون تمييز حالة الحروف، لا مع رؤوس MIME. مثال: `{"domains":["example.com"],"forward":"admin@example.com","recipientPatterns":["^[^@]*admin[^@]*@"]}` يوجّه العناوين التي تحتوي على `admin` إلى صندوق الإدارة الداخلي. إذا كان المستلِم الأصلي غير مسجل، عطّل «حظر استلام البريد للعناوين غير المعروفة». تبقى قواعد الرفض والتوجيه والحذف الحالية دون تغيير، ولا يلزم ترحيل قاعدة البيانات.
>
> The forwarding pattern limit is 200 characters. Review regular expressions for expensive backtracking; the length limit alone does not prevent ReDoS.
>
> ```toml
> SUBDOMAIN_FORWARD_ADDRESS_LIST = """
> [
>     {"domains":[""],"forward":"xxx1@xxx.com"},
>     {"domains":["subdomain-1.domain.com","subdomain-2.domain.com"],"forward":"xxx2@xxx.com"},
>     {"domains":["example.com"],"forward":"admin@xxx.com","sourcePatterns":[".*@github.com",".*@gitlab.com"],"sourceMatchMode":"any"}
> ]
> """
> ```

## متغيرات أخرى {#other-variables}

| الاسم المتغير           | النوع      | المطلوب | الوصف                                                                                                                                                                                                                                                   | التقصير/عندما يكون غير محدد | مثال   |
| ----------------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `ENABLE_ANOTHER_WORKER` | النص/الرمز JSON | لا       | ما إذا كان يمكن العمال الآخرين من تجهيز رسائل البريد الإلكتروني                                                                                                                                                                                                             | `false`              | `true`    |
| `ANOTHER_WORKER_LIST`   | JSON      | لا       | - إقامة اتحاد لعمال آخرين لتجهيز الرسائل الإلكترونية؛ ويمكن تشكيل عمال متعددين <br/> -تملأ بالكلمات الرئيسية وتتصل بالزاوية Workerطريقة (الاسم الافتراضي) `rpcEmail`)<br/> - `keywords` مطلوبة؛ وإلا فإن Worker ليس محفزا | `[]` | انظر أدناه |

> [!NOTE]
> `ANOTHER_WORKER_LIST`
>
> ```toml
> #ANOTHER_WORKER_LIST ="""
> #[
> #    {
> #        "binding":"AUTH_INBOX",
> #        "method":"rpcEmail",
> #        "keywords":[
> #            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
> #            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
> #        ]
> #    }
> #]
> #
> ```
