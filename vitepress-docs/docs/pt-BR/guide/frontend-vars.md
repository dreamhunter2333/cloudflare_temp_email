# Variáveis do frontend {#frontend-variables}

A configuração do frontend é pública no navegador. Não insira senhas, chaves de API ou outros segredos nesses valores.

## Métodos de Configuração {#configuration-methods}

### AMBIENTE {#env}

Para implantação via CLI, adicione as variáveis em `frontend/.env.prod`. Para a implantação de Ativos do Worker ou Funções de Página, use `frontend/.env.pages.local`. Para o fluxo de trabalho `Deploy Frontend` do GitHub Actions, coloque o mesmo conteúdo no segredo do repositório `FRONTEND_ENV`. O fluxo de trabalho `Deploy Frontend with page function` não lê esse segredo.

```ini
VITE_API_BASE=https://temp-email-api.example.com
VITE_DEFAULT_LANG=en
```

Consulte [Implantação CLI](/pt-BR/guide/cli/pages) e [Implantação GitHub Actions](/pt-BR/guide/actions/github-action) para os passos completos.

### index.html {#index-html}

Ao usar um ZIP de frontend pré-construído, edite `app-config` em `index.html`. Os nomes dos campos não usam o prefixo `VITE_`:

```html
<script id="app-config" type="application/json">
{
  "API_BASE": "https://temp-email-api.example.com",
  "DEFAULT_LANG": "en"
}
</script>
```

Os campos definidos em `app-config` substituem os valores de build do ENV. Campos omitidos ou uma tag `app-config` ausente continuam a usar os valores de build do ENV. Consulte [Manual de Implantação com ZIP](/pt-BR/guide/ui/pages) para os passos completos.

## Referência à Variável {#variable-reference}

Nenhum variável frontend é necessário para todos os métodos de implantação. `VITE_API_BASE` é necessário apenas quando o frontend e o backend são implantados separadamente e o navegador deve solicitar diretamente o domínio Worker. Deixe em branco para implantações de mesma origem, como Worker Assets ou Page Functions.

| Variável ENV | Campo `app-config` | Obrigatório | Tipo | Padrão | Descrição |
| --- | --- | --- | --- | --- | --- |
| `VITE_API_BASE` | `API_BASE` | Depende da implantação | Texto | Vazio | URL raiz da API de backend começando com `https://` e sem um `/` no final; um valor vazio usa a API de mesma origem |
| `VITE_DEFAULT_LANG` | `DEFAULT_LANG` | Não | Texto | `zh` | Língua padrão: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` |
| `VITE_CF_WEB_ANALY_TOKEN` | `CF_WEB_ANALY_TOKEN` | Não | Texto | Vazio | Token de Análise de Web da Cloudflare |
| `VITE_IS_TELEGRAM` | `IS_TELEGRAM` | Não | Booleano | `false` | Ativar a Minha App do Telegram? Veja [Configuração do Telegram](/pt-BR/guide/feature/telegram) |
| `VITE_GOOGLE_AD_CLIENT` | `GOOGLE_AD_CLIENT` | Não | Texto | Vazio | ID de cliente do Google AdSense; veja [Configuração do Google Ads](/pt-BR/guide/feature/google-ads) |
| `VITE_GOOGLE_AD_SLOT` | `GOOGLE_AD_SLOT` | Não | Texto | Vazio | ID do Slot do Google AdSense; veja [Configuração do Google Ads](/pt-BR/guide/feature/google-ads) |
