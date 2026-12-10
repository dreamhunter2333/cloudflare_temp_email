# الخصومات {#frontend-variables}

التشكيلة الأمامية عامة في المسبح لا تضع كلمات السر أو مفاتيح API أو أي أسرار أخرى في هذه القيم

## أساليب التجمّع {#configuration-methods}

### ENV {#env}

فيما يتعلق بنشر القوات المسلحة الليبرية، تضاف المتغيرات إلى `frontend/.env.prod`بالنسبة Worker توزيع الأصول أو الصفحات واستخدامها `frontend/.env.pages.local`من أجل GitHub Actions `Deploy Frontend` سير العمل، وضع نفس المحتوى في `FRONTEND_ENV` سر المستودعات `Deploy Frontend with page function` تدفق العمل لا يقرأ هذا السر

```ini
VITE_API_BASE=https://temp-email-api.example.com
VITE_DEFAULT_LANG=en
```

انظر [CLI Deployment](/ar/guide/cli/pages) و [GitHub Actions النشر](/ar/guide/actions/github-action) لخطوات كاملة.

### index.html {#index-html}

عند استخدام واجهة مبنية مسبقاً `app-config` في `index.html`الأسماء الميدانية لا تستخدم `VITE_` Prefix:

```html
<script id="app-config" type="application/json">
{
  "API_BASE": "https://temp-email-api.example.com",
  "DEFAULT_LANG": "en"
}
</script>
```

تتقدم الحقول الموجودة في `app-config` على إعدادات البيئة المدمجة وقت البناء. فمثلًا، `"API_BASE": ""` يعني استخدام المصدر نفسه بدل الرجوع إلى `VITE_API_BASE`. لاستخدام قيمة البناء، احذف حقل `API_BASE` أو وسم `app-config`. راجع [النشر اليدوي بملف ZIP](/ar/guide/ui/pages).

## المراجع المتغيرة {#variable-reference}

وليس هناك حاجة إلى متغير في المواجهات لكل طريقة من طرق النشر. `VITE_API_BASE` لا يشترط إلا عندما يتم نشر الجبهة والساندة بشكل منفصل، ويجب على المصفح أن يطلب إلى Worker المجال مباشرة، دعه فارغاً من أجل النشرات ذات المصدر، مثل Worker الأصول أو الصفحات المهمة

| ENV Variable | `app-config` | المطلوب | النوع | التقصير | الوصف |
| --- | --- | --- | --- | --- | --- |
| `VITE_API_BASE` | `API_BASE` | يعتمد على النشر | النص | فارغة | الخلفية API الجذر العادم يبدأ `https://` و بدون أثر `/`القيمة الفارغة تستخدم نفس الأصل API |
| `VITE_DEFAULT_LANG` | `DEFAULT_LANG` | لا | النص | `zh` | اللغة الافتراضية: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` |
| `VITE_CF_WEB_ANALY_TOKEN` | `CF_WEB_ANALY_TOKEN` | لا | النص | فارغة | Cloudflare Web Analytics Token |
| `VITE_IS_TELEGRAM` | `IS_TELEGRAM` | لا | Polean | `false` | ما إذا كان يمكن Telegram Mini Appانظر [Telegram الاتحاد](/ar/guide/feature/telegram) |
| `VITE_GOOGLE_AD_CLIENT` | `GOOGLE_AD_CLIENT` | لا | النص | فارغة | هوية العميل (غوغل) [Google Ads Configuration](/ar/guide/feature/google-ads) |
| `VITE_GOOGLE_AD_SLOT` | `GOOGLE_AD_SLOT` | لا | النص | فارغة | Google AdSense Slot ID; see [Google Ads Configuration](/ar/guide/feature/google-ads) |
