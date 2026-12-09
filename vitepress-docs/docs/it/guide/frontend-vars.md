# Variabili frontali {#frontend-variables}

La configurazione Frontend è pubblica nel browser. Non mettere password, chiavi API, o altri segreti in questi valori.

## Metodi di configurazione {#configuration-methods}

### ENV {#env}

Per CLI distribuzione, aggiungere le variabili a `frontend/.env.prod`. Per Worker Distribuzione di funzioni di asset o di pagina, uso `frontend/.env.pages.local`. Per il GitHub Actions `Deploy Frontend` flusso di lavoro, mettere lo stesso contenuto nel `FRONTEND_ENV` il segreto del deposito. `Deploy Frontend with page function` il flusso di lavoro non legge questo segreto.

```ini
VITE_API_BASE=https://temp-email-api.example.com
VITE_DEFAULT_LANG=en
```

Vedi [CLI Deployment](/it/guide/cli/pages) e [GitHub Actions Deployment](/it/guide/actions/github-action) per i passaggi completi.

### indice.html {#index-html}

Quando si utilizza un frontend ZIP precostruito, modificare `app-config` in `index.html` . I nomi dei campi non utilizzano il prefisso `VITE_`:

```html
<script id="app-config" type="application/json">
{
  "API_BASE": "https://temp-email-api.example.com",
  "DEFAULT_LANG": "en"
}
</script>
```

Settori di campi `app-config` override ENV costruire valori. Campi omessi, o una mancante `app-config` tag, continuare a usare i valori di ENV. [Distribuzione manuale di ZIP](/it/guide/ui/pages) per i passaggi completi.

## Variabile riferimento {#variable-reference}

`VITE_API_BASE` è richiesto solo quando il frontend e il backend sono dispiegati separatamente e il browser deve richiedere direttamente il dominio Worker. Lascialo vuoto per le distribuzioni dello stesso-origine come i beni Worker o le funzioni della pagina.

| ENV Variabile | Campo `app-config` | Obbligatorio | Tipologia | Predefinito | Designazione |
| --- | --- | --- | --- | --- | --- |
| `VITE_API_BASE` | `API_BASE` | Dipende dalla distribuzione | Testo | Vuoto | Backend API root URL a partire da `https://` e senza `/`; un valore vuoto utilizza lo stesso-origine API |
| `VITE_DEFAULT_LANG` | `DEFAULT_LANG` | No. | Testo | `zh` | Lingua predefinita: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` |
| `VITE_CF_WEB_ANALY_TOKEN` | `CF_WEB_ANALY_TOKEN` | No. | Testo | Vuoto | Token di analisi Web Cloudflare |
| `VITE_IS_TELEGRAM` | `IS_TELEGRAM` | No. | Boolean | `false` | Se abilitare Telegram Mini App) visto il regolamento (CEE) n. [Telegram Configurazione](/it/guide/feature/telegram) |
| `VITE_GOOGLE_AD_CLIENT` | `GOOGLE_AD_CLIENT` | No. | Testo | Vuoto | Google AdSense ID cliente; vedere [Configurazione degli annunci di Google](/it/guide/feature/google-ads) |
| `VITE_GOOGLE_AD_SLOT` | `GOOGLE_AD_SLOT` | No. | Testo | Vuoto | Google AdSense Slot ID; vedere [Configurazione degli annunci di Google](/it/guide/feature/google-ads) |
