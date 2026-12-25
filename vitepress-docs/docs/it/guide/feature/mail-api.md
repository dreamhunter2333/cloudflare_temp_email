# Mail API {#mail-api}

## Convalida e rinnovo della password JWT {#mailbox-password-jwt-validation-and-renewal}

Le API di Mailbox accettano le credenziali di mailbox legacy e le sessioni di password contenenti `type: "address_password_login"`, `address`, `address_id`, `iat`e `exp`. Il backend verifica firme e mailbox identità, e richiede sessioni di password per essere inesplorato, rilasciato non più tardi del tempo corrente, e valida per non più di 30 giorni.

- Le API Mailbox mantengono `Authorization: Bearer <jwt>` senza una migrazione di database.
- `GET /api/settings` restituisce `address`, `new_address_token`e il booleano `enableMailProcessing`, che indica se la casella di posta può utilizzare il servizio AI del sito. JWT con meno di sette giorni rimanenti riceve un nuovo token di 30 giorni; altrimenti `new_address_token` è `null`. Le credenziali legacy non rinnovano, e le sessioni scadute devono accedere di nuovo.
- `GET /api/send_balance` restituisce `address`, `send_balance`. Campi facoltativi (`send_access_status`, `can_claim_send_balance`).
- I clienti devono sostituire il loro token corrente solo quando `new_address_token` non è nullo; quando è `null` , continuare a utilizzare il token corrente.

Il cliente web aggiorna solo l'attivo JWT La cache locale mantiene le stringhe di token e il suo comportamento esistente di append e di binding, senza sostituire o deduplicare i token storici. JWT decodifica è solo per casella di posta, login-method, e display token-expiry; l'autorizzazione rimane sul backend.

Con entrambi `ENABLE_ADDRESS_PASSWORD=true` e `ADDRESS_PASSWORD_LOGIN_ONLY=true`, login password, creazione di casella di posta, e utente autorizzato, amministratore e Telegram problema di accesso JWTs di password di 30 giorni per la casella di posta API accesso e rinnovo attraverso le impostazioni inferiori a sette giorni. Con `ENABLE_ADDRESS_PASSWORD=false`, password login restituisce 403. Con password casella di posta abilitata e `ADDRESS_PASSWORD_LOGIN_ONLY=false`Creazione e altri punti di entrata autorizzati rilasciano credenziali legacy ogni volta che la modalità di sola password è inefficace. Precedentemente rilasciate sessioni valide rimangono utilizzabili e rinnovabili. API l'accesso rimane compatibile. API i clienti devono sostituire il loro token corrente solo quando `new_address_token` Modifica della password della casella di posta non revoca i JWT emessi. Una sessione rinnovata prima di ogni scadenza non ha una data di fine fissa.

L'interfaccia utente mantiene l'accesso in sessione e mostra il tempo di scadenza del token. I link di login automatico e i codici QR che utilizzano quel token scadono allo stesso tempo. La modalità di accesso solo per password nasconde contenuti credenziali legacy, dettagli di connessione e opzioni di switch-box legacy. La tabella di gestione conserva le voci della cache legacy per la rimozione manuale e nasconde la loro azione di commutazione. Il selettore mostra ancora la casella di posta corrente nota.

Telegram mantiene i suoi token di legame interno permanenti separati. L'espiry viene ignorato solo per i binding storici memorizzati letti dopo l'autenticazione Telegram, con la firma e l'identità della casella di posta ancora controllata.

## Visualizzare le email tramite Mail API {#viewing-emails-via-mail-api}

Questo è un esempio `python` che utilizza la libreria `requests` per visualizzare le e-mail.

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

**Nota**: `/api/mails` restituisce dati RFC822 grezzi per design (ad esempio `source`/`raw`), e non garantisce campi parziali come `subject`, `text`, o `html`. Parsare la fonte grezza sul lato client (ad esempio con `mail-parser-wasm` o `postal-mime`) se avete bisogno di contenuti di messaggi leggibili.

Per le richieste periodiche usa `GET /api/mails?limit=20&offset=0&pagination=simple`. Il campo `results` contiene al massimo `limit` messaggi senza calcolare il totale, mentre `hasMore` indica se è disponibile un’altra pagina. Ometti `pagination` per ricevere il consueto campo `count`.

Gli elenchi mostrano per impostazione predefinita la posta in arrivo. Usa `GET /api/mails?limit=20&offset=0&folder=junk` per consultare la cartella Spam. Anche `/api/parsed_mails`, `/user_api/mails`, `/admin/mails` e `/admin/mails_unknow` supportano `folder=junk`. I permessi di accesso ed eliminazione restano invariati. Dopo la migrazione, `is_junk` vale `1` per lo spam e `0` per la posta in arrivo.

[Paginazione della casella di posta sul web](./mailbox#appearance-and-reading-layout)

## Summarizzare o tradurre un'email {#summarize-or-translate-an-email}

Invia la casella di posta JWT con una richiesta qui sotto. `enableMailProcessing` in `GET /api/settings` per la disponibilità e `enableMailProcessingReadFromServer` per la modalità sorgente. Invio predefinito JSON `{ "subject": "...", "text": "..." }`; Worker controlla la proprietà della posta senza leggere o analizzare l'originale.

- `POST /api/mails/:mail_id/summarize` restituisce `{ "text": "..." }` .
- `POST /api/mails/:mail_id/translate` restituisce `{ "subject": "...", "text": "..." }`. Il parametro facoltativo `targetLanguage` accetta `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. Se omesso, si usa `x-lang`.

Per HTML traduzione in modalità client, inviare `html` invece di `text`. Quando la lettura del server è abilitata, inviare `{}` per i riassunti o `{ "format": "html" }` per la traduzione (uso `"text"` per tradurre solo la parte del testo normale). Worker legge l'email memorizzata e ignora il soggetto e il corpo forniti dal cliente. `html` o `text` campo: un HTML la richiesta torna a `text` se l'email memorizzata non ha HTML parte. Il browser applica i suoi soliti filtri di sicurezza e-mail senza confrontare il layout o i collegamenti con l'originale. **Mostra originale** per tornare indietro.

I risultati non sono memorizzati in cache o perseverati. [installazione del servizio AI](./ai-extract#mail-processing).

Riepiloghi e traduzioni condividono un limite di 8192 token in uscita. Sia le richieste del browser sia quelle del Worker ai modelli esterni hanno un timeout di 120 secondi. Il limite di input rimane invariato.

## Admin Mail API {#admin-mail-api}

Supporta il filtro `address`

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

**Nota**: `/admin/mails` segue lo stesso disegno come `/api/mails`: ritorna grezzo MIME Se avete bisogno di un soggetto/corpo leggibile, analizzate il contenuto grezzo sul lato client.

**Nota**: Il filtraggio delle parole chiave è stato rimosso dal backend API. Se è necessario filtrare le e-mail per contenuto, si prega di utilizzare l'ingresso filtro frontend nell'interfaccia utente, che filtra la pagina attualmente visualizzata.

## Stato di lettura del posta API {#mail-read-status-api}

Abilitare `ENABLE_MAIL_READ_STATUS` e aggiornare il database prima. La posta storica ha `is_unread = NULL` ed è trattata come letto; la nuova posta ha `is_unread = 1`. L'apertura di posta non letta dalla lista di posta del web lo segna come letto, e la sua vista dettagliata può cambiare lo stato manualmente.

- `PATCH /api/mails/:id/read`: impostare una mail appartenente all'indirizzo corrente; utilizzare `{ "isUnread": true }` per non leggere o `{ "isUnread": false }` per leggere

## Admin Get Mail API {#admin-get-mail-api}

Ottenere una singola mail per mail ID senza mailbox JWT . Autentica con `x-admin-auth` .
La risposta corrisponde a una voce restituita da `/admin/mails`: il contenuto gzip-compressed raw è decompresso in `raw` , e `raw_blob` è escluso.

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

## Eliminare la posta API {#admin-delete-mail-api}

Eliminare una singola mail per ID mail.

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

## Eliminare l'indirizzo API {#admin-delete-address-api}

Eliminare un indirizzo e-mail tramite l'ID dell'indirizzo (elimini anche le mail associate, le autorizzazioni del mittente e le binding dell'utente).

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

## Admin Cancella la casella di posta API {#admin-clear-inbox-api}

Svuota la posta in arrivo dell’indirizzo indicato dall’ID. I messaggi in Spam vengono conservati.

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

## Admin Clear Sent Articoli API {#admin-clear-sent-items-api}

Cancellare tutte le mail inviate per un indirizzo tramite ID indirizzo.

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

## Posta utente API {#user-mail-api}

::: warning Nota: Utente JWT vs Indirizzo JWT
Questi endpoint utilizzano un **Utente JWT** (ottenuti tramite `/user_api/login` dopo la registrazione), con il `x-user-token` intestazione. Collegare un indirizzo richiede anche un indirizzo JWT nella stessa richiesta.

**Non confondere con l'indirizzo JWT**:
- Indirizzo JWT utilizza `Authorization: Bearer <jwt>` per accedere ai endpoint `/api/*`
- L'utente JWT utilizza `x-user-token: <jwt>` per accedere ai endpoint `/user_api/*`
:::

### Collegare un indirizzo e-mail a un account utente {#bind-an-email-address-to-a-user-account}

Binding associa una casella di posta esistente con l'account utente attualmente registrato in modo che possa essere gestito nel centro dell'utente. Telegram vincolanti, vedi [Telegram Bot](./telegram.md#per-user-mail-push).

`POST /user_api/bind_address` richiede entrambe le credenziali:

| Intestazione | Valore |
| --- | --- |
| `x-user-token` | L'utente JWT dell'account corrente, dal campo `jwt` restituito da `POST /user_api/login` |
| `Authorization` | `Bearer <Address-JWT>`, usando il `jwt` ritornato quando [creare una casella di posta](./new-address-api.md) o l'indirizzo JWT ottenuto dopo mailbox login |

Non è richiesto alcun corpo di richiesta. Identità dell'utente e della casella di posta provengono da questi due JWT; `user_id`, `address_id`, e gli indirizzi e-mail non possono essere forniti attraverso l'organismo di richiesta. `x-custom-auth` se il sito richiede una password di accesso.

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

Il successo ritorna `{"success": true}`; legare lo stesso indirizzo allo stesso utente ha ancora successo. Un indirizzo già legato a un altro utente o a un utente che ha raggiunto i risultati del limite di indirizzo in 400.

### Elenco degli indirizzi {#bound-address-list}

`GET /user_api/bind_address` utilizza la paginazione lato server e accetta questi parametri di query:

Le richieste senza parametri di paginazione restituiscono la prima pagina predefinita. Ritiro tutti gli indirizzi legati in una sola richiesta non è supportato.

| Parametro | Predefinito | Designazione |
| --- | --- | --- |
| `limit` | `20` | Dimensioni pagina, da 1 a 100 |
| `offset` | `0` | Appaltimento pagina |
| `query` | Vuoto | Filtro di parole chiave di indirizzo e-mail opzionale per gli indirizzi legati dell'utente corrente; al massimo 100 caratteri, senza `%` o `_` (le query invalide restituiscono 400) |

L'array `results` contiene solo la pagina corrente. Il totale filtrato viene richiesto solo quando `offset=0`; le pagine successive ritornano `count: 0` , quindi i client devono mantenere il totale dalla prima pagina.

```python
import requests

url = "https://<your-worker-address>/user_api/bind_address"
headers = {
    "x-user-token": "<your-user-JWT-token>",
    # "x-custom-auth": "<your-site-password>",  # Only for password-protected sites.
}
querystring = {
    "limit": "20",
    "offset": "0",
}
response = requests.get(url, headers=headers, params=querystring)
print(response.json())
```

### Ottenere un indirizzo JWT per un Bound Mailbox {#get-an-address-jwt-for-a-bound-mailbox}

`GET /user_api/bind_address_jwt/:address_id` utilizza l'Utente JWT e restituisce solo le credenziali per le caselle di posta legate all'utente corrente. `address_id` da `results[].id` nell'elenco degli indirizzi di cui sopra. `jwt` come `Authorization: Bearer <jwt>` per `/api/*` posta elettronica endpoints.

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

### Unbind un indirizzo email {#unbind-an-email-address}

`POST /user_api/unbind_address` utilizza l'Utente JWT con un corpo di `{"address_id": 1}` e restituisce `{"success": true}` sul successo. Rimuove solo l'associazione dell'utente corrente con la casella di posta, senza cancellare la casella di posta o i suoi messaggi o richiamare Indirizzo JWTs. Salvare le credenziali della casella di posta prima di non connettersi per mantenere l'accesso o legarlo più tardi.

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

### Elenco dei messaggi dell'utente {#user-mail-list}

Supporta il filtro `address`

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

**Nota**: `/user_api/mails` restituisce anche il contenuto RFC822 grezzo da stoccaggio; parse nel vostro cliente per estrarre `subject`, `text`e `html`.

**Nota**: Il filtraggio delle parole chiave è stato rimosso dal backend API. Se è necessario filtrare le e-mail per contenuto, si prega di utilizzare l'ingresso filtro frontend nell'interfaccia utente, che filtra la pagina attualmente visualizzata.

## Ottieni un Token con un indirizzo e una password della posta {#get-a-token-with-a-mailbox-address-and-password}

Con `ENABLE_ADDRESS_PASSWORD=true` , inviare `POST /api/address_login` alla Worker . Non è necessario un JWT esistente per questa richiesta.

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<lowercase hexadecimal SHA-256 hash of the mailbox password>"
}
```

Utilizzare l'indirizzo della casella di posta completa come `email`. Sfrutta la password UTF-8 una volta con SHA-256 e invia il risultato esadecimale di esadecimale a 64 caratteri `password`, non la password del testo normale o un hash dell'hash. Se globale Turnstile è abilitato, anche inviare `cf_token` nel JSON Se viene configurata una password del sito privato, includere la `x-custom-auth` Intestazione.

Una risposta di successo contiene `{ "jwt": "...", "address": "mailbox@example.com" }`. Inviare il reso `jwt` nel `Authorization: Bearer <jwt>` intestazione sulla casella di posta successiva API richieste, come ad esempio `GET /api/settings`. Proteggere l'hash della password e JWT come si farebbe una password.

Con `ADDRESS_PASSWORD_LOGIN_ONLY=true` , il token è valido per 30 giorni dall'emissione, non 30 giorni di inattività. Altrimenti, il login password restituisce una credenziali legacy senza una scadenza fissa di 30 giorni.
