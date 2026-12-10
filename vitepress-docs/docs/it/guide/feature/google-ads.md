# Aggiungi annunci Google al tuo sito web {#adding-google-ads-to-your-website}

Google Ads utilizza le seguenti due variabili. [Google AdSense](https://www.google.com/adsense/start/) per i valori:

```ini
VITE_GOOGLE_AD_CLIENT=ca-pub-123456
VITE_GOOGLE_AD_SLOT=123456
```

Gli annunci non sono caricati quando una variabile è vuota. [Variabili frontali](/it/guide/frontend-vars) per i loro tipi e di default.

## CLI Deployment {#cli-deployment}

Aggiungere entrambe le variabili a `frontend/.env.prod` , quindi ricostruire e distribuire:

```bash
pnpm build --emptyOutDir
# For first deployment, you'll be prompted to create a project, fill in production for the production branch
pnpm run deploy
```

Vedi [CLI Deploy di Frontend](/it/guide/cli/pages) per i passaggi completi.

## GitHub Actions Deployment {#github-actions-deployment}

Aggiungere entrambe le variabili al segreto `FRONTEND_ENV` esistente, quindi eseguire nuovamente il flusso di lavoro `Deploy Frontend`.

Vedi [GitHub Actions Deployment](/it/guide/actions/github-action) per i passaggi completi.

## Distribuzione manuale di ZIP {#manual-zip-deployment}

Modificare `app-config` nell'archivio `index.html` e utilizzare i nomi dei campi senza il prefisso `VITE_`:

```html
<script id="app-config" type="application/json">
{
  "GOOGLE_AD_CLIENT": "ca-pub-123456",
  "GOOGLE_AD_SLOT": "123456"
}
</script>
```

Vedi [Distribuzione manuale di ZIP](/it/guide/ui/pages) per i passaggi completi.
