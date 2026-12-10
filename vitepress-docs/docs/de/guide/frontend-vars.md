# Frontend-Variablen {#frontend-variables}

Die Frontend-Konfiguration ist im Browser öffentlich. Geben Sie keine Passwörter, API-Schlüssel oder andere Geheimnisse in diese Werte ein.

## Konfigurationsmethoden {#configuration-methods}

### ENV {#env}

Für die CLI-Deployment fügen Sie die Variablen in `frontend/.env.prod` hinzu. Für die Bereitstellung von Worker-Assets oder Page-Funktionen verwenden Sie `frontend/.env.pages.local`. Für das GitHub Actions `Deploy Frontend` Workflow setzen Sie denselben Inhalt in das `FRONTEND_ENV`-Repository-Secret. Der `Deploy Frontend with page function`-Workflow liest dieses Geheimnis nicht.

```ini
VITE_API_BASE=https://temp-email-api.example.com
VITE_DEFAULT_LANG=en
```

Siehe [CLI Deployment](/de/guide/cli/pages) und [GitHub Actions Deployment](/de/guide/actions/github-action) für die vollständigen Schritte.

### index.html {#index-html}

Wenn Sie eine vorgefertigte Frontend-ZIP verwenden, bearbeiten Sie `app-config` in `index.html`. Die Feldnamen verwenden nicht das Präfix `VITE_`:

```html
<script id="app-config" type="application/json">
{
  "API_BASE": "https://temp-email-api.example.com",
  "DEFAULT_LANG": "en"
}
</script>
```

Die in `app-config` gesetzten Felder überschreiben die ENV-Build-Werte. Weggelassene Felder oder ein fehlender `app-config`-Tag verwenden weiterhin die ENV-Build-Werte. Für vollständige Schritte siehe [Manuelle ZIP-Deployment](/de/guide/ui/pages).

## Variablenreferenz {#variable-reference}

Für jede Deployment-Methode ist keine Frontend-Variable erforderlich. `VITE_API_BASE` ist nur dann erforderlich, wenn Frontend und Backend getrennt deployiert werden und der Browser den Worker-Domain direkt anfordern muss. Lassen Sie es leer, für Deploymenten desselben Origin wie Worker Assets oder Page Functions.

| ENV-Variable | `app-config` Feld | Erforderlich | Typ | Standardeinstellungen | Beschreibung |
| --- | --- | --- | --- | --- | --- |
| `VITE_API_BASE` | `API_BASE` | Abhängig von der Implementierung | Text | Leer | Backend-API-Root-URL, die mit `https://` beginnt und kein `/` am Ende hat; eine leere Werte verwendet die API mit gleicher Origin |
| `VITE_DEFAULT_LANG` | `DEFAULT_LANG` | Kein | Text | `zh` | Standardsprache: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` |
| `VITE_CF_WEB_ANALY_TOKEN` | `CF_WEB_ANALY_TOKEN` | Kein | Text | Leer | Cloudflare Web Analytics-Token |
| `VITE_IS_TELEGRAM` | `IS_TELEGRAM` | Kein | Boolean | `false` | Ob die Telegram Mini App aktiviert werden soll; siehe [Telegram-Konfiguration](/de/guide/feature/telegram) |
| `VITE_GOOGLE_AD_CLIENT` | `GOOGLE_AD_CLIENT` | Kein | Text | Leer | Google AdSense-Klient-ID; siehe [Google Ads-Konfiguration](/de/guide/feature/google-ads) |
| `VITE_GOOGLE_AD_SLOT` | `GOOGLE_AD_SLOT` | Kein | Text | Leer | Google AdSense Slot-ID; siehe [Google Ads-Konfiguration](/de/guide/feature/google-ads) |
