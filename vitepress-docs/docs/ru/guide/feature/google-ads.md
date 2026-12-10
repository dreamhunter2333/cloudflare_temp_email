# Добавление рекламы Google на ваш сайт {#adding-google-ads-to-your-website}

Google Ads использует следующие две переменные. [Google AdSense](https://www.google.com/adsense/start/) Для ценностей:

```ini
VITE_GOOGLE_AD_CLIENT=ca-pub-123456
VITE_GOOGLE_AD_SLOT=123456
```

Объявления не загружаются, когда любая из переменных пуста. [Переменные Frontend](/ru/guide/frontend-vars) Для их типов и дефолтов.

## Развертывание CLI {#cli-deployment}

Добавьте обе переменные в `frontend/.env.prod`, а затем восстановите и разверните:

```bash
pnpm build --emptyOutDir
# For first deployment, you'll be prompted to create a project, fill in production for the production branch
pnpm run deploy
```

Видишь? [CLI Frontend развертывание](/ru/guide/cli/pages) Для полных шагов.

## Развертывание GitHub Actions {#github-actions-deployment}

Добавьте обе переменные в существующий секрет `FRONTEND_ENV`, а затем снова запустите рабочий процесс `Deploy Frontend`.

Видишь? [GitHub Actions Развертывание](/ru/guide/actions/github-action) Для полных шагов.

## Ручное развертывание ZIP {#manual-zip-deployment}

Редактируйте `app-config` в архиве `index.html` и используйте имена полей без префикса `VITE_`:

```html
<script id="app-config" type="application/json">
{
  "GOOGLE_AD_CLIENT": "ca-pub-123456",
  "GOOGLE_AD_SLOT": "123456"
}
</script>
```

Видишь? [Ручное развертывание ZIP](/ru/guide/ui/pages) Для полных шагов.
