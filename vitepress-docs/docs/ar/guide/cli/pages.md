# Cloudflare Pages Frontend {#cloudflare-pages-frontend}

يمكنك أيضًا تجربة [واجهة Miuix ذات اللوحات الثلاث](../miuix_frontend) التي طوّرها المجتمع.

> [تحذير] الإشعار
> اختيار أحد الأساليب التالية

اركضوا إما طريقة نشر الصفحات من جذور المستودعات

## Deploy Worker with Frontend Assets {#deploy-worker-with-frontend-assets}

من أجل Worker طريقة الأصول، تبدأ بالتمام [Worker دليل النشر](./worker)بما في ذلك بناء الجبهة الاختيارية، تابعوا من خلال خطوته للانتشار `worker` دليل.

## وزع مستقل للجبهة والمساندة {#separate-frontend-and-backend-deployment}

> [!NOTE] SPA
> الصفحات تخدم الجذر `index.html` للطرق غير المطابقة مثل `/admin` عندما لا توجد أصول مطابقة أو عرف 404 صفحة `404.html` يُعيق ذلك التراجع. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

أول عملية نشر ستدفعك إلى إنشاء مشروع `production` إدخل `production`.

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

تعديل ملف `.env.prod`.

غير `VITE_API_BASE` إلى `worker` `url` التي أنشئت في الخطوة السابقة، ولا تضيف `/` في النهاية.

على سبيل المثال: `VITE_API_BASE=https://xxx.xxx.workers.dev`

اضبط لغة الواجهة الافتراضية باستخدام `VITE_DEFAULT_LANG`. رموز اللغات المدعومة: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. عند ترك القيمة فارغة أو إدخال رمز غير معروف، تُستخدم `zh`.

على سبيل المثال: `VITE_DEFAULT_LANG=en`

انظر [الخصومات](/ar/guide/frontend-vars) لأماكن أخرى.

```bash
pnpm build --emptyOutDir
# The first deployment will prompt you to create a project, for production branch enter production
pnpm run deploy
```

بعد النشر، يمكنك رؤية مشروعك في Cloudflare يمكنك أن تُخيّل مجالاً للعرف `pages`.

![صفحات](/readme_assets/pages.png)

## الطلبات المساندة المقدمة من خلال المهام الصفحة {#forward-backend-requests-through-page-functions}

ويمكن للطلبات المقدمة من وظائف الصفحات إلى دعم العامل أن تحقق أوقاتاً أسرع للاستجابة.

أول عملية نشر ستدفعك إلى إنشاء مشروع `production` إدخل `production`.

إذا كان الإسم الداعم لعمالك ليس `cloudflare_temp_email`، يرجى تعديل `pages/wrangler.toml`.

لضبط اللغة الافتراضية، إضافة `VITE_DEFAULT_LANG=en` إلى `frontend/.env.pages.local`الطلبات ذات المصدر لا تتطلب `VITE_API_BASE`انظر [الخصومات](/ar/guide/frontend-vars) لأماكن أخرى.

```bash
cd frontend
pnpm install
# If you want to enable Cloudflare Zero Trust, you need to use pnpm build:pages:nopwa to disable caching
pnpm build:pages
cd ../pages
pnpm run deploy
```
