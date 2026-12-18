# Backend no Cloudflare Workers {#cloudflare-worker-backend}

> [!warning] Atenção
> O domínio `worker.dev` não é acessível na China, por favor use um domínio personalizado.

## Inicializar Projeto {#initialize-project}

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## Criar Cache KV {#create-kv-cache}

> [!NOTE]
> Se você deseja habilitar o registro de usuários e precisar enviar verificação por e-mail, é necessário criar um cache `KV`. Você pode pular esta etapa se não for necessário.
> Se você precisar de um Bot do Telegram, é necessário criar um cache `KV`. Você pode pular este passo se não for necessário.

Crie a cache KV por meio da linha de comando, ou crie-a no console da Cloudflare, e então copie a configuração correspondente para o arquivo `wrangler.toml`.

```bash
wrangler kv namespace create DEV --binding KV
```

## Modifique o arquivo de configuração `wrangler.toml` {#modify-wrangler-toml-configuration-file}

> [!NOTE] Nota
> Para mais configurações variáveis, por favor consulte [Documentação de Variáveis do Worker](/pt-BR/guide/worker-vars)

Edite `wrangler.toml` antes de implantar. Mantenha `binding = "DB"` em `[[d1_databases]]` e informe o nome e o ID do banco D1 que você criou. Configure `DOMAINS` e troque o valor de exemplo de `JWT_SECRET` por um valor aleatório, gerado, por exemplo, com `openssl rand -hex 32`. Se ativar `ADMIN_PASSWORDS` ou `PASSWORDS`, defina suas próprias senhas. Defina `DEFAULT_DOMAINS` com os domínios padrão de `DOMAINS`, ou use `[]` para utilizar todos os domínios de `DOMAINS`.

```toml
name = "cloudflare_temp_email"
main = "src/worker.ts"
compatibility_date = "2024-09-23"
compatibility_flags = [ "nodejs_compat" ]

# If you want to use a custom domain, you need to add routes configuration
# Replace pattern with your own domain, which must already be added to your Cloudflare account
# Once configured, the Worker will serve via this custom domain instead of the default *.workers.dev domain
# routes = [
#  { pattern = "temp-email-api.xxxxx.xyz", custom_domain = true },
# ]

# If you want to deploy a worker with frontend assets, you need to add assets configuration
# [assets]
# directory = "../frontend/dist/"
# binding = "ASSETS"
# run_worker_first = true

# If you want to use scheduled tasks to clean up emails, uncomment the following and modify the cron expression
# [triggers]
# crons = [ "0 0 * * *" ]

# Send emails through Cloudflare
# send_email = [
#    { name = "SEND_MAIL" },
# ]

[vars]
# Email name prefix, can be configured as an empty string or not configured if no prefix is needed
PREFIX = "tmp"
# All domains used for temporary email, supports multiple domains
DOMAINS = ["xxx.xxx1" , "xxx.xxx2"]
# Secret key for signing JWTs used in login and authentication
# Use a random string, e.g. generated via: openssl rand -hex 32
JWT_SECRET = "xxx"

# Admin console password, if not configured, console access is not allowed
# ADMIN_PASSWORDS = ["123", "456"]
# Admin API IP whitelist; applies to admin-password and Admin user-token access
# ADMIN_API_IP_WHITELIST = ["203.0.113.10"]

# Whether to allow users to create emails, not allowed if not configured
ENABLE_USER_CREATE_EMAIL = true
# Allow users to delete emails, not allowed if not configured
ENABLE_USER_DELETE_EMAIL = true

# D1 database name and ID can be viewed in the Cloudflare console
[[d1_databases]]
binding = "DB"
database_name = "xxx" # D1 database name
database_id = "xxx" # D1 database ID

# KV config for user registration email verification, can be skipped if user registration is not enabled or registration verification is not enabled
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"

# Limite de requisições por IP para criação de caixas de e-mail, login com senha e outras operações
# [[unsafe.bindings]]
# name = "RATE_LIMITER"
# type = "ratelimit"
# namespace_id = "1001"
# # 10 requests per minute
# simple = { limit = 10, period = 60 }

# Bind other workers to process emails, for example, using auth-inbox AI capabilities to parse verification codes or activation links
# [[services]]
# binding = "AUTH_INBOX"
# service = "auth-inbox"
```

> [!NOTE]
> Para manter as senhas fora de `wrangler.toml`, `ADMIN_PASSWORDS` e `PASSWORDS` também podem ser definidos como segredos. O segredo é sempre uma string, então insira a lista como um array JSON, por exemplo `["my-password"]`. A senha pura `my-password` não é解析ada: a configuração inválida `PASSWORDS` retorna `500 / Invalid PASSWORDS configuration` em vez de desativar a proteção de senha; uma falha na análise de JSON em `ADMIN_PASSWORDS` impede o login com senha de administrador.
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## Implantar Worker com Frontend (Opcional) {#deploy-worker-with-frontend-optional}

> [!NOTE]
> Se você não precisa de um [worker com frontend], pode pular esta etapa.
> Consulte a documentação de implantação frontend mais adiante para a implantação separada de frontend e backend.

Assegure-se de que os assets do frontend sejam construídos no diretório `frontend/dist`.

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

Adicione a seguinte configuração no arquivo `wrangler.toml` no diretório `worker`.

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Configuração do Bot do Telegram {#telegram-bot-configuration}

> [!NOTE]
> Se você não precisar do Telegram Bot, pode pular esta etapa.

Por favor, crie um Bot do Telegram primeiro, depois obtenha o `token`, e execute o comando a seguir para adicionar o `token` aos segredos.

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## Implantar {#deploy}

A primeira implantação solicitará que você crie um projeto. Para a ramificação `production`, insira `production`.

```bash
pnpm run deploy
cd ..
```

Após a implantação bem-sucedida, você pode ver o `worker` `url` nas rotas, e a consola também exibirá o `worker` `url`.

![worker](/readme_assets/worker.png)

> [!NOTE]
> Abra o `url` do `worker`. Se ele exibir `OK`, a implantação foi bem-sucedida.
>
> Abra `/health_check`, se ele exibir `OK`, a implantação foi bem-sucedida.
