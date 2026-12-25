# API de E-mail {#mail-api}

## Validação e Renovação de Senha do Mailbox JWT {#mailbox-password-jwt-validation-and-renewal}

As APIs do Mailbox aceitam credenciais de caixa postal legadas e sessões de senha contendo `type: "address_password_login"`, `address`, `address_id`, `iat` e `exp`. O backend verifica as assinaturas e a identidade da caixa postal, e exige que as sessões de senha sejam não expirassem, emitidas não mais tarde que a hora atual, e válidas por no máximo 30 dias.

- As APIs do Mailbox mantêm `Authorization: Bearer <jwt>` sem necessidade de migração de banco de dados.
- `GET /api/settings` retorna `address`, `new_address_token` e o booleano `enableMailProcessing`, que indica se a caixa postal pode usar o serviço de IA do site. Uma sessão JWT com senha válida e menos de sete dias restantes recebe um novo token de 30 dias; caso contrário, `new_address_token` é `null`. As credenciais legadas não são renovadas, e as sessões expiradas precisam fazer login novamente.
- `GET /api/send_balance` retorna `address`, `send_balance`. Campos opcionais (`send_access_status`, `can_claim_send_balance`).
- Os clientes devem substituir seu token atual somente quando `new_address_token` não for nulo; quando for `null`, continuem a usar o token atual.

O cliente web atualiza apenas o JWT ativo a partir de uma resposta de configuração bem-sucedida. A cache local mantém as strings de token e seu comportamento de adição e vinculação existente, sem substituir ou duplicar tokens históricos. Mudar para uma sessão em cache expira requer fazer login novamente. A decodificação de JWT é apenas para exibir caixa postal, método de login e expiração do token; a autorização permanece no backend.

Com `ENABLE_ADDRESS_PASSWORD=true` e `ADDRESS_PASSWORD_LOGIN_ONLY=true`, o login com senha, a criação da caixa postal e os acessos autorizados de usuários, administradores e Telegram emitem JWTs de sessão com senha válidos por 30 dias. Use esses tokens na API da caixa postal e renove-os pelo endpoint `/api/settings` quando faltarem menos de sete dias para expirar. Com `ENABLE_ADDRESS_PASSWORD=false`, o login com senha retorna 403. Se as senhas da caixa postal estiverem ativadas e `ADDRESS_PASSWORD_LOGIN_ONLY=false`, o login com senha emite credenciais antigas. A criação de caixas postais e os demais acessos autorizados também emitem credenciais antigas quando o modo exclusivo com senha está inativo. As sessões válidas emitidas anteriormente continuam disponíveis e podem ser renovadas. As credenciais antigas, os links de login por credencial e o acesso direto à API continuam compatíveis. Os clientes da API só devem substituir o token atual se `new_address_token` não for nulo. A alteração da senha da caixa postal não revoga os JWTs já emitidos. Uma sessão renovada sempre antes de expirar não tem data fixa de encerramento.

A interface de usuário mantém o acesso com token de sessão e exibe o tempo de expiração do token. Os links de autenticação e códigos QR que usam esse token expiram ao mesmo tempo. O modo de acesso apenas com senha oculta os conteúdos das credenciais antigas, os detalhes da conexão e as opções de mudança de caixa postal antiga. A tabela de gerenciamento mantém as entradas de cache legadas para remoção manual e oculta a ação de mudança delas. O seletor ainda exibe a caixa postal atual conhecida. Desativar o switch restaura a alternância do cache legado.

O Telegram mantém seus tokens internos permanentes separados. A expiração é ignorada apenas para as vinculações históricas armazenadas lidas após a autenticação do Telegram, com a assinatura e a identidade da caixa postal ainda sendo verificadas. Novas vinculações exigem autenticação normal da caixa postal.

## Visualizar e-mails através da API Mail {#viewing-emails-via-mail-api}

Este é um exemplo em `python` usando a biblioteca `requests` para visualizar e-mails.

```python
import requests

limit = 10
offset = 0
res = requests.get(
    f"https://<your-worker-address>/api/mails?limit={limit}&offset={offset}",
    headers={
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)
```

**Nota**: `/api/mails` retorna dados brutos do RFC822 por design (por exemplo `source`/`raw`), e não garante campos processados como `subject`, `text` ou `html`. Parse o código bruto no lado do cliente (por exemplo, com `mail-parser-wasm` ou `postal-mime`) se você precisar de conteúdo de mensagem legível.

Para consultar a caixa de entrada periodicamente, use `GET /api/mails?limit=20&offset=0&pagination=simple`. A resposta inclui `results` e o booleano `hasMore`, que indica se há outra página. Esse modo dispensa a contagem total e retorna até `limit` mensagens. Omita `pagination` para manter o campo `count`.

Por padrão, as listas mostram a caixa de entrada. Use `GET /api/mails?limit=20&offset=0&folder=junk` para consultar a pasta Spam. O parâmetro `folder=junk` também funciona em `/api/parsed_mails`, `/user_api/mails`, `/admin/mails` e `/admin/mails_unknow`. As permissões de acesso e exclusão permanecem as mesmas. Após a migração, `is_junk` vale `1` para Spam e `0` para a caixa de entrada.

[Paginação da caixa de entrada na web](./mailbox#appearance-and-reading-layout)

## Resumir ou traduzir um e-mail {#summarize-or-translate-an-email}

Envie o JWT da caixa postal com qualquer uma das solicitações abaixo. Verifique `enableMailProcessing` em `GET /api/settings` para a disponibilidade e `enableMailProcessingReadFromServer` para o modo de origem. Por padrão, envia JSON `{ "subject": "...", "text": "..." }`; o Worker verifica a propriedade do e-mail sem ler ou analisar o conteúdo original.

- `POST /api/mails/:mail_id/summarize` retorna `{ "text": "..." }`.
- `POST /api/mails/:mail_id/translate` retorna `{ "subject": "...", "text": "..." }`. Opcionalmente, passe `targetLanguage` (`zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`); caso contrário, seguirá `x-lang`.

Para a tradução HTML no modo cliente, envie `html` em vez de `text`. Quando a leitura do servidor está ativada, envie `{}` para resumos ou `{ "format": "html" }` para tradução (use `"text"` para traduzir apenas a parte em texto puro). O Worker lê o e-mail armazenado e ignora o assunto e o corpo fornecidos pelo cliente. Leia o campo `html` ou `text` retornado: uma solicitação HTML recorre ao `text` se o e-mail armazenado não tiver parte HTML. O navegador aplica seus filtros de segurança de e-mail habituais, sem comparar o layout ou os links com o original. Selecione **Ver original** para voltar ao estado anterior.

Os resultados não são armazenados em cache ou persistidos. Veja [configuração do serviço de IA do site](./ai-extract#mail-processing).

Resumos e traduções compartilham um limite de saída de 8.192 tokens. As solicitações do navegador e as solicitações do Worker para modelos externos têm um tempo de timeout de 120 segundos. O limite de entrada permanece inalterado.

## API de E-mail do Administrador {#admin-mail-api}

Suporta filtro `address`

```python
import requests

url = "https://<your-worker-address>/admin/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**Nota**: `/admin/mails` segue o mesmo design de `/api/mails`: retorna dados MIME brutos armazenados. Se você precisar de assunto e corpo legíveis, processe o conteúdo bruto no lado do cliente.

**Nota**: A filtragem de palavras-chave foi removida da API de back-end. Se você precisar filtrar e-mails por conteúdo, por favor use o campo de filtragem no frontend na interface do usuário, que filtra a página atual exibida.

## API de Status de Leitura de E-mail {#mail-read-status-api}

Ative `ENABLE_MAIL_READ_STATUS` e atualize o banco de dados primeiro. Correios históricos têm `is_unread = NULL` e são tratados como lidos; correios novos têm `is_unread = 1`. Abrir e-mails não lidos da lista de e-mails da web marca-os como lidos, e a visualização de detalhes pode alterar o estado manualmente. Atualizar a página não a marca como lida:

- `PATCH /api/mails/:id/read`: define um e-mail pertencente ao endereço atual; use `{ "isUnread": true }` para e-mails não lidos ou `{ "isUnread": false }` para e-mails lidos

## Admin Get Mail API {#admin-get-mail-api}

Obter uma única mensagem por ID de e-mail sem JWT de caixa postal. Autenticar com `x-admin-auth`.
A resposta corresponde a uma entrada retornada por `/admin/mails`: o conteúdo bruto comprimido com gzip é descomprimido em `raw`, e `raw_blob` é excluído.

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers)

print(response.json())
```

## Admin Excluir E-mail API {#admin-delete-mail-api}

Excluir uma única mensagem por ID de e-mail.

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## API de Excluir Endereço do Administrador {#admin-delete-address-api}

Excluir um endereço de e-mail por ID (também exclui os e-mails associados, permissões do remetente e vinculações do usuário).

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/delete_address/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## API de Limpar Inbox de Administrador {#admin-clear-inbox-api}

Esvazia a caixa de entrada do endereço identificado pelo ID. As mensagens na pasta Spam são preservadas.

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_inbox/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## API para limpar itens enviados pelo administrador {#admin-clear-sent-items-api}

Limpar todos os e-mails enviados por endereço, por ID de endereço.

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_sent_items/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## API de E-mail do Usuário {#user-mail-api}

::: warning Nota: JWT do usuário vs JWT de endereço
Esses endpoints usam um **User JWT** (obtido via `/user_api/login` após o registro), com o cabeçalho `x-user-token`. Para vincular um endereço, também é necessário um Address JWT na mesma solicitação.

**Não confunda com Address JWT**:
- O Address JWT usa `Authorization: Bearer <jwt>` para acessar os endpoints `/api/*`.
- O usuário JWT usa `x-user-token: <jwt>` para acessar os endpoints `/user_api/*`.
:::

### Associe um endereço de e-mail a uma conta de usuário {#bind-an-email-address-to-a-user-account}

A associação de binding conecta uma caixa de mensagens existente ao conta de usuário atualmente autenticado, para que possa ser gerenciada no centro de usuários. Para associações do Telegram, consulte [Telegram Bot](./telegram.md#per-user-mail-push).

`POST /user_api/bind_address` requer ambas as credenciais:

| Cabeçalho | Valor |
| --- | --- |
| `x-user-token` | O JWT do usuário da conta atual, do campo `jwt` retornado pelo `POST /user_api/login` |
| `Authorization` | `Bearer <Address-JWT>`, usando o `jwt` retornado quando [Criando uma caixa postal](./new-address-api.md) ou o endereço JWT obtido após o login da caixa postal |

Não é necessário o corpo da solicitação. As identidades de usuário e caixa postal vêm desses dois JWTs; `user_id`, `address_id` e endereços de e-mail não podem ser fornecidos através do corpo da solicitação. Inclua `x-custom-auth` se o site exigir uma senha de acesso.

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/bind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"success": True}
```

O sucesso retorna `{"success": true}`; ligar o mesmo endereço ao mesmo usuário novamente também tem sucesso. Um endereço já ligado a outro usuário ou a um usuário que atingiu seu limite de endereços resulta em 400.

### Lista de Endereços Limitados {#bound-address-list}

`GET /user_api/bind_address` utiliza paginação do lado do servidor e aceita os seguintes parâmetros de consulta:

As solicitações sem parâmetros de paginação retornam a primeira página padrão. Não é suportado buscar todos os endereços vinculados em uma única solicitação.

| Parâmetro | Padrão | Descrição |
| --- | --- | --- |
| `limit` | `20` | Tamanho da página, de 1 a 100 |
| `offset` | `0` | Deslocamento de paginação |
| `query` | Vazio | Palavra-chave de filtro de endereço de e-mail opcional para os endereços vinculados do usuário atual; no máximo 100 caracteres, sem `%` ou `_` (consultas inválidas retornam 400) |

O array `results` contém apenas a página atual. O total filtrado é consultado apenas quando `offset=0`; páginas posteriores retornam `count: 0`, então os clientes devem manter o total da primeira página.

```python
import requests

url = "https://<your-worker-address>/user_api/bind_address"
headers = {
    "x-user-token": "<your-user-JWT-token>",
}
querystring = {
    "limit": "20",
    "offset": "0",
}
response = requests.get(url, headers=headers, params=querystring)
print(response.json())
```

### Obtenha um JWT de endereço para uma caixa postal vinculada {#get-an-address-jwt-for-a-bound-mailbox}

`GET /user_api/bind_address_jwt/:address_id` utiliza o JWT do usuário e retorna apenas as credenciais para caixas postais vinculadas ao usuário atual. Obtenha `address_id` de `results[].id` na lista de endereços acima. Use o `jwt` retornado como `Authorization: Bearer <jwt>` para os endpoints de caixa postal `/api/*`.

```python
import requests

address_id = 1
response = requests.get(
    f"https://<your-worker-address>/user_api/bind_address_jwt/{address_id}",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"jwt": "..."}
```

### Desvincular um endereço de e-mail {#unbind-an-email-address}

`POST /user_api/unbind_address` utiliza o JWT do usuário com um corpo `{"address_id": 1}` e retorna `{"success": true}` em caso de sucesso. Ele remove apenas a associação do usuário atual com a caixa postal, sem excluir a caixa postal ou suas mensagens, nem revogar os JWTs de endereço emitidos. Salve as credenciais da caixa postal antes de desvincular para manter o acesso ou vinculá-las novamente mais tarde.

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/unbind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
    json={"address_id": 1},
)
print(response.json())  # {"success": True}
```

### Lista de E-mails do Usuário {#user-mail-list}

Suporta filtro `address`

```python
import requests

url = "https://<your-worker-address>/user_api/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**Nota**: `/user_api/mails` também devolve conteúdo RFC822 bruto do armazenamento, analisa-o em seu cliente para extrair `subject`, `text` e `html`.

**Nota**: A filtragem de palavras-chave foi removida da API de back-end. Se você precisar filtrar e-mails por conteúdo, por favor use o campo de filtragem no frontend na interface do usuário, que filtra a página atual exibida.

## Obtenha um Token com um Endereço de Caixa de Correio e Senha {#get-a-token-with-a-mailbox-address-and-password}

Com `ENABLE_ADDRESS_PASSWORD=true`, envie `POST /api/address_login` para o Worker. Não é necessário um JWT existente para esta solicitação.

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<lowercase hexadecimal SHA-256 hash of the mailbox password>"
}
```

Use o endereço completo da caixa postal como `email`. Hashir a senha UTF-8 uma vez com SHA-256 e enviar o resultado de 64 caracteres em minúsculas hexadecimais como `password`, e não a senha em texto puro ou um hash do hash. Se o Turnstile global estiver ativado, envie também `cf_token` no corpo do JSON. Se a senha de um site privado estiver configurada, inclua o cabeçalho `x-custom-auth`.

Uma resposta bem-sucedida contém `{ "jwt": "...", "address": "mailbox@example.com" }`. Envie o `jwt` retornado no cabeçalho `Authorization: Bearer <jwt>` em solicitações subsequentes da API de caixa postal, como `GET /api/settings`. Proteja o hash da senha e o JWT como você protegeria uma senha.

Com `ADDRESS_PASSWORD_LOGIN_ONLY=true`, o token é válido por 30 dias a partir da emissão, e não por 30 dias de inatividade. Caso contrário, o login com senha retorna uma credencial antiga sem expiração fixa de 30 dias.
