# Frontend no Cloudflare Pages {#cloudflare-pages-frontend}

> [!warning] Atenção
> Escolha um dos seguintes métodos

Comece qualquer um dos métodos do Pages na raiz do repositório.

## Implantar Worker com Ativos Frontend {#deploy-worker-with-frontend-assets}

Consulte [Deploy Worker](/pt-BR/guide/cli/worker#deploy-worker-with-frontend-optional)

## Desenvolvimento Separado de Frontend e Backend {#separate-frontend-and-backend-deployment}

> [!warning] Importante: Modo SPA
> Este projeto é uma Aplicação de Página Única (SPA). Se você implantar manualmente através do painel Cloudflare, **Você deve definir "Não Encontrado Manuseando" para `Single-page application (SPA)` nas opções avançadas**, caso contrário, refrescante a página ou acessando diretamente sub-caminhos como `/admin` retornará um erro 404.
> Ao implantar via CLI (`wrangler pages deploy`), isso é processado automaticamente e não é necessária nenhuma configuração adicional.
>
> ![Configuração de spa das páginas](/ui_install/pages-spa-setting.jpg)

A primeira implantação solicitará que você crie um projeto. Para a ramificação `production`, insira `production`.

```bash
cd frontend
pnpm install
cp .env.example .env.prod
```

Modifique o arquivo `.env.prod`.

Altere `VITE_API_BASE` para o `url` `worker` criado no passo anterior. Não adicione `/` no final.

Por exemplo: `VITE_API_BASE=https://xxx.xxx.workers.dev`

Defina a linguagem padrão do frontend com `VITE_DEFAULT_LANG`. Os valores suportados são `zh`, `en`, `es`, `pt-BR`, `ja` e `de`; se o valor não for definido ou for inválido, retornará `zh`.

Por exemplo: `VITE_DEFAULT_LANG=en`

Consulte [Variáveis Frontend](/pt-BR/guide/frontend-vars) para outras configurações.

```bash
pnpm build --emptyOutDir
# The first deployment will prompt you to create a project, for production branch enter production
pnpm run deploy
```

Após a implantação, você pode ver seu projeto na consola da Cloudflare. Você pode configurar um domínio personalizado para `pages`.

![páginas](/readme_assets/pages.png)

## Encaminhar Pedidos de Backend Através de Funções de Página {#forward-backend-requests-through-page-functions}

Encaminhar solicitações das funções da página para o backend do worker pode resultar em tempos de resposta mais rápidos.

A primeira implantação solicitará que você crie um projeto. Para a ramificação `production`, insira `production`.

Se o nome do backend do Worker não for `cloudflare_temp_email`, por favor, modifique `pages/wrangler.toml`.

Para definir o idioma padrão, adicione `VITE_DEFAULT_LANG=en` ao `frontend/.env.pages.local`. Pedidos de mesma origem não exigem `VITE_API_BASE`; consulte [Variáveis do Frontend](/pt-BR/guide/frontend-vars) para outras configurações.

```bash
cd frontend
pnpm install
# If you want to enable Cloudflare Zero Trust, you need to use pnpm build:pages:nopwa to disable caching
pnpm build:pages
cd ../pages
pnpm run deploy
```
