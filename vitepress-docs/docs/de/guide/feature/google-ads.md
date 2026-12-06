# Hinzufügen von Google Ads zu Ihrer Website {#adding-google-ads-to-your-website}

Google Ads verwendet die folgenden zwei Variablen. Die Werte finden Sie in [Google AdSense](https://www.google.com/adsense/start/):

```ini
VITE_GOOGLE_AD_CLIENT=ca-pub-123456
VITE_GOOGLE_AD_SLOT=123456
```

Anzeigen werden nicht geladen, wenn entweder Variable leer ist. Siehe [Frontend-Variablen](/de/guide/frontend-vars) für ihre Typen und Standardwerte.

## CLI-Deployment {#cli-deployment}

Fügen Sie beide Variablen in `frontend/.env.prod` hinzu, dann neu bauen und deployen:

```bash
pnpm build --emptyOutDir
# For first deployment, you'll be prompted to create a project, fill in production for the production branch
pnpm run deploy
```

Siehe [CLI-Frontend-Deployment](/de/guide/cli/pages) für die vollständigen Schritte.

## GitHub Actions Deployment {#github-actions-deployment}

Fügen Sie beide Variablen dem bestehenden `FRONTEND_ENV`-Geheimnis hinzu und führen Sie dann erneut den `Deploy Frontend`-Workflow aus.

Siehe [GitHub Actions Deployment](/de/guide/actions/github-action) für die vollständigen Schritte.

## Manuelles ZIP-Deployment {#manual-zip-deployment}

Ändern Sie `app-config` in `index.html` des Archivs und verwenden Sie die Feldnamen ohne das `VITE_`-Präfix:

```html
<script id="app-config" type="application/json">
{
  "GOOGLE_AD_CLIENT": "ca-pub-123456",
  "GOOGLE_AD_SLOT": "123456"
}
</script>
```

Siehe [Manuale ZIP-Deployment](/de/guide/ui/pages) für die vollständigen Schritte.
