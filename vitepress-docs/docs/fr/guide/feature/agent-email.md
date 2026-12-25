# Utilisation de la boîte aux lettres Agent AI {#ai-agent-mailbox-usage}

Pour les agents d'IA comme OpenClaw / Codex / Cursor: consommez une boîte aux lettres temporaire directement en utilisant un `Address JWT + API base URL` fourni par l'utilisateur — listez la boîte de réception, récupérer un seul courriel, extraire des codes de vérification / liens magiques.

## Préalables {#prerequisites}

L'utilisateur doit d'abord ouvrir la façade (p. ex. `https://mail.example.com`) dans un navigateur et **créer ou se connecter à une adresse mail**. Cette étape peut nécessiter Turnstile CAPTCHA que les agents ne peuvent pas compléter automatiquement.

Après la création ou la connexion, le **Adresse JWT** est affiché dans l'interface utilisateur frontend et peut être copié directement. L'utilisateur fournit à l'agent:

1. **Adresse JWT** — copie de l'interface utilisateur frontal
2. **API URL de base** — Utiliser les Worker URL pour les déploiements séparés, ou l'origine de la façade lorsqu'elle proxie API les demandes.
3. *(facultatif)* **Mot de passe du site** — seulement si le déploiement est activé `x-custom-auth`

### Résistance crédible {#credential-persistence}

Pour éviter de saisir des identifiants à chaque fois, l'agent les enregistre dans `~/.cf-temp-mail/credentials.json` :

```json
{
  "base": "https://mail.example.com",
  "jwt": "<ADDRESS_JWT>",
  "site_password": ""
}
```

Au premier lancement, l’agent lit les identifiants enregistrés ou les demande à l’utilisateur. Appelez `GET /api/settings` pour vérifier le JWT de l’adresse avant les autres requêtes.

Lorsque `GET /api/settings` retourne un `new_address_token` non null , remplacez l'adresse enregistrée JWT .

## Pourquoi `parsed_mail` API {#why-parsed-mail-api}

Par conception, `/api/mails` et `/api/mail/:id` retour brut RFC822 (`raw` , donc l'agent doit expédier une MIME parser pour obtenir `subject` / `text` / `html`.

Pour laisser les agents consommer la boîte aux lettres directement, le projet ajoute **serveur-parsé** en lecture seule les paramètres qui réutilisent les mêmes `postal-mime` logique utilisée par la façade:

| Tâche                    | Méthode | Voie                                 | Retourne                                   |
| ----------------------- | ------ | ------------------------------------ | ----------------------------------------- |
| Adresse info            | GET    | `/api/settings`                      | `{ address }`               |
| Crédits d’envoi | GET    | `/api/send_balance`                      | `{ address, send_balance }`               |
| Liste des courriels analysés       | GET    | `/api/parsed_mails?limit=&offset=`   | `{ results: [parsedMail], count }`        |
| Obtenir un courrier analysé     | GET    | `/api/parsed_mail/:id`               | `parsedMail`                              |

`limit` doit être compris entre 1 et 100, sinon l’API renvoie `400`. `offset` commence à zéro. `count` donne le total uniquement pour `offset=0` ; il vaut `0` sur les pages suivantes.

Forme `parsedMail`:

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

**Le contenu binaire de la pièce jointe n'est pas inclus** en `parsed_*` réponses — seulement métadonnées. Si vous avez besoin des octets, revenez à `/api/mail/:id` et analysez la source brute vous-même.

## En-têtes requis {#required-headers}

- `Authorization: Bearer <JWT>` — requis pour chaque requête `/api/*`
- `x-custom-auth: <SITE_PASSWORD>` — seulement lorsque le site permet le mot de passe privé
- `x-lang` — Langue facultative des messages d’erreur. Codes pris en charge : `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`

::: warning Ne confondez pas Adresse JWT avec Utilisateur JWT
Adresse JWT entre dans `Authorization: Bearer`, Utilisateur JWT entre dans `x-user-token`. Les mélanger revient `401 InvalidAddressCredentialMsg`.
:::

## Exemples {#examples}

### 1. Essai de fumée du JWT {#_1-smoke-test-the-jwt}

Passez un mot de passe optionnel sur le site aux exemples via la variable d'environnement `SITE_PASSWORD`.

```bash
curl -s "$BASE/api/settings" -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
# → { "address": "abc123@example.com" }
```

Un `401` avec une erreur JSON de mot de passe du site indique qu’il faut vérifier `x-custom-auth`. Sinon, vérifiez le JWT de l’adresse et `BASE`, puis demandez un nouveau JWT si l’ancien a expiré.

### 2. Énumérer la boîte de réception (parés) {#_2-list-the-inbox-parsed}

```bash
curl -s "$BASE/api/parsed_mails?limit=20&offset=0" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}"
```

### 3. Envoi du courrier {#_3-send-mail}

Nécessite `send_balance > 0` (vérifier via `/api/send_balance`Le déploiement doit avoir une méthode d'envoi configurée (Resend / SMTP / Cloudflare Email Routing (reliure).

| Tâche                    | Méthode | Voie                            | Corps / Retours                              |
| ----------------------- | ------ | ------------------------------- | ------------------------------------------- |
| Demande d'accès     | POST   | `/api/request_send_mail_access` | `{}` → `{ status: "ok" }`                  |
| Envoi du courrier               | POST   | `/api/send_mail`                | `sendMailBody` → `{ status: "ok" }`        |
| Liste envoyée (boîte d'envoi)     | GET    | `/api/sendbox?limit=&offset=`   | `{ results: [...], count }`                |
| Supprimer l'élément envoyé        | DELETE | `/api/sendbox/:id`              | `{ success: true }`                        |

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

`from_name` et `to_name` sont optionnels (la chaîne vide est bonne). `is_html: false` envoie du texte simple.

```bash
curl -s -X POST "$BASE/api/send_mail" \
  -H "Authorization: Bearer $JWT" -H "x-custom-auth: ${SITE_PASSWORD:-}" \
  -H "Content-Type: application/json" \
  -d '{"from_name":"","to_mail":"someone@example.com","to_name":"","subject":"Test","content":"Hello","is_html":false}'
```

## Retour : analyse locale de la source brute {#fallback-local-parse-of-raw-source}

Si `/api/parsed_mails` / `/api/parsed_mail/:id` retours `404` (déploiement plus ancien) ou une erreur d'analyse, retombez à `/api/mails` / `/api/mail/:id` (RFC822 `raw`) et **analysez localement avec la même stratégie que la façade**: `mail-parser-wasm` d'abord `postal-mime` en tant que retour (référence de mise en œuvre: `frontend/src/utils/email-parser.ts`).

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

Pour les octets de pièce jointe, lisez le résultat `PostalMime.parse(raw)` original. L'aide `parseRaw` ci-dessus ne retourne que les métadonnées.

## Discipline électorale {#polling-discipline}

- Début à 3s, retour exponentiel à 10s
- Dedupe par mail `id`
- Ne jamais effectuer de sondage plus rapide qu'une fois par seconde
- Respecter `429` — sommeil et réessayer

## Compétence `cf-temp-mail-agent-mail` {#cf-temp-mail-agent-mail-skill}

La repo envoie une compétence d'agent à `skills/cf-temp-mail-agent-mail/` qui enveloppe le flux ci-dessus. Fonctionne avec Claude Code / Curseur / Codex / OpenClaw et d'autres agents.

Choisissez n'importe quelle méthode d'installation:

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

Voir [SKILL.md](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md) pour plus de détails.

## Erreurs courantes {#common-errors}

- `401 InvalidAddressCredentialMsg` — JWT faux / expiré / envoyé via le mauvais en-tête. Demandez à l'utilisateur un nouveau JWT .
- `401 CustomAuthPasswordMsg` — le site nécessite `x-custom-auth` ; attachez `SITE_PASSWORD` .
- `400 InvalidLimitMsg` / `InvalidOffsetMsg` — `limit` doit être 1..100, `offset ≥ 0` .
- `429` — taux limité; recul et réessayer.
