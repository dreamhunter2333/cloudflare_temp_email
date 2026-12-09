# FAQ {#faq}

> [!NOTE] ملاحظة
> إذا لم تجد حلا هنا، يرجى البحث أو الطلب في `Github Issues`، أو يسأل في مجموعة Telegram.

## معلومات عامة {#general}

| المسألة                                                  | الحلول                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| إرسال رسائل إلكترونية إلى عناوين مصدق عليها المرسلة باستخدام Cloudflare Workers | استخدام CF ل API وللإرسال، لا يقدم سوى الدعم للعناوين المتلقية المتجهة إلى الصندوق المركزي لمواجهة الطوارئ، أي عناوين الوجهة المرسلة من الصندوق المركزي لمواجهة الطوارئ. |
| المجالات المتعددة الملزمة                               | كل مجال يحتاج إلى مصادرة البريد الإلكتروني المرسل إلى العامل                                         |
| Subdomain cannot receivemail                         | Review the fixed and random subdomain setups in [Email Routing](./email-routing)- جميع المصيد متاح على نطاق البيكس. |
| إعادة إنشاء صندوق بريد سبق استخدامه يظهر أن العنوان موجود بالفعل | قد يكون العنوان قد تم اعادة صياغته أو ربطه بمستعمل آخر بعد انتهاء صلاحيته أو عدم وجوده، لذا لا يمكن للمستعمل العادي أن يسترجعه مباشرة، إذا كان لديك تصريح للدخول، ابحث عن العنوان في قائمة العنوان الإصطناعي، واحصل على العنوان الإبداعي، ثم ربطه بالمستعمل المستهدف مرة أخرى. |

## Worker {#worker-related}

| المسألة                                                              | الحلول                                                                    |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Uncaught Error: No such module "path". imported from "worker.js"` | [المرجع](/ar/guide/ui/worker)                                            |
| `No such module "node:stream". imported from "worker.js"`          | [المرجع](/ar/guide/ui/worker)                                            |
| `Subdomain cannot send emails`                                     | [المرجع](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515) |
| `Failed to send verify code: No balance`                           | وضع رسائل بريدية غير محدودة في صورة تنبيهية أو زيادة الحصص على صفحة الإذن بالإرسال |
| `GitHub OAuth unable to get email` / `[400]: Failed to get user email from OAuth2 provider` | The GitHub يقرأ النموذج `email` الميدان من `https://api.github.com/user`إذا كان GitHub الحساب يخفي بريده الإلكتروني العام هذا الحقل `null`اختيار `Public email` في GitHub لمحة عامة أو تغيير `User Info URL` إلى `https://api.github.com/user/emails`, `User Email Key` إلى `$[?(@.primary==true)].email`و `Scope` إلى `user:email` |
| `Cannot read properties of undefined (reading 'map')` أثناء عملية الاستهلال | تحقق أولاً ما إذا كان `/open_api/settings` يعيد البيانات الصحيحة. Worker النشر، وهذا يعني عادة Worker المتغيرات لم تكن مصممة بشكل صحيح لذا تحقق JSON- متغيرات سابقة مثل `DOMAINS` و `ADMIN_PASSWORDS`- إذا حدث ذلك في نشر الصفحات لأن الطلبات تذهب إلى العنوان الداعم الخاطئ، تواصل مع القسم المعنون &quot; الصفحة &quot; أدناه: |
| Worker backend opens as `OK`, but every frontend request shows `Network Error` | أولاً افتحوا الجبهة في نافذة إنكونيتو لاستبعاد مجموعة من الجبهات القديمة Cloudflare لا تطبق على وسائل الأمن مثل الهجوم أو قتال العظام أو تحدي المناوشات API المجال؛ وتلك التحديات التي تواجه المصفوفينAPI الطلبات والسطحية `Network Error` |
| توقف البريد فجأة عن الوصول، وحذف بعض الرسائل يجعلها تعمل مرة أخرى، وتظهر سجلات Worker `D1_ERROR: Exceeded maximum DB size` | The D1 قاعدة البيانات وصلت إلى الحد الأقصى لحجم قاعدة البيانات الواحدة ولم يعد بإمكانها الكتابة `raw_mails`- تحذف الرسائل القديمة، وتسمح بالتنظيف الآلي في نقابة الزملاء، والتأكد من أن Worker لديه `Settings -> Trigger Events -> Cron Triggers` الجدول الزمني؛ وإلا فإن عمليات التنظيف المضغوطة لن تجري تلقائياً |

## الصفحات ذات الصلة {#pages-related}

| المسألة           | الحلول                                                  |
| --------------- | --------------------------------------------------------- |
| `Network Error` | First use incognito mode or clear browser cache and DNS cache; then inspect the failed request URL, status code, and response body in the browser DevTools Network panel |
| ويظهر نشر الصفحات `map` خطأ، أو API طلبات من قبيل `/admin/users` / `/admin/new_address` العودة `405 Method Not Allowed` | هذا عادةً سببه عنوان خلفي غير صحيح `VITE_API_BASE`(أ) دخل الاتحاد الثوري للقوات المسلحة الثورية عند توليد الزبدة في دليل وحدة التفتيش المشتركة، أو `FRONTEND_ENV`: بالنسبة للانفصال عن الجبهة/النشر الخلفي الذي يتحدث مباشرة إلى Workerيجب أن تكون الخلفية Worker API (جذر (يورل `https://`ولا أثر له `/`; إذا استخدمت `PAGE_TOML` لإستدعاء طلبات الدعم من خلال مهام الصفحة، `VITE_API_BASE` ويمكن تركها فارغة لاستخدام الطلبات ذات المنشأ)٦(. [النشر الأمامي](/ar/guide/ui/pages) |
| Rereshing page or directly visiting `/admin`, `/user` returns 404 | تحققي من أن الحمولة تحتوي على أعلى مستوى `404.html`الصفحات تعود إلى `index.html` إذا لم يتمكن من العثور على موجود أو على رقم 404 للمسار. [النشر مقدما](./ui/pages) |
| وتظهر شركة &quot; أدمين لوغاريين &quot; `Network Error`، والطلب هو `/open_api/admin_login`. | تحقق من ذلك API الجذر الذي يستخدمه (يورل) عندما يولد زهرة الواجهة هو Worker المجال، وليس مجال الصفحات؛ ويجب ألا يشمل ذلك `/admin`, `/api`أو أثر `/`- يؤكد أيضا أن الرد ليس ردا Cloudflare التحدي الأمني الصفحة |

## إرسال البريد الإلكتروني {#email-sending-related}

| المسألة           | الحلول                                                  |
| --------------- | --------------------------------------------------------- |
| تم تحديد `DEFAULT_SEND_BALANCE` ولكن لا يزال الحصول على `No balance` | اعيدي الصفحة أو حاولي إرسالها أولاً `DEFAULT_SEND_BALANCE > 0`النظام لا يشرع إلا في تحديد الحصة الافتراضية للعناوين التي لديها **لا `address_sender` الصف الثاني**الصفوف القائمة - بما في ذلك الإرث `balance = 0 && enabled = 0` ولا تعدل الصفوف، والأجسام المشوهة، والأصفاد المخصصة - بأي شكل من الأشكال، ويجب أن يعادها يدوياً شخص مسمّى (المعيار + التوازن المحدد)، وبدلاً من ذلك، تضاف العنوان إلى &quot; لا حدود للنشر &quot; في مجموعة المواد المخصصة، أو أن تكون مهيأة. `NO_LIMIT_SEND_ROLE` |
| Error: `Please enable resend or smtp for this domain` | يجب أن تخدع نفسك `RESEND_TOKEN` أو `SMTP_CONFIG` أولاً، انظر [Conigure Email Sending](/ar/guide/config-send-mail) |
| `SMTP_CONFIG` configured but sending fails | تأكد من JSON المفتاح **مجال إرسالك الخاص** (e.g. `your-domain.com`ليس المثال `awsl.uk`انظر [Conigure Email Sending](/ar/guide/config-send-mail#send-emails-using-smtp) |

## عامل البريد ذو الصلة {#mail-client-related}

| المسألة           | الحلول                                                  |
| --------------- | --------------------------------------------------------- |
| Set `ENABLE_ADDRESS_PASSWORD` but Foxmail/Outlook cannot login | `ENABLE_ADDRESS_PASSWORD` فقط يُمكّنُ "اللوج كلمة مرورِ الزوجةِ" APIإنه كذلك **لا** 1 - المعيار IMAP/SMTP خدمة، لاستعمال عملاء البريد، عليك نشر [SMTP/IMAP خدمات الادعاء](/ar/guide/feature/config-smtp-proxy) |

## Telegram Bot {#telegram-bot}

| المسألة                                                                      | الحلول                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Telgram Bot failed to get email: 400: Bad Request:BUTTON_URL_INVALID`    | Tg mini appL is incorrect, should be the pages URL          |
| `Telegram bot bind error: bind adress count reach the limit`               | الحاجة إلى تحديد متغير للعامل `TG_MAX_ADDRESS`                   |

## الأعمال المتعلقة بالأخشاب {#github-actions}

| المسألة                                                      | الحلول                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Upstream Sync` reports `workflow scope or permission to merge` | (التوكن) يفتقر إلى الرخصة لربط ملفات سير العمل `UPSTREAM_SYNC_TOKEN` مع `Contents: Read and write` و `Workflows: Read and write` من أجل شوكة الخاص بك [تشكيلة التحديث الآلي](/ar/guide/actions/auto-update)- الاستخدام كبديل `Sync fork` على صفحة المستودعات ليتزامن يدوياً |
| بعد نشر عمل (جيثوب)، تظهر القوات البحرية المركزية دائماً فرعاً في ما قبل المقابلة | الذهاب إلى صفحات CF تأكيد أن فرع الجبهة يطابق فرع نشر جبهة عمل جيثوب |
| Use GitHub Actions auto-update while forwarding backend requests through Page Functions | تمكين `Deploy Frontend with page function` سير العمل وتسييره `PAGE_TOML` سرّ، عُلم. `pages/wrangler.toml` إلى `PAGE_TOML`ثم تغير `service` إلى... Worker اسم خلفي، يستخدم تدفق العمل هذا الطلبات ذات المصدر ولا يحتاج إلى `FRONTEND_ENV` |
