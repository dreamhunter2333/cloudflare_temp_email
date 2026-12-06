# Agregar Google Ads a tu sitio web {#adding-google-ads-to-your-website}

Google Ads utiliza las siguientes dos variables. Para los valores, consulte [Google AdSense](https://www.google.com/adsense/start/):

```ini
VITE_GOOGLE_AD_CLIENT=ca-pub-123456
VITE_GOOGLE_AD_SLOT=123456
```

Los anuncios no se cargan cuando alguna variable está vacía. Consulte [Variables de Frontend](/es/guide/frontend-vars) para sus tipos y valores por defecto.

## Despliegue CLI {#cli-deployment}

Añada ambas variables a `frontend/.env.prod`, luego reconstruya y despliegue:

```bash
pnpm build --emptyOutDir
# For first deployment, you'll be prompted to create a project, fill in production for the production branch
pnpm run deploy
```

Véase [Despliegue Frontend CLI](/es/guide/cli/pages) para los pasos completos.

## Despliegue GitHub Actions {#github-actions-deployment}

Añada ambas variables al secret `FRONTEND_ENV` existente, y luego ejecute nuevamente el flujo de trabajo `Deploy Frontend`.

Véase [GitHub Actions Deployment](/es/guide/actions/github-action) para los pasos completos.

## Manual de despliegue ZIP {#manual-zip-deployment}

Edita `app-config` en `index.html` del archivo y utiliza los nombres de los campos sin el prefijo `VITE_`:

```html
<script id="app-config" type="application/json">
{
  "GOOGLE_AD_CLIENT": "ca-pub-123456",
  "GOOGLE_AD_SLOT": "123456"
}
</script>
```

Véase [Manual de despliegue ZIP](/es/guide/ui/pages) para los pasos completos.
