# Perguntas frequentes {#faq}

> [!NOTE] Nota
> Se você não encontrar uma solução aqui, por favor procure ou pergunte no `Github Issues`, ou pergunte no grupo do Telegram.

## Geral {#general}

| Problema                                                  | Solução                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Enviar e-mails para endereços de encaminhamento autenticados usando Cloudflare Workers | Use a API do CF para enviar, apenas suporta endereços de destinatário vinculados ao CF, ou seja, endereços de destino de encaminhamento de e-mail do CF. |
| Vincular múltiplos domínios                               | Cada domínio precisa configurar o encaminhamento de e-mails para o worker                                         |
| O subdomínio não pode receber e-mails                         | Subdomínios devem ter roteamento por e-mail. **Ativado separadamente** "Continue" Cloudflare Ativando-o apenas no domínio do ápice não cobre subdomínios. [Roteamento de E-mails](/pt-BR/guide/email-routing) |
| Recriar uma caixa postal usada anteriormente mostra que o endereço já existe | O endereço pode ter sido recriado ou vinculado por outro usuário após expirar ou ser desvinculado, então um usuário normal não pode recuperá-lo diretamente. Se você tem acesso administrativo, encontre o endereço na lista de endereços administrativos, obtenha suas credenciais de endereço e depois vinculue-o novamente ao usuário alvo. |

## Worker Relacionado {#worker-related}

| Problema                                                              | Solução                                                                    |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Uncaught Error: No such module "path". imported from "worker.js"` | [Referência](/pt-BR/guide/ui/worker)                                            |
| `No such module "node:stream". imported from "worker.js"`          | [Referência](/pt-BR/guide/ui/worker)                                            |
| `Subdomain cannot send emails`                                     | [Referência](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515) |
| `Failed to send verify code: No balance`                           | Defina e-mails ilimitados no console de administração ou aumente a cota na página de permissões de envio |
| `GitHub OAuth unable to get email` / `[400]: Failed to get user email from OAuth2 provider` | O GitHub Template lê o `email` Campo de `https://api.github.com/user`Se o GitHub conta esconde seu e-mail público, este campo é `null`- Selecione um. `Public email` na GitHub perfil, ou mudança `User Info URL` para `https://api.github.com/user/emails`, `User Email Key` para `$[?(@.primary==true)].email`, e `Scope` para `user:email` |
| `Cannot read properties of undefined (reading 'map')` durante a inicialização da página. | Primeiro, verifique se `/open_api/settings` está retornando dados válidos. Em uma implantação direta do Worker, isso geralmente significa que as variáveis do Worker não foram configuradas corretamente. Portanto, verifique as variáveis no formato JSON, como `DOMAINS` e `ADMIN_PASSWORDS`. Se isso acontecer em uma implantação do Pages, pois as solicitações estão indo para o endereço de backend errado, continue com a seção de solução de problemas do Pages abaixo. |
| O backend do Worker abre como `OK`, mas cada solicitação frontend exibe `Network Error` | Primeiro, abra o frontend em uma janela incognito para descartar um bundle de frontend antigo em cache. Em seguida, verifique se os modos de segurança do Cloudflare, como Under Attack, Bot Fight ou Managed Challenge, não estão aplicados ao domínio da API; esses desafios do navegador bloqueiam as solicitações XHR/API e aparecem como `Network Error`. |
| O correio de repente pára de chegar, apagando alguns e-mails faz funcionar novamente, e os registros do Worker mostram `D1_ERROR: Exceeded maximum DB size` | A base de dados D1 atingiu seu limite de tamanho por base e não pode mais escrever `raw_mails`. Apague os e-mails antigos, ative a limpeza automática no console de administração e garanta que o Worker tenha um cronograma em `Settings -> Trigger Events -> Cron Triggers`; caso contrário, as configurações de limpeza de administrador não serão executadas automaticamente. |

## Páginas Relacionadas {#pages-related}

| Problema           | Solução                                                  |
| --------------- | --------------------------------------------------------- |
| `Network Error` | Use primeiro o modo incógnito ou limpe a cache do navegador e a cache do DNS; depois, inspecione a URL da requisição falha, o código de status e o corpo da resposta no painel de rede dos DevTools do navegador. |
| A implantação das páginas mostra o erro `map`, ou solicitações da API como `/admin/users` / `/admin/new_address` retornam `405 Method Not Allowed`. | Isso geralmente é causado por um endereço incorreto entre frontend e backend. Verifique `VITE_API_BASE`, o URL inserido ao gerar o zip no guia de UI, ou `FRONTEND_ENV`: para implantação separada de frontend/backend que se comunica diretamente com o Worker, deve ser a URL raiz da API do Worker backend, começando com `https://` e sem `/` no final; se você usar `PAGE_TOML` para proxyizar solicitações de backend através das Funções de Página, `VITE_API_BASE` pode ficar vazio para usar solicitações da mesma origem. Veja [Implantação Frontend de Páginas](/pt-BR/guide/ui/pages). |
| Atualizar a página ou acessar diretamente `/admin`, `/user` retorna 404 | Confira se o pacote contém `404.html` na raiz. Se o Pages não encontrar um recurso ou uma página 404 personalizada, ele serve `index.html`. [Implantação do frontend no Pages](./ui/pages) |
| O login de administrador exibe `Network Error` e a requisição é `/open_api/admin_login` | Verifique se a URL raiz da API de back-end usada ao gerar o zip do frontend é o domínio Worker, e não o domínio Pages; ela não deve conter `/admin`, `/api` ou um `/` final. Além disso, confirme que a resposta não é uma página de desafio de segurança da Cloudflare. |

## Enviamento de E-mail Relacionado {#email-sending-related}

| Problema           | Solução                                                  |
| --------------- | --------------------------------------------------------- |
| Defina `DEFAULT_SEND_BALANCE`, mas ainda recebendo `No balance` | Atualize a página de configurações ou tente enviar novamente primeiro. Quando `DEFAULT_SEND_BALANCE > 0`, o sistema apenas inicializa automaticamente a quota padrão para endereços que ainda **não têm uma linha `address_sender`**. Linhas existentes — incluindo linhas legadas com `balance = 0 && enabled = 0`, linhas desativadas por administradores e linhas editadas por administradores — nunca são modificadas pelo runtime e devem ser restauradas manualmente por um administrador (habilitar + definir saldo). Alternativamente, adicione o endereço à "Lista de Endereços de Envio Sem Limite" no console de administração, ou configure `NO_LIMIT_SEND_ROLE`. |
| Erro: `Please enable resend or smtp for this domain` | É necessário configurar `RESEND_TOKEN` ou `SMTP_CONFIG` primeiro. Veja [Configurar Envio de E-mails](/pt-BR/guide/config-send-mail). |
| `SMTP_CONFIG` configurado, mas o envio falha | Certifique-se de que a chave JSON seja o **domínio de envio seu próprio** (por exemplo, `your-domain.com`), e não o exemplo `awsl.uk`. Veja [Configurar Envio de E-mail](/pt-BR/guide/config-send-mail#send-emails-using-smtp). |

## Cliente de E-mail Relacionado {#mail-client-related}

| Problema           | Solução                                                  |
| --------------- | --------------------------------------------------------- |
| Defina `ENABLE_ADDRESS_PASSWORD`, mas o Foxmail/Outlook não consegue fazer login | `ENABLE_ADDRESS_PASSWORD` apenas habilita a API web de "login com senha de endereço". **NÃO** fornece serviço padrão de IMAP/SMTP. Para usar clientes de e-mail, é necessário implementar o [Serviço de Proxy SMTP/IMAP](/pt-BR/guide/feature/config-smtp-proxy). |

## Bot do Telegram {#telegram-bot}

| Problema                                                                      | Solução                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Telgram Bot failed to get email: 400: Bad Request:BUTTON_URL_INVALID`    | A URL do aplicativo tg mini está incorreta; deve ser a URL das páginas.          |
| `Telegram bot bind error: bind adress count reach the limit`               | É necessário definir a variável do Worker `TG_MAX_ADDRESS`                   |

## Github Actions {#github-actions}

| Problema                                                      | Solução                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Upstream Sync` relata `workflow scope or permission to merge` | O token não tem permissão para sincronizar arquivos de fluxo de trabalho. `UPSTREAM_SYNC_TOKEN` com `Contents: Read and write` e... `Workflows: Read and write` para o seu garfo; veja [Configuração de atualização automática](/pt-BR/guide/actions/auto-update)- Em alternativa, use. `Sync fork` na página inicial do repositório para sincronizar manualmente |
| Após a implantação com Github Action, o CF sempre exibe a ramificação de visualização | Acesse as configurações das páginas do CF para confirmar que a ramificação frontend corresponde à ramificação de implantação frontend do Github Action. |
| Use o GitHub Actions para atualização automática, enquanto encaminha as solicitações de backend através das Page Functions | Ative o fluxo de trabalho `Deploy Frontend with page function` e configure o segredo `PAGE_TOML`. Copie `pages/wrangler.toml` para `PAGE_TOML`, depois altere `service` para o nome do seu backend Worker. Este fluxo de trabalho utiliza solicitações de mesma origem e não precisa do `FRONTEND_ENV`. |
