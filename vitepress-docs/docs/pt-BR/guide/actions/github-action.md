# Implantar com GitHub Actions {#deploy-via-github-actions}

::: warning Atenção
Atualmente, suporta apenas a implantação do Worker e Pages.
Se você encontrar qualquer problema, por favor relate-o através dos `GitHub Issues`. Obrigado.

O domínio `worker.dev` é inacessível na China; por favor, use um domínio personalizado.
:::

## Passos de Implantação {#deployment-steps}

### Fork o repositório e ative as ações {#fork-repository-and-enable-actions}

- Forke este repositório no GitHub
- Abra a página `Actions` do repositório
- Encontre `Deploy Backend` e clique em `enable workflow` para ativar o `workflow`.
- Se você precisa de um deploy separado de frontend e backend que se conecte diretamente ao Worker, encontre `Deploy Frontend` e clique em `enable workflow` para ativar o `workflow`.
- Se você precisa de implantação de Páginas com as Funções de Página encaminhando solicitações de backend, procure por `Deploy Frontend with page function` e clique em `enable workflow` para ativar o `workflow`.

### Configurar Segredos {#configure-secrets}

Então vá para a página do repositório `Settings` -> `Secrets and variables` -> `Actions` -> `Repository secrets`, e adicione o seguinte `secrets`:

- Comuns `secrets`

   | Nome                    | Descrição                                                                                                            |
   | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
   | `CLOUDFLARE_ACCOUNT_ID` | ID de Conta Cloudflare, [Documentação de Referência](https://developers.cloudflare.com/workers/wrangler/ci-cd/#cloudflare-account-id) |
   | `CLOUDFLARE_API_TOKEN`  | Token da API Cloudflare, [Documentação de Referência](https://developers.cloudflare.com/workers/wrangler/ci-cd/#api-token)           |
   | `UPSTREAM_SYNC_TOKEN`  | (Opcional) Usado apenas pelo `Upstream Sync`. Use um PAT detalhado com escopo apenas para o seu fork, com `Contents: Read and write` e `Workflows: Read and write`; por padrão usa `GITHUB_TOKEN` quando não definido. Veja [configuração de auto-atualização](./auto-update.md). |

- Backend do Worker `secrets`

   | Nome                           | Descrição                                                                                                                                    |
   | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
   | `BACKEND_TOML`                 | Arquivo de configuração do backend, [veja aqui](/pt-BR/guide/cli/worker.html#modify-wrangler-toml-configuration-file)                                      |
   | `DEBUG_MODE`                   | (Opcional) Se desejar ativar o modo de depuração, defina como `true` para ativar. Por padrão, os logs de implantação do worker não são exibidos na página do GitHub Actions; ativar isso fará com que eles sejam exibidos. |
   | `BACKEND_USE_MAIL_WASM_PARSER` | (Opcional) Se usar WASM para analisar e-mails, defina como `true` para ativar. Para mais detalhes, consulte [Configurar o Worker para usar o WASM Email Parser](/pt-BR/guide/feature/mail_parser_wasm_worker). |
   | `USE_WORKER_ASSETS`            | (Opcional) Implantar o Worker com recursos frontend, definir como `true` para ativar                                                                         |

O fluxo de backend ativa `BACKEND_USE_MAIL_WASM_PARSER` e `USE_WORKER_ASSETS` quando o segredo correspondente tem algum valor. Para desativar uma opção, remova o segredo ou deixe-o vazio.

- Páginas frontend `secrets`

   > [!warning] Atenção
   > Se você escolher implantar o Worker com recursos frontend, esses `secrets` não são necessários

   | Nome               | Descrição                                                                                                                                                                      |
   | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `FRONTEND_ENV`     | Arquivo de configuração de front-end usado pelo fluxo de trabalho `Deploy Frontend`. Copie o conteúdo do `frontend/.env.example` e modifique-o de acordo com [Variáveis de Front-end](/pt-BR/guide/frontend-vars). |
   | `FRONTEND_NAME`    | O nome do projeto que você criou no Cloudflare Pages pode ser criado por meio da [UI](https://temp-mail-docs.awsl.uk/pt-BR/guide/ui/pages.html) ou da [Linha de Comando](https://temp-mail-docs.awsl.uk/pt-BR/guide/cli/pages.html). |
   | `FRONTEND_BRANCH`  | (Opcional) Ramificação para implantação de páginas; pode ser deixada sem configuração, padrão é `production`                                                                                      |
   | `PAGE_TOML`        | (Opcional) Usado apenas no fluxo de trabalho `Deploy Frontend with page function`. Necessário quando se usa funções de página para encaminhar solicitações de backend. Por favor, copie o conteúdo de `pages/wrangler.toml` e modifique o campo `service` para o nome do seu backend de worker de acordo com a situação real. Este fluxo de trabalho constrói o frontend no modo Pages e usa solicitações de mesma origem, então não lê `FRONTEND_ENV`. |
   | `TG_FRONTEND_NAME` | (Opcional) O nome do projeto que você criou no Cloudflare Pages, igual a `FRONTEND_NAME`. Preencha com isso se precisar da funcionalidade do Telegram Mini App.                                  |

Em `PAGE_TOML`, informe o nome do projeto Cloudflare Pages no campo `name` de nível superior e o nome do Worker em `service`.

### Implantar {#deploy}

- Abra a página `Actions` do repositório
- Encontre `Deploy Backend` e clique em `Run workflow` para selecionar uma ramificação e fazer o deploy manualmente
- Se você precisar de implantação separada de frontend e backend que se comunique diretamente com o Worker, encontre `Deploy Frontend` e clique em `Run workflow` para selecionar uma ramificação e implantar manualmente.
- Se você precisa de implantação de Páginas com as Funções de Página encaminhando solicitações de backend, procure por `Deploy Frontend with page function` e clique em `Run workflow` para implantar manualmente.

Antes de testar o recebimento, ative o Email Routing e aponte a regra Catch-all para o Worker implantado. [Configurar o roteamento](../email-routing)

### Atualização Automática com Encaminhamento de Funções da Página {#auto-update-with-page-functions-forwarding}

Se você quiser usar `Upstream Sync` para atualizações automáticas e também permitir que as Pages encaminhem solicitações de backend através das Page Functions, use o fluxo de trabalho `Deploy Frontend with page function` em vez de `Deploy Frontend`.

- Activar `Upstream Sync`, `Deploy Backend`, e `Deploy Frontend with page function`
- Configure o segredo do repositório `PAGE_TOML` copiando o conteúdo de `pages/wrangler.toml`.
- Altere o campo `service` em `PAGE_TOML` para o nome do seu backend Worker
- Este fluxo de trabalho executa `pnpm build:pages`, utiliza solicitações frontend de mesma origem e não lê `FRONTEND_ENV`.
- Após cada `Upstream Sync` completo, `Deploy Frontend with page function` implementa o frontend automaticamente quando `PAGE_TOML` é configurado

## Como configurar a atualização automática {#how-to-configure-auto-update}

1. Abra a página `Actions` do repositório, encontre `Upstream Sync` e clique em `enable workflow` para ativar o `workflow`.
2. Se o `Upstream Sync` falhar, vá para a página inicial do repositório e clique em `Sync` para sincronizar manualmente.

(Opcional) Configure `UPSTREAM_SYNC_TOKEN` para sincronizar automaticamente as alterações no fluxo de trabalho; caso contrário, o token padrão será usado. Consulte [configuração de atualização automática](./auto-update.md) para saber as permissões necessárias e os passos de configuração.
