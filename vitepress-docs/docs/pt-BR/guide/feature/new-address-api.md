# API de criação de endereços {#create-new-email-address-api}

::: warning Nota: Comparar JWT do endereço vs JWT do usuário
Esta página descreve o **Address JWT**, que é diferente do **User JWT**:

- **Endereço JWT**: Retornado ao criar uma caixa postal via `/api/new_address` ou `/admin/new_address`
  - Use o cabeçalho `Authorization: Bearer <jwt>`
  - Acessar os endpoints `/api/*` (visualizar e-mails, excluir e-mails, etc.)

- **JWT do Usuário**: Obtenido via `/user_api/login` ou `/user_api/register`
  - Use o cabeçalho `x-user-token: <jwt>`
  - Acessar os endpoints `/user_api/*` (gestão de conta de usuário)

**Não confunda esses dois tipos de JWT!**
:::

## Criar endereço de e-mail via API de administrador {#create-email-address-via-admin-api}

Este é um exemplo em `python` que utiliza a biblioteca `requests` para enviar e-mails.

```python
import requests

res = requests.post(
    # Replace xxxx.xxxx with your worker domain
    "https://xxxx.xxxx/admin/new_address",
    json={
        # Enable prefix (True/False)
        "enablePrefix": True,
        "name": "<email_name>",
        "domain": "<email_domain>",
        # Optional: ISO 8601 string or epoch ms; omit or null for never expiring
        # "expiresAt": "2030-12-31T23:59:59Z",  # Replace with a future date when using expiry.
    },
    headers={
        'x-admin-auth': "<your_website_admin_password>",
        # "x-custom-auth": "<your_website_password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)

# Returns {"jwt": "<Jwt>", "address": "<email_address>", "address_id": 123}
print(res.json())
```

### Nomes aleatórios e prefixos personalizados

- Envie `randomNameLength` como um número inteiro de 1 a 30 no lugar de `name`. A parte gerada contém exatamente essa quantidade de letras minúsculas. O Worker tenta novamente se o endereço já existir.
- Defina `enablePrefix` como `true` e envie `customPrefix` para substituir o prefixo do site nesta solicitação. São aceitos de 1 a 34 letras ASCII, dígitos, hífens ou sublinhados. O prefixo é aparado, convertido para letras minúsculas e anexado diretamente ao nome.

### Tempo de expiração opcional (`expiresAt`) {#optional-expiration-time-expiresat}

Esta funcionalidade é controlada por `ENABLE_ADDRESS_EXPIRY` (padrão `false`):
- **Migrar Antes de Habilitar**: As implantações existentes devem executar a migração do banco de dados `v0.0.11` (`Admin -> Quick Setup -> Database -> Migrate Database`, `POST /admin/db_migration`, ou `db/2026-11-18-address-expires-at.sql`) **antes** de definir `ENABLE_ADDRESS_EXPIRY = true`. Se um banco existente não tiver registro de versão, verifique seu esquema e aplique os patches SQL antigos que faltarem antes de executar `POST /admin/db_migration`. Conclua a migração exigida pela versão atual do Worker antes de habilitar a expiração. `db/2026-11-18-address-expires-at.sql` é apenas o patch de expiração para `v0.0.10` e não registra a versão do esquema.
- **Com a função desativada**: quando `ENABLE_ADDRESS_EXPIRY` é `false` (padrão), os controles de expiração ficam ocultos e a verificação e a limpeza ficam suspensas, sem apagar os valores `expires_at` salvos. Nesse caso, a verificação retorna `403` se for passado um valor diferente de `null` para `expiresAt`.

Quando `ENABLE_ADDRESS_EXPIRY = true`, tanto `/api/new_address` quanto `/admin/new_address` aceitam o campo opcional `expiresAt`:
- Omita ou passe `null` (padrão) para que o endereço nunca expire.
- `expiresAt`: informe um instante futuro em milissegundos desde a época Unix ou uma data e hora ISO 8601 em formato estendido, com fuso horário explícito (por exemplo, `"2030-12-31T23:59:59Z"`). O formato de banco de dados `YYYY-MM-DD HH:mm:ss` também é aceito e interpretado como UTC. A data deve ser anterior a `2100-01-01T00:00:00Z`. Ao enviar o formulário, a interface converte a duração escolhida neste campo.
- Uma vez expira, a autenticação/cadastro do mailbox compartilhado e as ações do usuário com endereço único rejeitam o acesso imediatamente. As mensagens de entrada ainda seguem o `blockReceiveUnknowAddressEmail` até que a limpeza remova o endereço.
- A exclusão real de endereços expirados e seus e-mails ocorre em lotes limitados durante o cron agendado (`expiredAddress`) quando `[triggers]` `crons` está ativado no `wrangler.toml` (comentado para fora por padrão no `wrangler.toml.template`), então o horário exato da remoção depende do cron e do progresso do backlog.

### Crie um endereço de caixa postal de subdomínio {#create-a-subdomain-mailbox-address}

Se seu domínio base já estiver configurado em `DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES`, e
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` está ativado (também pode ser ativado no painel administrativo),
As APIs de create-address podem aceitar subdomínios diretamente:

```python
import requests

res = requests.post(
    "https://xxxx.xxxx/admin/new_address",
    json={
        "enablePrefix": True,
        "name": "project001",
        "domain": "team.example.com",
    },
    headers={
        'x-admin-auth': "<your_website_admin_password>",
        "Content-Type": "application/json"
    }
)
```

- Se `example.com` é um domínio base permitido, `team.example.com` e `dev.team.example.com` podem corresponder com sucesso.
- Domínios semelhantes, como `badexample.com`, **não** serão tratados como `example.com`
- Isso é diferente de `RANDOM_SUBDOMAIN_DOMAINS`: aqui, o chamador **especifica explicitamente** o subdomínio, em vez do sistema gerar um aleatório.
- No painel de administração, isso pode ser definido como **Seguir Variável de Ambiente / Habilitar Forçado / Desabilitar Forçado**. Escolher **Seguir Variável de Ambiente** limpa a sobrecarga da administração e retorna ao comportamento de fallback do ambiente.

Se `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` for explicitamente `false`, o painel de administração não poderá ativar o recurso.

## Exemplo de API para Criar Nomes de Usuário e Endereços de E-mail Aleatórios em Lote {#batch-create-random-username-email-addresses-api-example}

### Criar endereços de e-mail em lote via API de administrador {#batch-create-email-addresses-via-admin-api}

Este é um exemplo em `python` que utiliza a biblioteca `requests` para enviar e-mails.

```python
import os
import requests
import random
import string
from concurrent.futures import ThreadPoolExecutor, as_completed


def generate_random_name():
    # Generate 5 lowercase letters
    letters1 = ''.join(random.choices(string.ascii_lowercase, k=5))
    # Generate 1-3 digits
    numbers = ''.join(random.choices(string.digits, k=random.randint(1, 3)))
    # Generate 1-3 lowercase letters
    letters2 = ''.join(random.choices(string.ascii_lowercase, k=random.randint(1, 3)))
    # Combine into final name
    return letters1 + numbers + letters2


def fetch_email_data(name):
    try:
        res = requests.post(
            "https://<worker_domain>/admin/new_address",
            json={
                "enablePrefix": True,
                "name": name,
                "domain": "<email_domain>",
            },
            headers={
                'x-admin-auth': "<your_website_admin_password>",
                # "x-custom-auth": "<your_website_password>", # If private site password is enabled
                "Content-Type": "application/json"
            }
        )

        if res.status_code == 200:
            response_data = res.json()
            email = response_data.get("address", "no address")
            jwt = response_data.get("jwt", "no jwt")
            return f"{email}----{jwt}\n"
        else:
            print(f"Request failed, status code: {res.status_code}")
            return None
    except requests.RequestException as e:
        print(f"Request error: {e}")
        return None


def generate_and_save_emails(num_emails, output_file):
    def open_private(path, flags):
        return os.open(path, flags, 0o600)

    with ThreadPoolExecutor(max_workers=30) as executor, open(output_file, 'x', encoding='utf-8', opener=open_private) as file:
        futures = [executor.submit(fetch_email_data, generate_random_name()) for _ in range(num_emails)]

        for future in as_completed(futures):
            result = future.result()
            if result:
                file.write(result)


# Choose a new filename for each run. Existing files are left intact.
generate_and_save_emails(10, 'email.txt')

```
