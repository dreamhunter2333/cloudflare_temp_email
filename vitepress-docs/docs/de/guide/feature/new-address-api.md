# API zum Anlegen von E-Mail-Adressen {#create-new-email-address-api}

::: warning Hinweis: JWT vs. User JWT
Diese Seite beschreibt **Address JWT**, das sich von **User JWT** unterscheidet:

- **Adresse JWT**: Zurückgegeben, wenn eine Postfachadresse über `/api/new_address` oder `/admin/new_address` erstellt wird.
  - Verwenden Sie den Header `Authorization: Bearer <jwt>`
  - Zugriff auf Endpunkte `/api/*` (Anzeige von E-Mails, Löschung von E-Mails usw.)

- **Benutzer-JWT**: Eingetragen über `/user_api/login` oder `/user_api/register`
  - Verwenden Sie den Header `x-user-token: <jwt>`
  - Zugriff auf die Endpunkte `/user_api/*` (Verwaltung des Benutzerkontos)

**Verwechseln Sie diese beiden JWT-Typen nicht!**
:::

## Erstellen einer E-Mail-Adresse über die Admin-API {#create-email-address-via-admin-api}

Dies ist ein `python`-Beispiel, das die `requests`-Bibliothek verwendet, um E-Mails zu senden.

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

### Zufällige Namen und benutzerdefinierte Präfixe

- Sende statt `name` den Wert `randomNameLength` als Ganzzahl zwischen 1 und 30. Der erzeugte Teil besteht aus genau so vielen Kleinbuchstaben. Bei einer bereits vorhandenen Adresse versucht es der Worker erneut.
- Setze `enablePrefix` auf `true` und sende `customPrefix`, um das Website-Präfix für diese Anfrage zu überschreiben. Erlaubt sind 1 bis 34 ASCII-Buchstaben, Ziffern, Binde- oder Unterstriche. Äußerer Leerraum wird entfernt und das Präfix wird in Kleinschreibung direkt vor den Namen gesetzt.

### Optionaler Ablaufdatum (`expiresAt`) {#optional-expiration-time-expiresat}

Diese Funktion wird durch `ENABLE_ADDRESS_EXPIRY` gesteuert (Standardwert: `false`):
- **Migriere vor der Aktivierung**: Bestehende Deployment-Szenarien müssen die `v0.0.11`-Datenbank-Migration durchführen (`Admin -> Quick Setup -> Database -> Migrate Database`, `POST /admin/db_migration` oder `db/2026-11-18-address-expires-at.sql`) **vor** der Einstellung von `ENABLE_ADDRESS_EXPIRY = true`. Bei einer vorhandenen Datenbank ohne Versionseintrag prüfen Sie zuerst das tatsächliche Schema. Wenden Sie fehlende ältere SQL-Patches an, bevor Sie `POST /admin/db_migration` ausführen. Führen Sie vor dem Aktivieren des Ablaufdatums die vollständige Migration für das Worker-Release aus. `db/2026-11-18-address-expires-at.sql` ist nur der Ablauf-Patch für `v0.0.10` und speichert keine Schemaversion.
- **Bei deaktivierter Funktion**: Ist `ENABLE_ADDRESS_EXPIRY` auf `false` gesetzt (Standard), sind die Felder für den Ablauf ausgeblendet. Prüfung und Bereinigung pausieren, gespeicherte `expires_at`-Werte bleiben erhalten. Nur ein Wert für `expiresAt`, der nicht `null` ist, führt zu `403`.

Wenn `ENABLE_ADDRESS_EXPIRY = true` ist, akzeptieren sowohl `/api/new_address` als auch `/admin/new_address` das optionale `expiresAt`- Feld:
- Lassen Sie `null` (Standardwert) weg, damit die Adresse nie abläuft.
- `expiresAt`: Gib einen zukünftigen Zeitpunkt in Unix-Millisekunden oder als ISO-8601-Zeitstempel im erweiterten Format mit Zeitzone an (z. B. `"2030-12-31T23:59:59Z"`). Das Datenbankformat `YYYY-MM-DD HH:mm:ss` wird als UTC akzeptiert. Der Zeitpunkt muss vor `2100-01-01T00:00:00Z` liegen. Die Weboberfläche rechnet die gewählte Dauer beim Absenden in dieses Feld um.
- Sobald die Gültigkeit abgelaufen ist, werden die Authentifizierung/Anmeldung des gemeinsamen Postfachs und die Aktionen des einzelnen Benutzers sofort die Zugriffsmöglichkeit verweigern. Die eingehenden E-Mails folgen weiterhin dem Protokoll `blockReceiveUnknowAddressEmail`, bis die Adresse entfernt
- Die tatsächliche Löschung abgelaufener Adressen und deren E-Mails erfolgt in begrenzten Batches während des geplanten Cron-Befehls (`expiredAddress`), wenn `[triggers]` `crons` in `wrangler.toml` aktiviert sind (standardmäßig kommentiert in `wrangler.toml.template`). Der genaue Zeitpunkt der Löschung hängt daher von Ihrer Cron-Planung und dem Fortschritt des Backlogs ab.

### Erstellen eines Subdomain-Postfach-Adresses {#create-a-subdomain-mailbox-address}

Wenn Ihr Basendomain bereits in `DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES` konfiguriert ist, und
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` ist aktiviert (es kann auch im Admin-Panel eingeschaltet werden),
Die Create-Address-APIs können Subdomains direkt akzeptieren:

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

- Wenn `example.com` ein zulässiger Basendomain ist, können `team.example.com` und `dev.team.example.com` erfolgreich passen.
- Lookalike-Domains wie `badexample.com` werden **nicht** als `example.com` behandelt.
- Das unterscheidet sich von `RANDOM_SUBDOMAIN_DOMAINS`: Hier gibt der Aufrufer **ausdrücklich** den Subdomain an, anstatt das System einen zufälligen zu generieren.
- Im Admin-Panel kann dies auf **Follow Environment Variable / Force Enable / Force Disable** eingestellt werden. Die Wahl von **Follow Environment Variable** löscht die Admin-Überrüstung und kehrt zum Fallback-Verhalten des Umgebungsvariablen zurück.

Wenn `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` ausdrücklich auf `false` steht, kann die Admin-Einstellung die Funktion nicht aktivieren.

## Batch Erstellen zufälliger Benutzernamen und E-Mail-Adressen – API Beispiel {#batch-create-random-username-email-addresses-api-example}

### Batch erstellen von E-Mail-Adressen über die Admin-API {#batch-create-email-addresses-via-admin-api}

Dies ist ein `python`-Beispiel, das die `requests`-Bibliothek verwendet, um E-Mails zu senden.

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
