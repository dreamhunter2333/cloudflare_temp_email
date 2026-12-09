# البدء السريع {#quick-start}

## قبل أن تبدأ {#before-you-begin}

> [!IMPORTANT] يجب أن يكون المجال أولاً
> يعتمد هذا المشروع على Cloudflare Email Routing لإستقبال البريد الإلكتروني، لذا **أي مجال شرط مسبق صعب للانتشار**.
> التمكين Cloudflare Email Routing وتوفيرها DNS بعد نشر السجلات Workerأرسل رسالة إلى هنا [Email Routing](./email-routing) للطرق الفرعية و البنفسجية
> انظر [Cloudflare Email Routing](/ar/guide/email-routing) للتجهيز الكامل.

تحتاج إلى `good network environment` و(أ) `Cloudflare account`افتح الباب [Cloudflare لوحة كاميرا](https://dash.cloudflare.com/)

يرجى اختيار إحدى طرق النشر الثلاث التالية:

- [النشر عن طريق خط القيادة](/ar/guide/cli/pre-requisite)
- [النشر عن طريق المستعمل](/ar/guide/ui/d1)
- [Deploy via Github Actions](/ar/guide/actions/pre-requisite)

### ويمكنكم أيضاً أن تشيروا إلى الدروس المفصلة التي يقدمها المجتمع المحلي {#you-can-also-refer-to-detailed-tutorials-provided-by-the-community}

- ["الدليل النهائي لـ "الأصدقاء لبناء مالك Cloudflare Email (Domain Email)](https://linux.do/t/topic/316819/1)

## عملية الارتقاء {#upgrade-process}

أولاً، تأكد من نسختك الحالية، ثمّ زيارة [صفحة الإصدار](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) و [CHANGELOG page](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md) لأجد نسختك الحالية

> [!WARNING] تحذير
> توجيه الانتباه إلى `Breaking Changes` التي تتطلب `database SQL execution` أو `configuration changes`.

ثم استعراض جميع التغييرات من نسختك الحالية إلى الأمام، ملاحظة أن `Breaking Changes` تحتاج إلى `database SQL execution` أو `configuration changes`، في حين أن تحديثات السمات الأخرى يمكن تشكيلها حسب الحاجة.

ثم يرجى الرجوع إلى الوثائق الواردة أدناه لاستخدام `CLI` أو `UI` لإعادة نشر `worker` و `pages` على النشر السابق.

التحديث لا يعني تحرير القانون القديم الذي يجري بالفعل في Cloudflare هذا يعني إعادة نشر النسخة الجديدة من القطع الأثرية على القائمة Worker ونشر الصفحات:

- إذا كنت تستخدم النشر UI، تحميل آخر الإفراج `worker.js` و `frontend.zip`، ثم تحميلها مرة أخرى باستخدام نفس طريقة النشر.
- إذا كنت تستخدم GitHub Actions، تزامن شوكة الخاص بك أولا وإعادة تشغيل ما يقابلها من تدفق العمل.
- إذا تغيرت قاعدة بيانات قوائم التغيير، تشغيل التحديث في `Admin -> Quick Setup -> Database`أو تنفيذ المقابل SQL وفقاً D1 دليل.
- إذا كان الواجهة لا تزال تظهر خطأ قديم بعد التحديث، اختبار في نافذة غير مثبتة أو مخبأ واضح حتى يتوقف تحميل الأصول الأمامية القديمة.

### النشر عبر سطر الأوامر {#cli-deployment}

- [آخر D1 عبر خط القيادة](/ar/guide/cli/d1)
- [النشر Worker عبر خط القيادة](/ar/guide/cli/worker)
- [نشر الصفحات عن طريق خط القيادة](/ar/guide/cli/pages)

### النشر عبر لوحة التحكم {#ui-deployment}

- [آخر D1 عن طريق المستعمل](/ar/guide/ui/d1)
- [النشر Worker عن طريق المستعمل](/ar/guide/ui/worker)
- [نشر الصفحات عن طريق المستعمل](/ar/guide/ui/pages)

### النشر عبر GitHub Actions {#github-actions-deployment}

- [How to Configure Auto-Update with Github Actions](/ar/guide/actions/auto-update)
