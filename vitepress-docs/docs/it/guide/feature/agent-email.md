# AI Agente Mailbox Utilizzo {#ai-agent-mailbox-usage}

Per gli agenti AI come OpenClaw / Codex / Cursor: consumare una casella di posta temp direttamente utilizzando un utente fornito `Address JWT + API base URL` — elencare la casella di posta in arrivo, prendere una singola posta, estrarre i codici di verifica / link magici.

## Presupposti {#prerequisites}

L'utente deve prima aprire il frontend (ad es. `https://mail.example.com`) in un browser e **creare o accedere a un indirizzo mailbox**. Questo passaggio può richiedere il passaggio di Turnstile CAPTCHA che gli agenti non possono completare automaticamente.

Dopo la creazione o l'accesso, il **Indirizzo JWT** viene visualizzato nell'interfaccia utente frontend e può essere copiato direttamente. L'utente fornisce all'agente:

1. **Indirizzo JWT** — copia dall'interfaccia utente
2. **API URL della base** — Utilizzare Worker URL per distribuzioni separate, o l'origine frontend quando si proxies API richieste.
3. *(opzionale)* **Password del sito** — solo se l'implementazione è abilitata `x-custom-auth`

### Persistenza Credenziale {#credential-persistence}

Per evitare di inserire le credenziali ogni volta, l'agente li salva a `~/.cf-temp-mail/credentials.json`:

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

Al primo utilizzo l’agente legge le credenziali salvate o le chiede all’utente. Usa `GET /api/settings` per verificare il JWT dell’indirizzo prima di inviare altre richieste.

Quando `GET /api/settings` restituisce un non-null `new_address_token` , sostituire l'indirizzo salvato JWT .

## Perché `parsed_mail` API {#why-parsed-mail-api}

Per design, `/api/mails` e `/api/mail/:id` ritorno crudo RFC822 (`raw` campo), quindi l'agente deve spedire un MIME parser per ottenere `subject` / `text` / `html`.

Per permettere agli agenti di consumare direttamente la casella di posta, il progetto aggiunge **server-parlato** endpoint di sola lettura che riutilizzano gli stessi `postal-mime` logica usata dal frontend:

| Compiti                    | Metodo | Sentiero                                 | Resi                                   |
| ----------------------- | ------ | ------------------------------------ | ----------------------------------------- |
| Indirizzo info            | GET    | `/api/settings`                      | `{ address }`               |
| Crediti di invio | GET    | `/api/send_balance`                      | `{ address, send_balance }`               |
| Elenco delle mail parsed       | GET    | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| Ottenere una posta parsed     | GET    | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit` deve essere compreso tra 1 e 100; altrimenti l’API restituisce `400`. `offset` parte da zero. `count` indica il totale solo quando `offset=0` e vale `0` nelle pagine successive.

`parsedMail` forma:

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

**Attaccamento contenuto binario non è incluso** in `parsed_*` risposte — solo metadati. Se avete bisogno dei byte, ricadete `/api/mail/:id` e di pari passo con la fonte grezza.

## Intestazioni necessarie {#required-headers}

- `Authorization: Bearer <JWT>` — richiesto su ogni richiesta `/api/*`
- `x-custom-auth: <SITE_PASSWORD>` — solo quando il sito consente la password privata
- `x-lang` — Lingua facoltativa dei messaggi di errore. Codici supportati: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning Non confondere Indirizzo JWT con l'utente JWT
Indirizzo JWT va in `Authorization: Bearer`, utente JWT va in `x-user-token`. Mescolarli ritorna `401 InvalidAddressCredentialMsg`.
:::

## Esempi {#examples}

### 1. Test di fumo JWT {#_1-smoke-test-the-jwt}

Passare una password del sito facoltativa agli esempi tramite la variabile ambiente `SITE_PASSWORD`.

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com" }
```

Se il `401` contiene un errore JSON relativo alla password del sito, controlla `x-custom-auth`. Altrimenti controlla il JWT dell’indirizzo e `BASE`, e chiedi un nuovo JWT se è scaduto.

### 2. Elenca la casella di posta (parlato) {#_2-list-the-inbox-parsed}

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3. Inviare la posta {#_3-send-mail}

Richiede `send_balance > 0` (controllare via `/api/send_balance`). L'implementazione deve avere un metodo di invio configurato (Resend / SMTP / Cloudflare Email Routing vincolante).

| Compiti                    | Metodo | Sentiero                            | Corpo / Resi                              |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------- |
| Richiedi l'accesso     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                  |
| Invia mail               | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`        |
| Lista inviata (sendbox)     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                |
| Eliminare l'oggetto inviato        | DELETE | `/api/sendbox/:id`              | `{ success: true }`                        |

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

`from_name` e `to_name` sono facoltativi (la stringa di vuoto va bene). `is_html: false` invia testo semplice.

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## Fallback: la parsa locale della fonte grezza {#fallback-local-parse-of-raw-source}

Segnala `/api/parsed_mails` / `/api/parsed_mail/:id` restituisce `404` (distribuzione più vecchia) o un errore di parse, tornare indietro a `/api/mails` / `/api/mail/:id` (RFC822) `raw`) e **parse localmente con la stessa strategia del frontend**: `mail-parser-wasm` prima, `postal-mime` come fallback (riferimento di attuazione: `frontend/src/utils/email-parser.ts`).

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

Per gli byte di allegato, leggere il risultato originale `PostalMime.parse(raw)`. L'helper `parseRaw` sopra restituisce solo metadati.

## La disciplina di inquinamento {#polling-discipline}

- Iniziare a 3s, backoff esponenziale tappato a 10s
- Dedupe per posta `id`
- Mai sondare più velocemente di una volta al secondo
- Rispetto `429` — sonno e riprovazione

## `cf-temp-mail-agent-mail` Skill {#cf-temp-mail-agent-mail-skill}

Il repo trasporta un'abilità agente a `skills/cf-temp-mail-agent-mail/` che avvolge il flusso sopra. Funziona con Claude Code / Cursor / Codex / OpenClaw e altri agenti.

Scegli qualsiasi metodo di installazione:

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

Vedi [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md) per i dettagli.

## Errori comuni {#common-errors}

- `401 InvalidAddressCredentialMsg` — JWT sbagliato / scaduto / inviato tramite l'intestazione sbagliata. Chiedi all'utente un nuovo JWT.
- `401 CustomAuthPasswordMsg` — il sito richiede `x-custom-auth`; allegare `SITE_PASSWORD` .
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit` deve essere 1..100, `offset ≥ 0` .
- `429` — tasso limitato; indietro e riprovare.
