# Crea nuovo indirizzo email API {#create-new-email-address-api}

::: warning Nota: Indirizzo JWT vs utente JWT
Questa pagina descrive **Indirizzo JWT**, che è diverso da **Utente JWT**:

- **Indirizzo JWT**: Ritornato quando si crea una casella di posta via `/api/new_address` o `/admin/new_address`
  - Utilizzare l'intestazione `Authorization: Bearer <jwt>`
  - Accedi a endpoint `/api/*` (visualizza mail, cancella mail, ecc.)

- **Utente JWT**: Obbligazione `/user_api/login` o `/user_api/register`
  - Utilizzare l'intestazione `x-user-token: <jwt>`
  - Accesso agli endpoint `/user_api/*` (gestione account utente)

**Non confondere questi due JWT tipi!**
:::

## Crea indirizzo e-mail tramite Admin API {#create-email-address-via-admin-api}

Questo è un esempio `python` che utilizza la libreria `requests` per inviare e-mail.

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

### Nomi casuali e prefissi personalizzati

- Invia `randomNameLength` come intero da 1 a 30 al posto di `name`. La parte generata contiene esattamente quel numero di lettere minuscole. Il Worker riprova se l’indirizzo esiste già.
- Imposta `enablePrefix` su `true` e invia `customPrefix` per sostituire il prefisso del sito per questa richiesta. Sono ammessi da 1 a 34 lettere ASCII, cifre, trattini o trattini bassi. Il prefisso viene ripulito dagli spazi esterni, convertito in minuscolo e concatenato al nome.

### Tempo di scadenza facoltativo ( `expiresAt`) {#optional-expiration-time-expiresat}

Questa funzione è controllata da `ENABLE_ADDRESS_EXPIRY` (default `false` ):
- **Migrare prima di abilitare**: Le distribuzioni esistenti devono eseguire il `v0.0.11` database migrazione (`Admin -> Quick Setup -> Database -> Migrate Database`, `POST /admin/db_migration`, o `db/2026-11-18-address-expires-at.sql`) **prima di** impostazione `ENABLE_ADDRESS_EXPIRY = true`. Per un database esistente senza record di versione, controllare il suo schema effettivo e applicare il vecchio mancante SQL patch prima di eseguire `POST /admin/db_migration`. Applicare la migrazione completa per il tuo Worker rilascio prima di consentire la scadenza. SQL file `db/2026-11-18-address-expires-at.sql` è solo la patch di scadenza per `v0.0.10` e non registra una nuova versione schema.
- **Funzione disattivata**: con `ENABLE_ADDRESS_EXPIRY` impostato a `false` (predefinito), i controlli della scadenza sono nascosti e verifiche e pulizia sono sospese, senza cancellare i valori `expires_at` salvati. In questo caso, questo controllo restituisce `403` se viene passato un valore diverso da `null` per `expiresAt`.

Quando `ENABLE_ADDRESS_EXPIRY = true` , sia `/api/new_address` che `/admin/new_address` accettano il campo `expiresAt` opzionale:
- Omit o passare `null` (default) quindi l'indirizzo non scade mai.
- `expiresAt`: indica un istante futuro in millisecondi dall’epoca Unix o come data e ora ISO 8601 in formato esteso con fuso orario esplicito (ad esempio `"2030-12-31T23:59:59Z"`). È accettato anche il formato del database `YYYY-MM-DD HH:mm:ss`, interpretato come UTC. La scadenza deve precedere `2100-01-01T00:00:00Z`. L’interfaccia converte la durata selezionata in questo campo all’invio.
- Alla scadenza, l’accesso e le operazioni autenticate per l’indirizzo vengono rifiutati. La scadenza in sé non blocca la ricezione; `blockReceiveUnknowAddressEmail` considera l’indirizzo sconosciuto solo dopo che la pulizia lo ha rimosso.
- La cancellazione effettiva degli indirizzi scaduti e le loro mail avviene in lotti rilegati durante il cron programmato (`expiredAddress`Quando `[triggers]` `crons` è abilitato in `wrangler.toml` (commentato per impostazione predefinita in `wrangler.toml.template`), così esatta tempi di rimozione dipende dal vostro programma di cron e il progresso di backlog.

### Crea un indirizzo di posta Subdomain {#create-a-subdomain-mailbox-address}

Se il dominio di base è già configurato in `DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES` , e
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` è abilitato (può anche essere attivato nel pannello di amministrazione),
le API create-address possono accettare i sottodomini direttamente:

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
        # "x-custom-auth": "<your-site-password>",  # Only for password-protected sites.
        "Content-Type": "application/json"
    }
)
```

- Se `example.com` è un dominio di base consentito, `team.example.com` e `dev.team.example.com` possono corrispondere con successo
- Domini simili a quelli `badexample.com` volontà **non lo so** essere trattato come `example.com`
- Questo è diverso da `RANDOM_SUBDOMAIN_DOMAINS`: qui il chiamante **specifica esplicitamente** il sottodominio, invece del sistema generando uno casuale
- Nel pannello di amministrazione, questo può essere impostato su **Variabile/Forza Abilita/Forza Disabilita/Forza**. Scegliendo **Seguire l'ambiente Variabile** cancella il override dell'amministratore e ritorna al comportamento fallback inv.

Una `false` esplicita in `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` disabilita questa funzione anche quando l'impostazione Admin è abilitata.

## Batch Crea indirizzi email casuali con nome utente API Esempio {#batch-create-random-username-email-addresses-api-example}

### Crea indirizzi e-mail tramite Admin API {#batch-create-email-addresses-via-admin-api}

Questo è un esempio `python` che utilizza la libreria `requests` per inviare e-mail.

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
