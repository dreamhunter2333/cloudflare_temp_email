# أضف "جوجل آدس" إلى موقعك الشبكي {#adding-google-ads-to-your-website}

ويستخدم غوغل آدس المتغيرين التاليين. [Google Adsense](https://www.google.com/adsense/start/) بالنسبة للقيم:

```ini
VITE_GOOGLE_AD_CLIENT=ca-pub-123456
VITE_GOOGLE_AD_SLOT=123456
```

الإعلانات لا تحمل عندما يكون أي من المتغيرات فارغة [الخصومات](/ar/guide/frontend-vars) لأنواعهم وبقاياهم

## CLI Deployment {#cli-deployment}

يضاف المتغيران إلى `frontend/.env.prod`، ثم إعادة بناء ونشر:

```bash
pnpm build --emptyOutDir
# For first deployment, you'll be prompted to create a project, fill in production for the production branch
pnpm run deploy
```

انظر [CLI Frontend Deploy](/ar/guide/cli/pages) من أجل الخطوات الكاملة

## GitHub Actions Deploy {#github-actions-deployment}

يضاف المتغيران إلى السر الموجود حالياً من طراز `FRONTEND_ENV`، ثم يديران تدفق العمل من طراز `Deploy Frontend` مرة أخرى.

انظر [GitHub Actions النشر](/ar/guide/actions/github-action) من أجل الخطوات الكاملة

## كتيب نشر القوات المسلحة الليبرية {#manual-zip-deployment}

Edit `app-config` في المحفوظات `index.html` واستخدام الأسماء الميدانية بدون `VITE_` Prefix:

```html
<script id="app-config" type="application/json">
{
  "GOOGLE_AD_CLIENT": "ca-pub-123456",
  "GOOGLE_AD_SLOT": "123456"
}
</script>
```

انظر [كتيب نشر القوات المسلحة الليبرية](/ar/guide/ui/pages) من أجل الخطوات الكاملة
