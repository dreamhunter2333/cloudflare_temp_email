# Adicionar o Google Ads ao seu site {#adding-google-ads-to-your-website}

O Google Ads utiliza as duas variáveis seguintes. Consulte [Google AdSense](https://www.google.com/adsense/start/) para os valores:

```ini
VITE_GOOGLE_AD_CLIENT=ca-pub-123456
VITE_GOOGLE_AD_SLOT=123456
```

Os anúncios não são carregados quando qualquer variável estiver vazia. Consulte [Variáveis Frontend](/pt-BR/guide/frontend-vars) para seus tipos e valores padrão.

## Implantação CLI {#cli-deployment}

Adicione ambas as variáveis para `frontend/.env.prod`, depois reconstrua e implante:

```bash
pnpm build --emptyOutDir
# For first deployment, you'll be prompted to create a project, fill in production for the production branch
pnpm run deploy
```

Consulte [CLI Frontend Deployment](/pt-BR/guide/cli/pages) para os passos completos.

## Implantação com GitHub Actions {#github-actions-deployment}

Adicione ambas as variáveis ao secret `FRONTEND_ENV` existente, e então execute novamente o fluxo de trabalho `Deploy Frontend`.

Consulte [GitHub Actions Deployment](/pt-BR/guide/actions/github-action) para os passos completos.

## Manual ZIP Deploy {#manual-zip-deployment}

Edite `app-config` no `index.html` do arquivo, e use os nomes dos campos sem o prefixo `VITE_`:

```html
<script id="app-config" type="application/json">
{
  "GOOGLE_AD_CLIENT": "ca-pub-123456",
  "GOOGLE_AD_SLOT": "123456"
}
</script>
```

Consulte [Manual de Implantação ZIP](/pt-BR/guide/ui/pages) para os passos completos.
