# واجهة بريد Miuix بثلاث لوحات

تعرض Miuix صناديق البريد وقائمة الرسائل والرسالة المفتوحة جنبًا إلى جنب. وتوفّر صندوق وارد موحّدًا وصفحة إدارة (`/admin`). تتوفر الواجهة بالصينية المبسّطة والإنجليزية.

[![واجهة بريد Miuix بثلاث لوحات](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

استخدم الـ Worker الحالي أو اتبع [دليل البدء السريع](./quick-start) لنشر الخدمة الخلفية. استورد المستودع في مشروع جديد على Cloudflare Pages بالإعدادات التالية:

- المجلد الجذري: `miuix_frontend`
- أمر البناء: `npm run build`
- مجلد الإخراج: `dist`
- متغير البيئة: `VITE_API_BASE=https://your-backend.example.com`

استبدل عنوان المثال بعنوان HTTPS للخدمة الخلفية دون `/api`. بعد النشر، افتح الصفحة الرئيسية وتحقّق من أن `/open_api/settings` يعيد بيانات بصيغة JSON.
