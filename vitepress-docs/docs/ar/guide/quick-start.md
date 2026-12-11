# البدء السريع {#quick-start}

## النشر بمساعدة وكيل ذكاء اصطناعي {#deploy-with-an-ai-agent}

انسخ هذا الطلب إلى وكيل الذكاء الاصطناعي:

```text
ساعدني في نشر dreamhunter2333/cloudflare_temp_email باتباع دليل النشر الرسمي:
https://temp-mail-docs.awsl.uk/ar/guide/quick-start
تأكد أولًا من حساب Cloudflare ونطاق استقبال البريد، وما إذا كنت أنشر الخدمة لأول مرة أم أرقّي تثبيتًا قائمًا.
اعرض خطة النشر والموارد التي ستتغير، وانتظر موافقتي قبل إجراء أي تغييرات. لا تكشف الأسرار في المحادثة أو في عمليات إيداع Git.
بعد النشر، تحقق من الواجهة الأمامية والخادم وأرسل لي عنوانيهما.
```

## قبل أن تبدأ {#before-you-begin}

> [!IMPORTANT] يجب أن يكون لديك نطاق
> يعتمد المشروع على Cloudflare Email Routing لاستلام البريد، لذلك **يلزم نطاق خاص قبل النشر**.
> فعّل Cloudflare Email Routing وأضف سجلات DNS المطلوبة. بعد نشر Worker، اضبط توجيه البريد إليه. راجع [توجيه البريد](./email-routing) لإعداد النطاق الأساسي والنطاقات الفرعية.
> راجع [دليل Cloudflare Email Routing](/ar/guide/email-routing) لمعرفة خطوات الإعداد كاملة.

ستحتاج إلى اتصال بالإنترنت وحساب Cloudflare. افتح [لوحة تحكم Cloudflare](https://dash.cloudflare.com/).

يرجى اختيار إحدى طرق النشر الثلاث التالية:

- [النشر عبر سطر الأوامر](/ar/guide/cli/pre-requisite)
- [النشر عبر لوحة التحكم](/ar/guide/ui/d1)
- [النشر عبر GitHub Actions](/ar/guide/actions/pre-requisite)

### أدلة من المجتمع {#you-can-also-refer-to-detailed-tutorials-provided-by-the-community}

- [دليل المبتدئين لإنشاء خدمة بريد مؤقت بنطاق خاص على Cloudflare](https://linux.do/t/topic/316819/1)

## خطوات الترقية {#upgrade-process}

تحقق من نسختك الحالية ثم راجع [صفحة الإصدارات](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) و[سجل التغييرات](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md) للعثور عليها.

> [!WARNING] تحذير
> انتبه إلى التغييرات غير المتوافقة التي تستلزم تنفيذ أوامر SQL أو تعديل الإعدادات.

راجع جميع التغييرات التي تلت نسختك الحالية. نفّذ ما تتطلبه التغييرات غير المتوافقة من أوامر SQL أو تعديلات في الإعدادات، وفعّل الميزات الأخرى فقط إذا احتجت إليها.

استخدم دليل سطر الأوامر أو لوحة التحكم أدناه لإعادة نشر Worker وPages على المشروعين الحاليين.

الترقية تعني نشر ملفات الإصدار الجديد على مشروعَي Worker وPages الحاليين، ولا تتطلب تحرير الشفرة القديمة في لوحة تحكم Cloudflare.

- إذا كنت تنشر عبر لوحة التحكم، فنزّل `worker.js` و`frontend.zip` من أحدث إصدار وأعد رفعهما بالطريقة نفسها.
- إذا كنت تستخدم GitHub Actions، فزامن نسختك المتفرعة أولًا ثم أعد تشغيل سير العمل المطلوب.
- إذا شمل سجل التغييرات تعديلات على قاعدة البيانات، فنفّذ الترقية من `Admin -> Quick Setup -> Database` أو نفّذ أوامر SQL وفقًا لدليل D1.
- إذا استمر ظهور خطأ قديم في الواجهة بعد الترقية، فجرّب نافذة خاصة أو امسح ذاكرة التخزين المؤقت حتى لا يستمر المتصفح في تحميل الملفات القديمة.

### النشر عبر سطر الأوامر {#cli-deployment}

- [تحديث D1 عبر سطر الأوامر](/ar/guide/cli/d1)
- [نشر Worker عبر سطر الأوامر](/ar/guide/cli/worker)
- [نشر Pages عبر سطر الأوامر](/ar/guide/cli/pages)

### النشر عبر لوحة التحكم {#ui-deployment}

- [تحديث D1 عبر لوحة التحكم](/ar/guide/ui/d1)
- [نشر Worker عبر لوحة التحكم](/ar/guide/ui/worker)
- [نشر Pages عبر لوحة التحكم](/ar/guide/ui/pages)

### النشر عبر GitHub Actions {#github-actions-deployment}

- [إعداد التحديث التلقائي عبر GitHub Actions](/ar/guide/actions/auto-update)
