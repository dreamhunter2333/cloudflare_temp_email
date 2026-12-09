# Cloudflare Workers {#cloudflare-workers-backend}

> [تحذير] ملاحظة
> The `worker.dev` domain is not accessible in China, please use a custom domain.

1. Click `Compute (Workers)` - ⁇  `Workers & Pages` - ⁇  `Create`

    ![خلق عامل](/ui_install/worker_home.png)

2. Select `Worker`, influence `Create Worker`, modify the name and then read `Deploy`

    ![عامل واحد](/ui_install/worker-1.png)
    ![عامل(2)](/ui_install/worker-2.png)

3. عودي إلى `Workers & Pages`اعثر على Worker أنت فقط خلقت، نقر `Settings` -> `Runtime`وتحقق من تاريخ تطابقه

    ![ساعات العمل](/ui_install/worker-runtime.png)

    > [!NOTE]
    > لموعد التوافق `2026-08-04` أو لاحقاً Cloudflare التمكين Node.js التوافق من قِبل التقصير، لذا أنت لا تحتاج إلى إضافة `nodejs_compat` يدوياً، إذا كان موجوداً Worker استخدام تاريخ سابق للتوافق، تحديث التاريخ بعد الاختبار أو الاستمرار في إضافة `nodejs_compat` يدوياً، التشكيلات الموجودة لا تحتاج إلى إزالة العلم.
    >
    > مع تاريخ سابق للتوافق ولا علم، تشمل الأخطاء المشتركة `No such module "path"` و `No such module "node:stream"`والواجهة قد تظهر فقط `Network Error`انظر [Cloudflare Node.js التوافق](https://developers.cloudflare.com/workers/runtime-apis/nodejs/).

4. الحمولة [worker.js](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker.js)

5. عودي إلى `Overview`اعثر على العامل الذي صنعته للتو `Edit Code`امسح الملف الأصلي، احمله `worker.js`ونقر `Deploy`

    > [!NOTE]
    > لتحميل، النقرة الأولى (إكسبلورر) في القائمة اليسرى
    > ثمّ يَلْقُّ الحقّ في نافذة قائمةِ الملفاتِ ويَجِدُ `Upload` في قائمةِ السياقِ،
    > يرجى الرجوع إلى الشاشات الواردة أدناه، لا تخلق يدوياً مساراً من قبيل `\worker.js` في المحرّر، إن فشل الإنقاذ `No file system handle registered (\worker.js)`عودي إلى قائمة ملفات المستكشفين و ارفعي يديكِ اليمنى `worker.js`وبعد ذلك نقر `Deploy`.
    >
    > المرجع: [المسائل 156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![عامل 3](/ui_install/worker-3.png)

    ![عبء العمل](/ui_install/worker-upload.png)

6. Click `Settings` - ⁇  `Variables and Secrets`, addتغيرات كما هي مبينة في الصورة

    ![عامل -فار](/ui_install/worker-var.png)

    > [!NOTE] ملاحظة
    > لمزيد من التكوين المتغير، يرجى النظر [Worker الوثائق المتغيرة](/ar/guide/worker-vars)
    >
    > ملاحظة أن اقتباسات الخارجية ليست ضرورية لمتغيرات شكل الخيط
    >
    > For `USER_ROLES`يرجى تحديد الشكل التالي: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`

    القائمة المتغيرة الموصى بها

    | الاسم المتغير              | النوع        | الوصف                                                            | مثال                              |
    | -------------------------- | ----------- | ---------------------------------------------------------------------- | ------------------------------------ |
    | `PREFIX`                   | النص        | ويمكن حذف الافتراض الافتراضي الذي يُستند إليه فيما يتعلق بأسماء البريد الإلكتروني الجديدة إذا لم تكن هناك حاجة إلى أي ترتيب مسبق | `tmp`                                |
    | `DOMAINS`                  | JSON        | جميع مجالات البريد الإلكتروني المؤقت، تدعم مجالات متعددة             | `["awsl.uk", "dreamhunter2333.xyz"]` |
    | `JWT_SECRET`               | النص/الأمانة | Secret for generating JWT, JWT is used for login and authentication    | `xxx`                                |
    | `ADMIN_PASSWORDS`          | JSON        | كلمة مرور آدمين كونلي، لا يسمح بوصولها إذا لم يتم تشكيلها   | `["123", "456"]`                     |
    | `ENABLE_USER_CREATE_EMAIL` | النص/الرمز JSON   | :: ما إذا كان يسمح للمستعملين بصنع رسائل إلكترونية، لا يسمح لهم إذا لم يُشكلوا | `true`                               |
    | `ENABLE_USER_DELETE_EMAIL` | النص/الرمز JSON   | ما إذا كان يسمح للمستعملين بحذف الرسائل الإلكترونية، لا يسمح لهم إذا لم يكن مصمما | `true`                               |

    جيل عشوائي `JWT_SECRET` مع `openssl rand -hex 32`استخدمي خاصتك `ADMIN_PASSWORDS` إذا سمحتم بدخول كلمة الإصدار

7. Click `Settings` -> `Bindings`النقر `Add Binding`أدخلي الاسم كما هو موضح، إختاري D1 قاعدة بيانات أنت فقط خلقت، والنقر `Add Binding`

    > [!NOTE] Important
    > ملاحظة: الاسم الملزم `D1 Database` يجب أن يكون هنا `DB` في الطابق العلوي، إذا كان المُلزم مُسمّى `db`, `DATABASE`أو أي شيء آخر `/open_api/settings` و `/admin/*` سوف تفشل أعراض الجبهات المشتركة هي `map` خطأ أو خطأ في البداية `Network Error`.

    ![الملزمات العمالية](/ui_install/worker-bindings.png)

    ![العامل(د-1)](/ui_install/worker-d1-1.png)

    ![العامل(د-1-2)](/ui_install/worker-d1-2.png)

8. Click `Settings` -> `Triggers`هنا يمكنك أن تضيف مجالك الخاص أو يمكنك استخدام التوليد الآلي `*.workers.dev` المجال: تسجيل هذا المجال، كما هو مطلوب عند نشر الجبهة في وقت لاحق.

    > [!NOTE]
    > فتح `worker` `url`، إذا عرض `OK`، فإن النشر ناجح
    >
    > افتح الباب `/health_check`إذا كانت تظهر `OK`النشر ناجح
    >
    > فتحة `/open_api/settings`؛ وإذا عادت JSON، فإن الأماكن العامة التي تحتاج إليها الجبهة تعمل، تحقق من ذلك قبل نشر الصفحات.

    ![عامل 3](/ui_install/worker-3.png)

9. إذا أردت أن تُمكّن من سمّية تسجيل المُستعمل وتحتاج إلى إرسال تحقق إلكتروني، عليك أن تُنشئ `KV` (كاشي)، يمكنك تجاوز هذه الخطوة إن لم تكن مطلوبة.

    > [!NOTE] Important
    > إذا أردت أن تُمكّن من سمّية تسجيل المُستعمل وتحتاج إلى إرسال تحقق إلكتروني، عليك أن تُنشئ `KV` (كاشي)، يمكنك تجاوز هذه الخطوة إن لم تكن مطلوبة.
    >
    > Note that the binding name for `KV` here must be `KV`

    Click `Storage & Databases` - ⁇  `KV` - ⁇  `Create Namespace`, as shown in the image, influence `Create Namespace`

    ![عامل/كب](/ui_install/worker-kv.png)

    ![عامل/كب-0](/ui_install/worker-kv-0.png)

    ثم نقر `Settings` -> `Bindings`النقر `Add Binding`أدخلي الاسم كما هو موضح، إختاري KV أنت فقط خلقت، ونقر `Add Binding`

    ![الملزمات العمالية](/ui_install/worker-bindings.png)

    ![عامل/كتف-1](/ui_install/worker-kv-1.png)

    ![عامل/كلاف-2](/ui_install/worker-kv-2.png)

10. Telegram Bot Configur

    > [!NOTE]
    > إذا كنت لا تحتاج Telegram Bot، يمكنك تخطي هذه الخطوة

    من فضلك خلق أولا Telegram Botثم الحصول على `token`أضف `token` إلى `Variables and Secrets`الاسم المتغير: `TELEGRAM_BOT_TOKEN`

11. إذا كنت ترغب في استخدام المهمة المقررة لتنظيف البريد الإلكتروني في الصفحة المخصصة، تحتاج إلى إضافة مهمة مقررة في `Settings` - ⁇  `Trigger Events` - ⁇  `Cron Triggers`.

    > [!NOTE]
    > مختارة `cron` التعبير، يَدخلُ `0 0 * * *` (يعني هذا التعبير تشغيل يومية عند منتصف الليل)، النقر `Add` لتضيفي، أرجوك عدل هذا التعبير وفقاً لاحتياجاتك.
    >
    > التنظيف الآلي في صفحة الإصدار ليس كافياً بحد ذاته، يجب أن تضيف مُتجر "كرون" Worker's `scheduled` الحدث يُدار فعلاً عندما D1 يصل حجمه إلى الحد الأقصى، الكتابة تفشل `D1_ERROR: Exceeded maximum DB size`لا يمكن تخزين البريد الجديد والاعراض هي " البريد يتوقف فجأة عن الوصول" وحذف بعض الرسائل يجعلها تعمل مرة أخرى"

قبل اختبار البريد القادم، وضع البريد الإلكتروني Routing وتوجيه قاعدة الصيد إلى المنتشرة Worker. [Email Routing](../email-routing)
