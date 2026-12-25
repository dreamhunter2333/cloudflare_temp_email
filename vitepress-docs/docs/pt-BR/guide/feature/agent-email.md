# Uso da caixa postal com agentes de IA {#ai-agent-mailbox-usage}

Para agentes de IA como OpenClaw / Codex / Cursor: consumir uma caixa postal temporária diretamente usando um `Address JWT + API base URL` fornecido pelo usuário — listar a caixa de entrada, buscar um único correio, extrair códigos de verificação / links mágicos.

## Pré-requisitos {#prerequisites}

O usuário deve primeiro abrir a interface frontend (por exemplo, `https://mail.example.com`) em um navegador e **criar ou fazer login em um endereço de caixa de correio**. Este passo pode exigir a passagem por um Turnstile CAPTCHA, que os agentes não podem completar automaticamente.

Após criar ou fazer login, o **Address JWT** é exibido na interface frontend e pode ser copiado diretamente. O usuário fornece ao agente:

1. **Endereço JWT** — copie da interface de usuário frontend
2. **URL base da API** — Em implantações separadas, use a URL do Worker. Se o frontend encaminhar as solicitações da API, use a origem do frontend.
3. *(opcional)* **Senha do site** — apenas se a implantação habilitou `x-custom-auth`

### Persistência de credenciais {#credential-persistence}

Para evitar inserir as credenciais toda vez, o agente salva-as em `~/.cf-temp-mail/credentials.json`:

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

Na primeira utilização, o agente lê o arquivo se existir; caso contrário, pergunta ao usuário e salva para a próxima vez. Antes de cada solicitação, valida o JWT via `GET /api/settings` — se retornar `401`, o agente informa ao usuário que o JWT expirou, pede um novo e atualiza o arquivo.

Quando `GET /api/settings` retornar um `new_address_token` não nulo, substitua o JWT de endereço salvo.

## Por que a API `parsed_mail`? {#why-parsed-mail-api}

Por design, `/api/mails` e `/api/mail/:id` retornam o formato raw RFC822 (campo `raw`), portanto, o agente deve incluir um parser MIME para obter `subject` / `text` / `html`.

Para permitir que os agentes consumam a caixa postal diretamente, o projeto adiciona endpoints de leitura única **server-parsed** que reutilizam a mesma lógica `postal-mime` usada pelo frontend:

| Tarefa                    | Método | Caminho                                 | Retorna                                   |
| ----------------------- | ------ | ------------------------------------ | ----------------------------------------- |
| Informações de endereço            | GET    | `/api/settings`                      | `{ address }`               |
| Créditos de envio | GET    | `/api/send_balance`                      | `{ address, send_balance }`               |
| Lista de e-mails analisados       | GET    | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| Obter um e-mail parseado     | GET    | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit` é limitado a `1..100`, `offset` é baseado em 0.

Formato `parsedMail`:

```json
{
  "id": 42,
  "message_id": "<...>",
  "source": "noreply@foo.com",
  "address": "abc@yourdomain.com",
  "created_at": "2026-04-21 10:00:00",
  "sender":  "Foo <noreply@foo.com>",
  "subject": "Your code is 123456",
  "text":    "Your code is 123456\n",
  "html":    "<p>Your code is <b>123456</b></p>",
  "attachments": [
    { "filename": "a.pdf", "mimeType": "application/pdf", "disposition": "attachment", "size": 12345 }
  ]
}
```

**O conteúdo binário do anexo não está incluído** nas respostas `parsed_*` — apenas metadados. Se você precisar dos bytes, use `/api/mail/:id` e analise a fonte bruta por conta própria.

## Cabeçalhos obrigatórios {#required-headers}

- `Authorization: Bearer <JWT>` - exigido em cada pedido `/api/*`
- `x-custom-auth: <SITE_PASSWORD>` — apenas quando o site habilita a senha privada
- `x-lang` — Idioma opcional das mensagens de erro. Códigos aceitos: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning Não confunda Address JWT com User JWT
O endereço JWT vai para `Authorization: Bearer`, e o JWT do usuário vai para `x-user-token`. Misturá-los retorna `401 InvalidAddressCredentialMsg`.
:::

## Exemplos {#examples}

### 1. Testar com fumaça o JWT {#_1-smoke-test-the-jwt}

Se houver uma senha de acesso ao site, forneça-a aos exemplos pela variável de ambiente `SITE_PASSWORD`.

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com" }
```

Se retornar `401`, o JWT está errado / expirado / não corresponde ao `BASE` — peça ao usuário um novo.

### 2. Listar a caixa de entrada (parcialmente processada) {#_2-list-the-inbox-parsed}

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3. Enviar e-mail {#_3-send-mail}

É necessário que `send_balance > 0` (verifique via `/api/send_balance`). A implantação deve ter um método de envio configurado (Resend / SMTP / Cloudflare Email Routing binding).

| Tarefa                    | Método | Caminho                            | Corpo / Retorna                              |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------- |
| Enviar solicitação de acesso     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                  |
| Enviar e-mail               | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`        |
| Lista enviada (sendbox)     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                |
| Excluir item enviado        | DELETE | `/api/sendbox/:id`              | `{ success: true }`                        |

`sendMailBody`:

```json
{
  "from_name": "My Name",
  "to_mail": "recipient@example.com",
  "to_name": "Recipient",
  "subject": "Hello",
  "content": "<p>Hi</p>",
  "is_html": true
}
```

`from_name` e `to_name` são opcionais (uma string vazia é aceita). `is_html: false` envia texto puro.

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## fallback: análise local da fonte bruta {#fallback-local-parse-of-raw-source}

Se `/api/parsed_mails` / `/api/parsed_mail/:id` retorne `404` (implantação antiga) ou um erro de análise, use `/api/mails` / `/api/mail/:id` (RFC822 `raw`) como fallback e **analise localmente com a mesma estratégia do frontend**: primeiro `mail-parser-wasm`, em caso de falha, use `postal-mime` (referência de implementação: `frontend/src/utils/email-parser.ts`).

```bash
npm i mail-parser-wasm postal-mime
```

```js
async function parseRaw(raw) {
    try {
        const { parse_message } = await import('mail-parser-wasm');
        const m = parse_message(raw);
        if (m?.subject && (m?.body_html || m?.text)) {
            return {
                sender: m.sender || '',
                subject: m.subject || '',
                text: m.text || '',
                html: m.body_html || '',
                attachments: (m.attachments || []).map(a => ({
                    filename: a.filename || a.content_id || '',
                    mimeType: a.content_type || '',
                    size: a.content?.length ?? 0,
                })),
            };
        }
    } catch { /* fall through */ }
    const PostalMime = (await import('postal-mime')).default;
    const p = await PostalMime.parse(raw);
    const sender = p.from?.name && p.from?.address
        ? `${p.from.name} <${p.from.address}>`
        : (p.from?.address || '');
    return {
        sender,
        subject: p.subject || '',
        text: p.text || '',
        html: p.html || '',
        attachments: (p.attachments || []).map(a => ({
            filename: a.filename || a.contentId || '',
            mimeType: a.mimeType || '',
            size: a.content?.byteLength ?? 0,
        })),
    };
}

// Set MAIL_API_BASE, ADDRESS_JWT and MAIL_ID in the Node.js process environment.
// Set SITE_PASSWORD only if the site requires a password.
const { MAIL_API_BASE, ADDRESS_JWT, MAIL_ID, SITE_PASSWORD } = process.env;
if (!MAIL_API_BASE || !ADDRESS_JWT || !MAIL_ID || !/^[1-9]\d*$/.test(MAIL_ID)) {
    throw new Error("Set MAIL_API_BASE, ADDRESS_JWT and a positive MAIL_ID");
}

const base = MAIL_API_BASE.replace(/\/+$/, "");
const response = await fetch(`${base}/api/mail/${MAIL_ID}`, {
    headers: {
        Authorization: `Bearer ${ADDRESS_JWT}`,
        ...(SITE_PASSWORD ? { "x-custom-auth": SITE_PASSWORD } : {}),
    },
});
if (!response.ok) throw new Error(`Mail request failed: ${response.status}`);
const row = await response.json();
if (!row) throw new Error(`Mail ${MAIL_ID} not found`);
const parsed = await parseRaw(row.raw);
```

Para obter os bytes dos anexos, use o resultado original de `PostalMime.parse(raw)`. A função `parseRaw` retorna apenas metadados.

## Disciplina de pesquisas {#polling-discipline}

- Comece em 3s, retardo exponencial limitado a 10s
- Desduplique por e-mail `id`
- Nunca faça a consulta mais rápido do que uma vez por segundo
- Respeite o `429` — descanse e tente novamente

## `cf-temp-mail-agent-mail` Habilidade {#cf-temp-mail-agent-mail-skill}

O repositório inclui uma habilidade de agente em `skills/cf-temp-mail-agent-mail/` que encapsula o fluxo mencionado acima. Funciona com Claude Code / Cursor / Codex / OpenClaw e outros agentes.

Escolha qualquer método de instalação:

```bash
# Option 1: npx skills (recommended, auto-detects multiple agents)
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail
# Add -g to install globally
npx skills add dreamhunter2333/cloudflare_temp_email --skill cf-temp-mail-agent-mail -g

# Option 2: npx degit to copy into your agent's skills folder
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
mkdir -p "$SKILL_INSTALL_DIR"
npx degit "dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail#main" "$SKILL_INSTALL_DIR/cf-temp-mail-agent-mail"

# Option 3: clone and copy
SKILL_INSTALL_DIR="$HOME/.agents/skills" # Adjust for your agent if needed
SKILL_SOURCE_DIR=$(mktemp -d)
git clone --depth 1 https://github.com/dreamhunter2333/cloudflare_temp_email.git "$SKILL_SOURCE_DIR"
mkdir -p "$SKILL_INSTALL_DIR"
cp -R "$SKILL_SOURCE_DIR/skills/cf-temp-mail-agent-mail" "$SKILL_INSTALL_DIR/"
```

Consulte [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md) para mais detalhes.

## Erros Comuns {#common-errors}

- `401 InvalidAddressCredentialMsg` — JWT incorreto / expirado / enviado através do cabeçalho errado. Peça ao usuário um JWT novo.
- `401 CustomAuthPasswordMsg` — o site requer `x-custom-auth`; anexe `SITE_PASSWORD`.
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit` deve estar entre 1 e 100, `offset ≥ 0`.
- `429` — limite de taxa; espere e tente novamente.
