# Variáveis do Worker {#worker-variables}

> [!NOTE] Nota
> Para a sintaxe de implantação CLI, por favor consulte `worker/wrangler.toml.template`.

## Valores padrão e valores de exemplo {#defaults-and-example-values}

Cada tabela separa **Obrigatório**, **Padrão / Quando não definido** e **Exemplo**. As variáveis necessárias devem ser configuradas para a implantação. Outros valores padrão descrevem o comportamento real do Worker durante a execução quando a variável está desativada; eles não são configurações de exemplo do `wrangler.toml.template`.

A menos que uma entrada ou suas notas descrevam um fallback diferente, um booleano `Text/JSON` é ativado apenas pelo valor booleano `true` ou pela string `"true"`; um valor não definido é tratado como `false`. Portanto, uma funcionalidade `ENABLE_*` não definida é desativada por padrão, enquanto uma restrição `DISABLE_*` não definida não se aplica. Para strings, números, arrays e objetos, use o comportamento unset documentado na entrada individual.

## Variáveis Principais {#core-variables}

| Nome da Variável              | Tipo        | Obrigatório | Descrição                                                            | Padrão / Quando não definido | Exemplo                              |
| -------------------------- | ----------- | -------- | ---------------------------------------------------------------------- | -------------------- | ------------------------------------ |
| `DOMAINS`                  | JSON        | Sim      | Todos os domínios para e-mails temporários, suporta múltiplos domínios             | Nenhum                 | `["awsl.uk", "dreamhunter2333.xyz"]` |
| `JWT_SECRET`               | Texto/Senha | Sim      | Chave secreta para assinar JWTs usada no login e autenticação. Use uma string aleatória, por exemplo, gerada via `openssl rand -hex 32`. | Nenhum | `a1b2c3d4...` |
| `ADMIN_PASSWORDS`          | JSON        | Não       | Senhas do console administrativo; o login com senha de administrador é desativado quando não definido   | `[]`                 | `["123", "456"]`                     |
| `DISABLE_USER_SYSTEM`      | Texto/JSON   | Não       | Bloquear as APIs do sistema de usuário e ocultar as interfaces do usuário                        | `false`              | `true` |
| `ENABLE_USER_CREATE_EMAIL` | Texto/JSON   | Não       | Permitir que os usuários criem caixas postais                             | `false`              | `true` |
| `ENABLE_USER_DELETE_EMAIL` | Texto/JSON   | Não       | Permitir que os usuários apaguem e-mails                                | `false`              | `true` |
| `ENABLE_MAIL_READ_STATUS`  | Texto/JSON   | Não       | Permite o estado de e-mails lidos/não lidos. Atualize o esquema do banco de dados antes de habilitar. | `false` | `true` |
| `ENABLE_WEB_PUSH` | Text/JSON | Não | [Notificações de novos e-mails](./feature/mailbox#web-push) · D1 `v0.0.13` | `false` | `true` |
| `VAPID_PUBLIC_KEY` | Text | Não | Web Push · Chave pública | — | Base64url |
| `VAPID_PRIVATE_KEY` | Secret | Não | Web Push · Chave privada | — | Base64url |
| `VAPID_SUBJECT` | Text | Não | Web Push · Contato | — | `mailto:admin@example.com` |
| `ENABLE_MAIL_PROCESSING`   | Texto/JSON   | Não       | Ative resumos sob demanda e tradução através do [serviço de IA do site](./feature/ai-extract#mail-processing), de forma independente da extração automática | `false` | `true` |
| `ENABLE_CUSTOM_MAIL_PROCESSING` | Texto/JSON | Não | Permite usar [modelos configurados no navegador](./feature/ai-extract#custom-mail-models) em todas as caixas postais | `false` | `true` |
| `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER` | Texto/JSON | Não | Leia e analise o e-mail armazenado para resumos e traduções, em vez de aceitar o conteúdo fornecido pelo navegador | `false` | `true` |
| `MAIL_PROCESSING_MAX_INPUT_LENGTH` | Texto/JSON | Não | Limite de caracteres de entrada do modelo para ambos os modos, até 120.000; os limites próprios do modelo ainda são aplicados | `24000` | `36000` |
| `MAIL_PROCESSING_PROVIDER` | Texto        | Quando ativado | Provedor de modelo de site para resumos e traduções sob demanda | Nenhum | `workers-ai` |
| `MAIL_PROCESSING_MODEL`    | Texto        | Para APIs externas | Nome do modelo para processamento de e-mails sob demanda | Workers AI padrão apenas | `@cf/meta/llama-3.1-8b-instruct-fast` |
| `MAIL_PROCESSING_BASE_URL` | Texto        | Não       | Prefixo opcional HTTPS API para o provedor externo selecionado | Fornecedor padrão | `https://api.openai.com/v1` |
| `MAIL_PROCESSING_API_KEY`  | Secreto      | Para APIs externas | Chave API para o provedor configurado | Nenhum | Definido como um segredo do Worker |
| `MAIL_PROCESSING_SUMMARY_PROMPT` | Texto | Não | Instruções personalizadas para resumos | Instruções integradas | `Highlight deadlines.` |
| `MAIL_PROCESSING_TRANSLATION_PROMPT` | Texto | Não | Instruções personalizadas para traduções | Instruções integradas | `Preserve paragraph breaks.` |
| `ENABLE_AI_SEND_REVIEW` | Texto/JSON   | Não       | [Análise de saída por IA](./feature/ai-extract#send-review) | `false` | `true` |
| `AI_SEND_REVIEW_PROVIDER` | Texto | Não | Provedor de análise | `workers-ai` | `openai-chat` |
| `AI_SEND_REVIEW_MODEL` | Texto | Para APIs externas | Modelo de análise | `@cf/cloudflare/clef-flash` (Workers AI) | `@cf/cloudflare/clef` |
| `AI_SEND_REVIEW_BASE_URL` | Texto        | Não       | Prefixo opcional HTTPS API para o provedor externo selecionado | Fornecedor padrão | `https://api.openai.com/v1` |
| `AI_SEND_REVIEW_API_KEY`  | Secreto      | Para APIs externas | Chave API para o provedor configurado | Nenhum | Definido como um segredo do Worker |
| `AI_SEND_REVIEW_PROMPT` | Texto | Não | Regras adicionais | — | `Flag fake support notices.` |
| `ENABLE_ADDRESS_EXPIRY`    | Texto/JSON   | Não       | Permite a expiração opcional por endereço (`expiresAt`), a aplicação da expiração e a limpeza via cron. Atualize o banco de dados para `v0.0.11` antes de ativar; desativar a aplicação de pausas e a limpeza sem apagar os prazos salvos | `false` | `true` |
| `ENABLE_REDEEM_CODE`       | Texto/JSON   | Não       | Permite a página de resgate, as APIs de resgate público e a gestão de resgate por administrador | `false` | `true` |
| `REDEEM_CODE_URL`          | Texto        | Não       | URL externa para obter códigos de resgate                           | Vazio; link oculto   | `https://example.com/redeem-codes` |

> [!IMPORTANT] `DOMAINS` e `DEFAULT_DOMAINS` devem estar configurados no Cloudflare
> Todos os domínios que você coloca aqui (incluindo `DEFAULT_DOMAINS`, `USER_ROLES.domains`, `RANDOM_SUBDOMAIN_DOMAINS` mais abaixo) **devem já ter o Cloudflare Email Routing ativado e seus registros DNS de e-mail provisionados**. Após o Worker ser implantado, vinculue a regra Catch-all do domínio a esse Worker; caso contrário, os e-mails de entrada nunca chegarão ao Worker.
> Consulte [Cloudflare Email Routing](/pt-BR/guide/email-routing) para os passos de configuração.

## Variáveis Relacionadas à Consola {#console-related-variables}

| Nome da Variável                  | Tipo      | Obrigatório | Descrição                                             | Padrão / Quando não definido | Exemplo          |
| ------------------------------ | --------- | -------- | ------------------------------------------------------- | -------------------- | ---------------- |
| `PASSWORDS`                    | JSON      | Não       | Site com senhas privadas; deve ser um array de strings (também insira um array JSON para Segredos). Uma configuração inválida retorna `500 / Invalid PASSWORDS configuration` em vez de desativar a proteção de senhas. | Nenhum, string vazia, ou senhas não vazias: acesso público | `["123", "456"]` |
| `ADMIN_API_IP_WHITELIST`       | JSON      | Não       | Lista branca de IPs da API administrativa; quando configurada, apenas os IPs listados podem acessar `/admin/*` | `[]`; sem restrição de IP | `["203.0.113.10"]` |
| `DISABLE_ADMIN_PASSWORD_CHECK` | Texto/JSON | Não       | Aviso: pule a verificação de senha ou usuário no console administrativo     | `false`              | `true`           |

Quando `ADMIN_API_IP_WHITELIST` não está definido ou está vazio, os IPs de origem não são restritos. Uma vez configurado, ele se aplica tanto ao acesso com senha de administrador quanto ao acesso com token de usuário de administrador, confia apenas no cabeçalho `CF-Connecting-IP` da Cloudflare e nega solicitações sem esse cabeçalho.

## E-mail Variáveis Relacionadas {#email-related-variables}

| Nome da Variável                         | Tipo      | Obrigatório | Descrição                                                                                                                                                                                                       | Padrão / Quando não definido | Exemplo                                   |
| ------------------------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------- |
| `PREFIX`                              | Texto      | Não       | Prefixo padrão para novos nomes `email address`                                                                                                                                                                      | Vazio; sem prefixo     | `tmp`                                     |
| `MIN_ADDRESS_LEN`                     | Número    | Não       | Comprimento mínimo do nome `email address`                                                                                                                                                                            | `1`                  | `1`                                       |
| `MAX_ADDRESS_LEN`                     | Número    | Não       | Comprimento máximo do nome `email address`                                                                                                                                                                            | `30`                 | `30`                                      |
| `DISABLE_CUSTOM_ADDRESS_NAME`         | Texto/JSON | Não       | Desativar nomes de endereços de e-mail personalizados; quando ativado, os usuários não podem inserir nomes personalizados e eles são gerados automaticamente                                                                                            | `false`              | `true`                                    |
| `DISABLE_ADDRESS_UPDATED_AT`          | Texto/JSON | Não       | Interrompa as atividades de endereço individual e em toda a rede, desative as atualizações de manutenção ativa e desabilite a limpeza automática de endereços inativos integrada. Os registros de tempo de inicialização do endereço, operações de senha e outras regras de limpeza permanecem inalterados. | `false` | `true` |
| `ADDRESS_CHECK_REGEX`                 | Texto      | Não       | Expressão regular para o nome `email address`, usado apenas para validação.                                                                                                                                             | Vazio; sem verificação      | `^(?!.*admin).*`                          |
| `ADDRESS_REGEX`                       | Texto      | Não       | Expressão regular usada para substituir símbolos ilegais em nomes `email address`.                                                                     | `[^a-z0-9]`          | `[^a-z0-9]`                               |
| `DEFAULT_DOMAINS`                     | JSON      | Não       | Domínios padrão disponíveis para usuários (sem login ou usuários sem papéis atribuídos)                                                                                                                                | Volta para `DOMAINS` | `["awsl.uk", "dreamhunter2333.xyz"]`   |
| `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` | Texto/JSON | Não       | Dê prioridade ao primeiro domínio padrão ao criar um endereço sem domínio explícito, principalmente para cenários de Bot do Telegram                                                                                        | `false`              | `true`                                    |
| `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` | Texto/JSON | Não     | Permita que as APIs de criação de endereço usem o matching de sufixo de domínio base. Quando ativado, se `example.com` for permitido, `/api/new_address` e `/admin/new_address` também podem aceitar `foo.example.com` ou `a.b.example.com`. | `false` quando não há sobreposição do Admin | `true` |
| `RANDOM_SUBDOMAIN_DOMAINS`            | JSON      | Não       | Domínios base que permitem subdomínios aleatórios ou manuais; o modo aleatório pode transformar `name@abc.com` em `name@<random>.abc.com`                                                                                              | `[]`; desativado       | `["abc.com"]`                            |
| `RANDOM_SUBDOMAIN_LENGTH`             | Número    | Não       | Comprimento aleatório do subdomínio, faixa válida `1-63`                                                                                                                                                                       | `8`                  | `8`                                       |
| `DOMAIN_LABELS`                       | JSON      | Não       | Para domínios em chinês, use DOMAIN_LABELS para exibir nomes localizados.                                                                                                                                                 | `[]`; nomes originais | `["中文.awsl.uk", "dreamhunter2333.xyz"]` |
| `ENABLE_AUTO_REPLY`                   | Texto/JSON | Não       | Permite respostas automáticas por e-mail. O filtro de remetente (`source_prefix`) suporta três modos: vazio para corresponder a todos os remetentes, prefixo para correspondência com `startsWith`, ou sintaxe `/regex/` para correspondência regex (por exemplo, `/@example\.com$/`). | `false` | `true` |
| `DEFAULT_SEND_BALANCE`                | Número/Texto | Não     | Saldo padrão para envio de e-mails. Quando maior que `0`, é inicializado automaticamente quando os usuários abrem a página de configurações ou enviam um e-mail pela primeira vez.                                                                   | `0`                  | `1`                                       |
| `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE` | Texto/JSON | Não | Conceder saldo inicial apenas a caixas vinculadas a contas cadastradas. | `false` | `true` |
| `ENABLE_ADDRESS_PASSWORD`             | Texto/JSON | Não       | Ative o suporte a senha de endereço; as senhas são geradas para novos endereços e podem ser usadas para login e modificação                                                                                            | `false`              | `true`                                    |
| `ADDRESS_PASSWORD_LOGIN_ONLY`         | Texto/JSON | Não       | Só funciona com `ENABLE_ADDRESS_PASSWORD=true`. Mostra apenas o login com senha e emite JWTs para a caixa postal renováveis de 30 dias na criação, login e acesso autorizado. Credenciais legadas, links e acesso à API continuam compatíveis. Veja [sessões de caixa postal](./feature/mail-api#mailbox-password-jwt-validation-and-renewal). | `false` | `true` |
| `ENABLE_AGENT_EMAIL_INFO`             | Texto/JSON | Não       | Exibir informações de acesso ao Agente de IA na caixa de diálogo "Credenciais de Endereço e Métodos de Conexão" do frontend (Endereço JWT, APIs de e-mail parseado, link de habilidade)                                                                           | `false`              | `true`                                    |
| `SMTP_IMAP_PROXY_CONFIG`              | JSON      | Não       | Exiba informações de conexão de proxy SMTP/IMAP na caixa de diálogo "Credenciais de Endereço e Métodos de Conexão" no frontend; é apenas visual, não inicia o serviço de proxy, que deve ser implantado separadamente.                         | Vazio; oculto        | Veja o exemplo abaixo                         |
| `SEND_MAIL_DOMAINS`                   | JSON      | Não       | Restringir quais domínios de remetente podem usar a assinatura `SEND_MAIL`                                                                                                                                                     | `[]`; todos os domínios permitidos | `["example.com", "mail.example.com"]` |

> [!NOTE]
> Quando `DEFAULT_DOMAINS` não está definido ou configurado como um array vazio, ele recorre a `DOMAINS`.
>
> `RANDOM_SUBDOMAIN_DOMAINS` define o escopo do domínio base compartilhado pelo random e pelo manual do frontend
> Modos de subdomínio. Ele não cria roteamento de subdomínio do lado da Cloudflare para você.
>
> Para realmente receber e-mails em endereços como `name@<random>.abc.com`, ** você deve adicionar um wildcard
> `*` Registro MX sob o domínio base no DNS**, copiando os registros MX existentes do apex para
> host `*` (preservando a prioridade e o destino de cada registro). O Roteamento de E-mails da Cloudflare não
> herdar a configuração de apex nos subdomínios — veja
> [Roteamento de E-mails da Cloudflare — Subdomínios](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> docs,
> [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035) e
> [Configurar E-mail de Subdomínio](/pt-BR/guide/feature/subdomain).
>
> Endereços de subdomínio geralmente são melhores usados apenas para recebimento; para envio, prefira o domínio principal.
> domínio.
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` é independente desses modos frontend. Ele permite a API
> Os chamadores **especificam diretamente** subdomínios como `foo.example.com` sob outros domínios base permitidos.
>
> Ao definir explicitamente `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` como `false`, o recurso fica desativado em todo o site.
> Nos demais casos, prevalece a configuração salva no painel administrativo.
> Se o painel não tiver uma configuração para essa opção, usa-se o valor da variável de ambiente.
>
> O painel oferece três opções: **Seguir variável de ambiente**, **Forçar ativação** e **Forçar desativação**.
> Ao salvar **Seguir variável de ambiente**, a configuração específica do painel é removida
> e o recurso volta ao comportamento de uma opção ainda não configurada.
>
> `SEND_MAIL_DOMAINS` afeta apenas o caminho de fallback da associação `SEND_MAIL`
> `/admin/send_mail_by_binding`. Isso não afeta o Resend, o SMTP ou a `verifiedAddressList`.
>
> Exemplo `SMTP_IMAP_PROXY_CONFIG`:
>
> ```json
> {
>   "smtp": { "host": "smtp.example.com", "port": 8025, "starttls": true },
>   "imap": { "host": "imap.example.com", "port": 11143, "starttls": true }
> }
> ```
>
> SMTP e IMAP podem usar nomes de host diferentes, o que é útil para proxies reversos ou mapeamentos de portas separados.

## Recepção de E-mail - Variáveis Relacionadas {#email-reception-related-variables}

| Nome da Variável                   | Tipo      | Obrigatório | Descrição                                                                                                            | Padrão / Quando não definido | Exemplo                    |
| ------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------- | -------------------------- |
| `BLACK_LIST`                    | Texto      | Não       | Lista negra de remetentes separada por vírgula; correspondência de subsequências sensível a maiúsculas contra o remetente do envelope SMTP e cada endereço de e-mail extraído de "From", independentemente da análise do corpo do e-mail. Qualquer correspondência rejeita o e-mail. A lista negra de remetentes do administrador segue a mesma regra; nomes exibidos não são considerados. | Vazio; sem bloqueio | `gov.cn,edu.cn` |
| `ENABLE_CHECK_JUNK_MAIL`        | Texto/JSON | Não       | Se ativar a verificação de e-mails indesejados, usado com as duas listas a seguir                                                | `false`              | `true`                     |
| `JUNK_MAIL_CHECK_LIST`          | JSON      | Não       | Verificação de existência; o Worker rejeita uma mensagem se algum método retornar falha ou erro sem nenhum `pass` para o mesmo método, enquanto `none` e SPF/DKIM `neutral` são tratados como ausentes  | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `JUNK_MAIL_FORCE_PASS_LIST`     | JSON      | Não       | Verificação estrita de pass; cada item deve retornar explicitamente `pass`, caso contrário é tratado como lixo                           | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `FORWARD_ADDRESS_LIST`          | JSON      | Não       | Encaminhamento global apenas externo via Cloudflare; não utiliza entrega por caixa postal interna                                | `[]`; desativado       | `["xxx@xxx.com"]`          |
| `REMOVE_EXCEED_SIZE_ATTACHMENT` | Texto/JSON | Não       | Remove todos os anexos quando a mensagem bruta atinge 2 MiB. A reconstrução pode alterar outras informações da mensagem.                                   | `false`              | `true`                     |
| `REMOVE_ALL_ATTACHMENT`         | Texto/JSON | Não       | Remova todos os anexos; o e-mail pode perder algumas informações devido à análise.                                                 | `false`              | `true`                     |
| `ENABLE_MAIL_GZIP`              | Texto/JSON | Não       | Quando ativado, os novos e-mails são comprimidos com gzip e armazenados na coluna `raw_blob` para economizar espaço no banco de dados D1. Os dados `raw` em texto puro existentes são automaticamente compatíveis para leitura. **Execute a migração do banco de dados primeiro (`Admin -> Quick Setup -> Database -> Migrate Database` ou `POST /admin/db_migration`) para garantir que a coluna `raw_blob` exista antes de ativar. Esta funcionalidade adiciona sobrecarga de CPU de compressão/descompressão, portanto recomenda-se ativá-la em um plano de Cloudflare Worker pago.** | `false` | `true` |
| `ENABLE_RAW_MAIL_CHUNKS`        | Texto/JSON | Não       | Quando ativado, e-mails novos cujo conteúdo bruto (ou dados gzip) exceder 1.000.000 bytes são armazenados em blocos na tabela `raw_mail_chunks`, evitando assim o problema do limite de 2MB de linhas do D1. **Antes de ativar a gravação em blocos, migre o banco de dados (`Admin -> Quick Setup -> Database -> Migrate Database` ou `POST /admin/db_migration`); antes da migração, os e-mails são armazenados como antes, mesmo quando ativado.** Após desativar, os e-mails novos são armazenados da maneira tradicional e os e-mails em blocos permanecem legíveis. | `false` | `true` |
| `CLEANUP_BATCH_SIZE`            | Número    | Não       | Limite por execução para tarefas integradas de e-mail, envio de e-mails e limpeza de endereços, faixa válida `1-5000`. Valores menores reduzem a pressão D1 por execução; valores maiores limpam os backlog mais rapidamente. | `3000` | `3000` |

> [!NOTE]
> Os resultados de autenticação seguem seus padrões: SPF `none` significa que nenhum domínio ou registro SPF utilizável foi encontrado, e SPF `neutral` deve ser tratado como `none`. DKIM `none` significa que a mensagem não foi assinada, e DKIM `neutral` também é tratado como não assinada; DMARC `none` significa que nenhuma política DMARC aplicável foi encontrada. Resultados não registrados e versões de métodos não suportados são ignorados. `JUNK_MAIL_CHECK_LIST` trata esses resultados como ausentes, enquanto `JUNK_MAIL_FORCE_PASS_LIST` ainda requer um `pass` explicitamente suportado.
>
> `ENABLE_MAIL_GZIP` aumenta o custo de CPU para a compressão GZIP durante o escrita e para a descompressão durante a leitura. Os Workers do plano gratuito têm maior probabilidade de atingir os limites de CPU, por isso recomenda-se um plano pago antes de ativar isso.
>
> `Junk mail checking` e `attachment removal` requerem análise de e-mail, CPU livre é limitada, pode causar grande tempo de análise de e-mail
>
> Se você deseja capacidades mais fortes de análise de e-mails
>
> Consulte [Configurar o worker para usar WASM para análise de e-mails](/pt-BR/guide/feature/mail_parser_wasm_worker)

## Variáveis Relacionadas ao Webhook {#webhook-related-variables}

| Nome da Variável    | Tipo      | Obrigatório | Descrição                                       | Padrão / Quando não definido | Exemplo            |
| ---------------- | --------- | -------- | ------------------------------------------------- | -------------------- | ------------------ |
| `ENABLE_WEBHOOK` | Texto/JSON | Não       | Ativar webhook ou não                         | `false`              | `true`             |
| `FRONTEND_URL`   | Texto      | Não       | URL do frontend, usada para enviar URLs de e-mails de webhook | Vazio                | `https://xxxx.xxx` |
| `BACKEND_URL`    | Texto      | Não       | URL de base pública do backend para links de anexos assinados | Vazio; URLs de anexos omitidas | `https://temp-email-api.example.com` |

> [!NOTE]
> A funcionalidade Webhook requer análise de e-mails, e a CPU do plano gratuito é limitada, podendo causar tempo limite na análise de e-mails.
>
> Se você deseja capacidades mais fortes de análise de e-mails
>
> Consulte [Configurar o worker para usar WASM para análise de e-mails](/pt-BR/guide/feature/mail_parser_wasm_worker)

## Variáveis Relacionadas ao Usuário {#user-related-variables}

| Nome da Variável                         | Tipo      | Obrigatório | Descrição                                                                                          | Padrão / Quando não definido | Exemplo   |
| ------------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `USER_DEFAULT_ROLE` | Texto | Não | Papel padrão no cadastro com verificação por e-mail ou no primeiro login por OAuth2. Não use `ADMIN_USER_ROLE`. | Vazio; nenhum papel atribuído | `vip` |
| `ADMIN_USER_ROLE`                     | Texto      | Não       | Usuários cujo papel é igual a `ADMIN_USER_ROLE` podem acessar o Console de Administração                               | Vazio; nenhum papel concede acesso de Administrador | `admin` |
| `USER_ROLES`                          | JSON      | Não       | Lista personalizada de papéis de usuário; `role` é um nome personalizado, enquanto `vip` e `admin` são apenas exemplos.             | `[]`                 | Veja abaixo |
| `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` | Texto/JSON | Não       | Desativar a criação de caixas postais de usuários anônimos; quando ativado, os usuários só podem criar endereços após o login   | `false`              | `true`    |
| `NO_LIMIT_SEND_ROLE`                  | Texto      | Não       | Papéis que podem enviar e-mails ilimitados, vários papéis separados por vírgulas                             | Vazio; todas as funções usam verificações de equilíbrio | `vip,admin` |

> [!NOTE] Configuração do papel do usuário do USER_ROLES
>
> - Nomes de funções são definidos pelo deployer; `vip` e `admin` nos exemplos não são funções integradas. `USER_DEFAULT_ROLE`, `ADMIN_USER_ROLE` e `NO_LIMIT_SEND_ROLE` referem-se a essas configurações pelo mesmo nome de função.
> - Se `domains` estiver vazio, será usado `DEFAULT_DOMAINS`; se `DEFAULT_DOMAINS` também estiver vazio, ele recairá para `DOMAINS`.
> - Se o prefixo for nulo, será usado o prefixo padrão; se o prefixo for uma string vazia, nenhum prefixo será usado.
>
> Ao implantar através da UI, configure `USER_ROLES` neste formato: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`
>
> Ao implantar via CLI, consulte `worker/wrangler.toml.template` e configure `USER_ROLES` neste formato: `[{ domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "vip", prefix = "vip" }, { domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "admin", prefix = "" }]`

## Variáveis Relacionadas à Web {#web-related-variables}

| Nome da Variável              | Tipo        | Obrigatório | Descrição                                                              | Padrão / Quando não definido | Exemplo               |
| -------------------------- | ----------- | -------- | ------------------------------------------------------------------------ | -------------------- | --------------------- |
| `DEFAULT_LANG`             | Texto        | Não       | Idioma padrão da mensagem de erro do Worker, suporta `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`                | As APIs gerais recorrem a `en`; o Telegram recorre a `zh` | `zh` |
| `TITLE`                    | Texto        | Não       | Título da página do site frontend personalizado, suporta HTML                        | Título localizado integrado | `Custom Title`    |
| `ANNOUNCEMENT`             | Texto        | Não       | Anúncio de página frontend personalizada, suporta HTML                         | Vazio; oculto        | `Custom Announcement` |
| `ALWAYS_SHOW_ANNOUNCEMENT` | Texto/JSON   | Não       | Será exibido sempre um anúncio, mesmo quando não houver alterações               | `false`              | `true`                |
| `COPYRIGHT`                | Texto        | Não       | Texto do rodapé do frontend personalizado, suporta HTML                               | `Dream Hunter`       | `Custom Copyright`    |
| `ADMIN_CONTACT`            | Texto        | Não       | Informações de contato do administrador, pode ser qualquer string                             | Vazio; oculto        | `xxx@gmail.com`       |
| `DISABLE_SHOW_GITHUB`      | Texto/JSON   | Não       | Ocultar o link do GitHub globalmente                                            | `false`; visível     | `true`                |
| `DISABLE_SHOW_GITHUB_FOR_USER` | Texto/JSON | Não     | Ocultar o link do GitHub para usuários normais, mantendo-o visível para usuários administrativos | `false`; visível | `true` |
| `STATUS_URL`               | Texto        | Não       | URL da página de monitoramento de status, exibe o botão do menu Status quando configurado     | Vazio; oculto        | `https://status.example.com` |
| `CF_TURNSTILE_SITE_KEY`    | Texto/Senha | Não       | Configuração do Turnstile CAPTCHA (para criação de novo endereço, código de registro, etc.) | Vazio; verificações relacionadas desativadas | `xxx` |
| `CF_TURNSTILE_SECRET_KEY`  | Texto/Senha | Não       | Configuração do Turnstile CAPTCHA (para criação de novo endereço, código de registro, etc.) | Vazio; verificações relacionadas desativadas | `xxx` |
| `ENABLE_GLOBAL_TURNSTILE_CHECK` | Texto/JSON | Não   | Ative o Turnstile CAPTCHA global para todos os formulários de login (login de administrador, login de usuário, login com senha de endereço), é necessário ter chaves Turnstile acima. | `false` | `true` |

## Variáveis Relacionadas ao Bot do Telegram {#telegram-bot-related-variables}

| Nome da Variável        | Tipo      | Obrigatório | Descrição                                                                 | Padrão / Quando não definido | Exemplo |
| -------------------- | --------- | -------- | --------------------------------------------------------------------------- | -------------------- | ------- |
| `TELEGRAM_WEBHOOK_SECRET` | Segredo | Não | Autentica as entregas do webhook do Telegram. Pode ficar sem configuração em instalações antigas. [Telegram](./feature/telegram.md#webhook-authentication) | — | — |
| `TG_MAX_ADDRESS`     | Número    | Não       | Número máximo de caixas postais que podem ser vinculadas ao Bot do Telegram           | `5`                  | `5`     |
| `TG_BOT_INFO`        | Texto      | Não       | As informações predefinidas do bot podem reduzir a latência do webhook                              | Vazio; consultado durante o tempo de execução | `{}` |
| `TG_ALLOW_USER_LANG` | Texto/JSON | Não       | Permitir que os usuários mudem de idioma por meio do comando `/lang`                          | `false`              | `true`  |
| `ENABLE_TG_PUSH_ATTACHMENT` | Texto/JSON | Não | Ative o envio de anexos de e-mail via push do Telegram, com limite de 50MB por arquivo | `false` | `true` |

> [!NOTE]
> A funcionalidade do Telegram requer análise de e-mails, e a CPU do plano gratuito é limitada, podendo causar tempo limite na análise de e-mails
>
> Se você deseja capacidades mais fortes de análise de e-mails
>
> Consulte [Configurar o worker para usar WASM para análise de e-mails](/pt-BR/guide/feature/mail_parser_wasm_worker)

## Redirecionamento de E-mail - Variáveis Relacionadas {#email-forwarding-related-variables}

Regras do administrador ou `SUBDOMAIN_FORWARD_ADDRESS_LIST` direcionando endereços sob domínios listados no reuso do `DOMAINS` recebem processamento para armazenamento, extração e notificações, mas não reencaminham ou respondem automaticamente novamente. Endereços desconhecidos seguem a configuração existente de rejeição de destinatário. Os originais são mantidos por padrão; habilite “Excluir original após encaminhamento” em uma regra para excluir o original atual no final do processamento do e-mail após a entrega bem-sucedida. `FORWARD_ADDRESS_LIST` apenas encaminha para endereços externos através do Cloudflare e não utiliza o envio pelo caixa postal interno. Não é necessária a migração do banco de dados.

| Nome da Variável                     | Tipo | Obrigatório | Descrição                                                                              | Padrão / Quando não definido | Exemplo   |
| --------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------- | -------------------- | --------- |
| `SUBDOMAIN_FORWARD_ADDRESS_LIST`  | JSON | Não       | Configuração de encaminhamento de subdomínio/rule, suporta filtragem por domínio e regex de origem  | `[]`; desativado       | Veja abaixo |

> [!NOTE] Configuração SUBDOMAIN_FORWARD_ADDRESS_LIST
>
> A versão 1.2.0 adicionou os campos `sourcePatterns` e `sourceMatchMode` para filtragem por regex de endereço do remetente:
>
> - `domains`: Lista de domínios alvo; corresponde a todos os domínios se estiver vazia
> - `forward`: Endereço de destino de encaminhamento
> - `deleteOriginal`: Exclui o e-mail original no final do processamento de e-mails após a aplicação desta regra (opcional, padrão `false`; self-forwards e falhas não o excluem; os links do e-mail original e anexos deixam de funcionar após a exclusão)
> - `sourcePatterns`: Lista de regex para endereços de origem (opcional)
> - `sourceMatchMode`: Modo de correspondência, `any` (corresponder a qualquer um, padrão) ou `all` (corresponder a todos)
> - `recipientPatterns`, `recipientMatchMode`: Lista opcional de regex para destinatários e modo de correspondência `any` (padrão) / `all`, com o mesmo comportamento dos filtros de remetente
>
> Os filtros de domínio, remetente e destinatário devem coincidir; os filtros vazios são ignorados. A correspondência de regex é case-insensível em relação ao endereço completo do envelope, e não aos cabeçalhos MIME. Por exemplo, `{"domains":["example.com"],"forward":"admin@example.com","recipientPatterns":["^[^@]*admin[^@]*@"]}` redireciona destinatários que contêm `admin` para a caixa postal interna de administrador. Desative “Bloquear recebimento de e-mails de endereços desconhecidos” se o destinatário original não for uma caixa postal registrada. O comportamento atual de rejeição, encaminhamento e exclusão permanece inalterado; não é necessária nenhuma migração de banco de dados.
>
> Os padrões de encaminhamento aceitam até 200 caracteres. Revise expressões regulares com retrocesso custoso. O limite de tamanho, por si só, não evita ReDoS.
>
> ```toml
> SUBDOMAIN_FORWARD_ADDRESS_LIST = """
> [
>     {"domains":[""],"forward":"xxx1@xxx.com"},
>     {"domains":["subdomain-1.domain.com","subdomain-2.domain.com"],"forward":"xxx2@xxx.com"},
>     {"domains":["example.com"],"forward":"admin@xxx.com","sourcePatterns":[".*@github.com",".*@gitlab.com"],"sourceMatchMode":"any"}
> ]
> """
> ```

## Outras Variáveis {#other-variables}

| Nome da Variável           | Tipo      | Obrigatório | Descrição                                                                                                                                                                                                                                                   | Padrão / Quando não definido | Exemplo   |
| ----------------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `ENABLE_ANOTHER_WORKER` | Texto/JSON | Não       | Permitir que outros Workers processem e-mails                                                                                                                                                                                                             | `false`              | `true`    |
| `ANOTHER_WORKER_LIST`   | JSON      | Não       | - Configuração para outros Workers processarem e-mails; múltiplos Workers podem ser configurados <br/> - Filtragem por palavras-chave e chamada ao método do Worker associado (o nome do método padrão é `rpcEmail`)<br/> - `keywords` é obrigatório; caso contrário, o Worker não será acionado | `[]` | Veja abaixo |

> [!NOTE]
> Exemplo de configuração `ANOTHER_WORKER_LIST`
>
> ```toml
> #ANOTHER_WORKER_LIST ="""
> #[
> #    {
> #        "binding":"AUTH_INBOX",
> #        "method":"rpcEmail",
> #        "keywords":[
> #            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
> #            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
> #        ]
> #    }
> #]
> #
> ```
