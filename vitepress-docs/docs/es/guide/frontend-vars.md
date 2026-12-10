# Variables del frontend {#frontend-variables}

La configuración del frontend es pública en el navegador. No introduzca contraseñas, claves de API u otros secretos en estos valores.

## Métodos de configuración {#configuration-methods}

### ENV {#env}

Para la implementación en CLI, agregue las variables en `frontend/.env.prod`. Para la implementación de Activos del Worker o Funciones de Página, utilice `frontend/.env.pages.local`. Para el flujo de trabajo `Deploy Frontend` de GitHub Actions, coloque el mismo contenido en el secreto del repositorio `FRONTEND_ENV`. El flujo de trabajo `Deploy Frontend with page function` no lee este secreto.

```ini
VITE_API_BASE=https://temp-email-api.example.com
VITE_DEFAULT_LANG=en
```

Véase [Despliegue CLI](/es/guide/cli/pages) y [Despliegue GitHub Actions](/es/guide/actions/github-action) para los pasos completos.

### index.html {#index-html}

Al usar un ZIP de frontend precompilado, edita `app-config` en `index.html`. Los nombres de campos no utilizan el prefijo `VITE_`:

```html
<script id="app-config" type="application/json">
{
  "API_BASE": "https://temp-email-api.example.com",
  "DEFAULT_LANG": "en"
}
</script>
```

Los campos definidos en `app-config` sobrescriben los valores de construcción de ENV. Los campos omitidos o la ausencia de la etiqueta `app-config` continúan utilizando los valores de construcción de ENV. Consulte [Despliegue Manual con ZIP](/es/guide/ui/pages) para los pasos completos.

## Referencia de variable {#variable-reference}

No se requiere ninguna variable frontend para cada método de despliegue. `VITE_API_BASE` es necesario solo cuando el frontend y el backend se despliegan por separado y el navegador debe solicitar directamente el dominio Worker. Deje el campo en blanco para implementaciones de origen igual, como Worker Assets o Page Functions.

| Variable ENV | Campo `app-config` | Requerido | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- | --- | --- |
| `VITE_API_BASE` | `API_BASE` | Depende de la implementación | Texto | Vacío | URL raíz de la API de backend que comienza con `https://` y sin el final `/`; un valor vacío utiliza la API de origen igual. |
| `VITE_DEFAULT_LANG` | `DEFAULT_LANG` | No | Texto | `zh` | Idioma predeterminado: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` |
| `VITE_CF_WEB_ANALY_TOKEN` | `CF_WEB_ANALY_TOKEN` | No | Texto | Vacío | Token de Análisis Web de Cloudflare |
| `VITE_IS_TELEGRAM` | `IS_TELEGRAM` | No | Booleano | `false` | ¿Activar la Mini App de Telegram? Consulte [Configuración de Telegram](/es/guide/feature/telegram). |
| `VITE_GOOGLE_AD_CLIENT` | `GOOGLE_AD_CLIENT` | No | Texto | Vacío | ID de cliente de Google AdSense; ver [Configuración de Google Ads](/es/guide/feature/google-ads) |
| `VITE_GOOGLE_AD_SLOT` | `GOOGLE_AD_SLOT` | No | Texto | Vacío | ID de slot de Google AdSense; ver [Configuración de Google Ads](/es/guide/feature/google-ads) |
