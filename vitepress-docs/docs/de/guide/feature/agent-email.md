# Postfachzugriff für KI-Agenten {#ai-agent-mailbox-usage}

Für KI-Agenten wie OpenClaw / Codex / Cursor: Verwenden Sie eine Temp-Postfach direkt mit einem vom Benutzer bereitgestellten `Address JWT + API base URL` - listen Sie den Posteingang auf, holen Sie eine einzelne Mail ab, extrahieren Sie Verifizierungscodes / magische Links.

## Voraussetzungen {#prerequisites}

Der Benutzer muss zunächst die Frontend-Seite (z. B. `https://mail.example.com`) in einem Browser öffnen und eine Postfachadresse **erstellen oder einloggen**. Dieser Schritt kann eine Durchführung eines Turnstile-CAPTCHA erfordern, das die Agenten nicht automatisch erledigen können.

Nach der Erstellung oder Anmeldung wird der **Adress-JWT** in der Frontend-Umgebung angezeigt und direkt kopiert werden kann. Der Benutzer gibt dem Agent folgendes an:

1. **Adresse JWT** — Kopieren aus der Frontend-UI
2. **API-Base-URL** — Verwenden Sie bei getrennter Bereitstellung die Worker-URL. Wenn das Frontend API-Anfragen weiterleitet, verwenden Sie dessen Origin.
3. *(optional)* **Site-Passwort** — nur, wenn die Bereitstellung `x-custom-auth` aktiviert hat

### Kreditkartenpermanenz {#credential-persistence}

Um das Eingeben der Zugangsdaten jedes Mal zu vermeiden, speichert der Agent sie in `~/.cf-temp-mail/credentials.json`:

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

Beim ersten Einsatz liest der Agent den Datei, falls sie existiert, andernfalls fragt er den Benutzer und speichert sie für die nächste Zeit. Bevor jede Anfrage erfolgt, wird das JWT über `GET /api/settings` validiert – wenn es `401` zurückgibt, informiert der Agent den Benutzer, dass das JWT abgelaufen ist, bittet um ein neues JWT und aktualisiert das Dokument.

Falls `GET /api/settings` ein `new_address_token` ungleich null zurückgibt, ersetzen Sie das gespeicherte Adress-JWT.

## Warum die `parsed_mail` API {#why-parsed-mail-api}

Designbedingt geben `/api/mails` und `/api/mail/:id` rohe RFC822 (`raw`-Feld) zurück, so dass der Agent einen MIME-Parser versenden muss, um `subject` / `text` / `html` zu erhalten.

Um den Agenten die Postfach direkt nutzen zu lassen, fügt das Projekt **server-parsed** Read-Only-Endpunkte hinzu, die die gleiche `postal-mime`-Logik wie das Frontend verwenden:

| Aufgabe                    | Methode | Pfad                                 | Rückgabewert                                   |
| ----------------------- | ------ | ------------------------------------ | ----------------------------------------- |
| Adressinformationen            | GET    | `/api/settings`                      | `{ address }`               |
| Sendeguthaben | GET    | `/api/send_balance`                      | `{ address, send_balance }`               |
| Liste der verarbeiteten E-Mails       | GET    | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| Eine verarbeitete E-Mail erhalten     | GET    | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit` wird auf `1..100` begrenzt, `offset` ist 0-basiert.

`parsedMail` Format:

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

**Das binäre Anhanginhalt wird nicht in den `parsed_*`-Antworten enthalten – nur Metadaten.** Wenn Sie die Bytes benötigen, gehen Sie zu `/api/mail/:id` und analysieren Sie die Rohquelle selbst.

## Erforderliche Header {#required-headers}

- `Authorization: Bearer <JWT>` – erforderlich bei jeder `/api/*`-Anfrage
- `x-custom-auth: <SITE_PASSWORD>` — nur wenn der Site den privaten Passwort-Login aktiviert
- `x-lang` — Optional, Sprache für Fehlermeldungen. Unterstützte Sprachcodes: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning Vergessen Sie nicht, dass Address JWT und User JWT unterschiedlich sind.
Die Adresse im JWT geht in `Authorization: Bearer`, das Benutzer-JWT geht in `x-user-token`. Die Vermischung von beiden liefert `401 InvalidAddressCredentialMsg`.
:::

## Beispiele {#examples}

### 1. Smoke-testen des JWT {#_1-smoke-test-the-jwt}

Geben Sie ein gegebenenfalls konfiguriertes Website-Passwort über die Umgebungsvariable `SITE_PASSWORD` an die Beispiele weiter.

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com" }
```

Wenn dies `401` zurückgibt, ist das JWT falsch / abgelaufen / nicht mit `BASE` übereinstimmend – fragen Sie den Benutzer nach einem neuen JWT.

### 2. Liste des Posteingangs (verarbeitet) {#_2-list-the-inbox-parsed}

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3. E-Mail senden {#_3-send-mail}

Erfordert `send_balance > 0` (Überprüfung über `/api/send_balance`). Die Bereitstellung muss eine Sendemethode konfiguriert haben (Resend/SMTP/Cloudflare Email Routing-Bindung).

| Aufgabe                    | Methode | Pfad                            | Körper / Rückgaben                              |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------- |
| Anfrage für Zugang zur Sendung     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                  |
| E-Mail senden               | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`        |
| Liste gesendet (sendbox)     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                |
| Gesendetes Item löschen        | DELETE | `/api/sendbox/:id`              | `{ success: true }`                        |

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

`from_name` und `to_name` sind optional (eine leere Zeichenfolge ist in Ordnung). `is_html: false` sendet reines Textverarbeitung.

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## fallback: lokale Parsierung der Rohquelle {#fallback-local-parse-of-raw-source}

Wenn `/api/parsed_mails` / `/api/parsed_mail/:id` `404` zurückgibt (alte Deployment) oder ein Parsierungsfehler auftritt, weicht man auf `/api/mails` / `/api/mail/:id` (RFC822 `raw`) aus und **parst man lokally mit derselben Strategie wie im Frontend**: zuerst `mail-parser-wasm`, anschließend `postal-mime` als Alternative (Referenz für die Implementierung: `frontend/src/utils/email-parser.ts`).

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

Lesen Sie die Bytes eines Anhangs aus dem ursprünglichen Ergebnis von `PostalMime.parse(raw)`. `parseRaw` liefert hier nur Metadaten.

## Umfragedisziplin {#polling-discipline}

- Starten bei 3 Sekunden, exponentieller Backoff begrenzt auf 10 Sekunden
- Dedupe per Post `id`
- Polling nie schneller als einmal pro Sekunde
- Respektieren Sie `429` – schlafen und versuchen erneut.

## `cf-temp-mail-agent-mail` Fähigkeit {#cf-temp-mail-agent-mail-skill}

Das Repo enthält eine Agent-Fähigkeit unter `skills/cf-temp-mail-agent-mail/` die den oben beschriebenen Prozess umhüllt. Funktioniert mit Claude Code / Cursor / Codex / OpenClaw und anderen Agenten.

Wählen Sie beliebige Installationsmethode aus:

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

Siehe [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md) für weitere Details.

## Gemeinsame Fehler {#common-errors}

- `401 InvalidAddressCredentialMsg` – falsches / abgelaufenes JWT / gesendet über den falschen Header. Bitte erfragen Sie beim Benutzer ein neues JWT.
- `401 CustomAuthPasswordMsg` – der Site erfordert `x-custom-auth`; fügen `SITE_PASSWORD` hinzu.
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit` muss 1..100 sein, `offset ≥ 0`.
- `429` – Rate-Limit; warte und versuche es erneut.
