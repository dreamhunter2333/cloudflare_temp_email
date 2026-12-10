# Configure Telegram Bot {#configure-telegram-bot}

جربها هنا [@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning ملاحظة
ولا تدعم شهادة القيد في نطاق التردد `worker.dev` للعامل من قِبل Telegram، يرجى استخدام نطاق عرفي عند تشكيل Telegram Bot.
:::

> [!NOTE]
> إذا كنت تريد استخدام Telegram Bot، يرجى ربط `KV` أولا
>
> إذا كنت لا تحتاج Telegram Bot، يمكنك تخطي هذه الخطوة
>
> إذا كنت تريد Telegram أن يكون لديها قدرات أقوى في مجال فرز الرسائل الإلكترونية، وأن تشير إلى [عامل في مجال الثقة لاستخدامها كرمز لقطع البريد الإلكتروني](./mail_parser_wasm_worker)

## Telegram Bot Configur {#telegram-bot-configuration}

من فضلك خلق أولا Telegram Botالحصول على `token`ثم تنفيذ الأمر التالي لإضافة `token` الأسرار

> [!NOTE]
> إذا وجدته مقلقاً يمكنك أيضاً أن تضعه في نص عادي تحت `[vars]` في `wrangler.toml`، لكن هذا لا يوصى به

إذا أنت منتشر عبر UI، يمكنك إضافة ذلك تحت `Variables and Secrets` في واجهة Cloudflare UI

```bash
# Switch to worker directory
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### مصادقة Webhook {#webhook-authentication}

احفظ قيمة مخصّصة باسم `TELEGRAM_WEBHOOK_SECRET` في أسرار Worker. يجب أن يتألف السر من 1 إلى 256 محرفًا من الأحرف اللاتينية (`A–Z` أو `a–z`) أو الأرقام أو الشرطة السفلية (`_`) أو الواصلة (`-`). يمكن استخدام قيمة عشوائية بطول 32 بايت مرمّزة بالنظام الست عشري. للبوت الجديد، اضبط السر قبل الضغط على **تهيئة**.

تستمر البوتات الحالية في العمل إذا لم يُضبط السر أو كانت قيمته فارغة. لتفعيل التحقق، اضبط السر في Worker ثم اضغط على **تهيئة** مرة أخرى. يمكنك أيضًا تسجيل عنوان URL الحالي عبر `setWebhook` في Telegram باستخدام قيمة `secret_token` نفسها قبل ضبط السر في Worker. اترك `drop_pending_updates` دون ضبط للاحتفاظ بالتحديثات المعلّقة. أثناء الانتقال، قد تُرفض الطلبات التي لا تحمل السر المطابق برمز HTTP 401. يعيد Telegram محاولة تسليمها ويحتفظ بالتحديثات غير المسلّمة لمدة تصل إلى 24 ساعة.

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## Bot {#bot}

- يمكن أن يضع مستخدمين للقائمة البيضاء
- Click `Initialize` to complete the formation.
- Click `View Status` to check the current formation status.

![برقية](/feature/telegram.png)

## تغيير اللغة {#language-switching}

> [!NOTE]
> تتوفر ميزة اختيار اللغة منذ الإصدار 1.2.0.

لتغيير اللغة، استخدم `/lang <رمز اللغة>`. الرموز المتاحة: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`.

### تفعيل اختيار اللغة {#enable-language-switching}

فعّل `TG_ALLOW_USER_LANG = true` في متغيرات Worker للسماح للمستخدمين بتغيير اللغة.

### الاستخدام {#usage}

- `/lang zh` — التبديل إلى الصينية
- `/lang en` — التبديل إلى الإنجليزية
- `/lang` — عرض اللغة الحالية واللغات المتاحة

يُحفظ اختيار كل مستخدم بشكل مستقل في KV.

## Per-User Mail Push {#per-user-mail-push}

Telegram Bot الدعم **إخطارات الدفع لكل مستعمل**- بعد أن يربط المستخدم عنوانا ما، تُدفع رسائل البريد الإلكتروني الواردة في ذلك العنوان تلقائيا إلى المستعمل المناظر.

### تدفق العمال المستخدم {#user-workflow}

1. ابحث عن قاربك المنتشر في Telegram
2. Use `/new [name@domain]` to create a new address, or `/bind <credential>` to bind an existing address
3. ذات مرة، سوف تفعل **تلقّي إشعارات بالدفع تلقائياً** عندما يستلم العنوان البريد
4. إستعملْ `/address` لرُؤية عناوينِكَ المُحدّدةِ
5. استخدام `/unbind <address>` لكشف عنوان

> [!TIP]
> يمكن لكل مستخدم أن يربط حتى العنوانين `TG_MAX_ADDRESS` (العجز 5)

### Global Push {#global-push}

يمكن للأدمان أن يمكّن **دفعة البريد العالمي** في الفريق المخصص تحت `Settings` -> `Telegram`دفع جميع الرسائل الإلكترونية إلى قائمة محددة Telegram هويات المستخدم

- `enableGlobalMailPush`: Enable global push
- `globalMailPushList`: List of Telegram user IDs to receive global push

> [!NOTE]
> ويمكن أن تعمل دفعة دفعة عالمية ودفعة للمستعمل الواحد في آن واحد، وإذا كان العنوان ملزماً لمستعمل موجود أيضاً في قائمة الدفع العالمية، فإنهما سيتلقىان إخطارين.

### Attachment Push {#attachment-push}

> [!NOTE]
> وهذه السمة متاحة منذ صدور القرار v1.5.0

اضبط `ENABLE_TG_PUSH_ATTACHMENT = true` لإرسال المرفقات إلى Telegram في مجموعات وسائط. تحتاج كل مجموعة إلى ملفين على الأقل؛ فلا يُرسل المرفق الفردي ولا الدفعة الأخيرة المكوّنة من ملف واحد.

- الحد الأقصى لحجم الملف الواحد هو 50 ميغابايت (حد أقصى من Telegram Bot API)، وتُغنى عن الإضرار بحجم كبير
- ملحقات متعددة ترسل في خفافيش عبر `sendMediaGroup`، حتى 6 لكل دفعة
- ويشمل الملحق الأول المرسل والموضوع كاختطاف

## Mini App {#mini-app}

يمكن نشرها عبر خط القيادة أو واجهة UI

### النشر UI {#ui-deployment}

[EN: Cloudflare Pages](/ar/guide/ui/pages)

> [!NOTE]
> نزّل حزمة [telegram-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip).
>
> عدّل ملف `index-xxx.js` داخل الحزمة، حيث يشير `xxx` إلى الجزء المتغيّر من اسم الملف.
>
> ابحث عن `https://temp-email-api.xxx.xxx` واستبدله بعنوان Worker، ثم أعد ضغط الملفات وانشر الحزمة المعدلة.

### خط القيادة {#command-line-deployment}

```bash
cd frontend
pnpm install
```

Create `.env.prod` in `frontend` from `.env.example` on the first deployment, Use the command for your shell below.

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

Edit `.env.prod` before building. Set `VITE_IS_TELEGRAM=true` and replace the example `VITE_API_BASE` with your deployed Worker ’s HTTPS URL without a tracking slash.

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

يستعاض عن `YOUR_TELEGRAM_PAGES_PROJECT` بإسم مشروع الصفحات المحجوز لشركة Mini App. Set the dedicated Mini App Pages project’s production branch to `production`. Both deployment commands below target that branch.

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> مستعملو النوافذ: لا يعمل متغير بيئة الـ `VITE_IS_TELEGRAM=true` في نُصّات النفاثة (Npm) على ويندوز.
> يرجى وضع `VITE_IS_TELEGRAM=true` في ملف `.env.prod` يدويا، ثم استخدام قيادة البناء العادية بدلا من ذلك:
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- وبعد النشر، يرجى ملء الموقع الشبكي URL في `Settings` - ⁇  `Telegram Mini App` page `Telegram Mini App URL` في العمود الفقري.
- رجاءً أعدم `/setmenubutton` في `@BotFather`ثم أدخل عنوانك على الإنترنت لوضع `Open App` الزر في الزاوية اليسرى السفلى
- يرجى تنفيذ `/newapp` في `@BotFather` لإنشاء تطبيق جديد وتسجيل التطبيق الصغير.
