# Mail-API {#mail-api}

## Postfach-Passwort, JWT-Validierung und Erneuerung {#mailbox-password-jwt-validation-and-renewal}

Die Postfach-APIs akzeptieren veraltete Postfach-Credentials und Passwort-Sessions, die `type: "address_password_login"`, `address`, `address_id`, `iat` und `exp` enthalten. Das Backend überprüft die Signatur und die Identität der Postfachadresse und verlangt, dass die Passwortsitzungen nicht abgelaufen sind, nicht später als zur aktuellen Zeit ausgestellt wurden und nicht länger als 30 Tage gültig sind.

- Die Postfach-APIs behalten `Authorization: Bearer <jwt>` ohne Datenbankmigration bei.
- `GET /api/settings` gibt `address`, `new_address_token` sowie den boolean-Wert `enableMailProcessing` zurück, der anzeigt, ob das Postfach den AI-Dienst des Sites nutzen kann. Eine gültige Passwort-Sitzung JWT mit weniger als sieben Tagen verbleibend erhält einen neuen 30-Tage-Token; ansonsten ist `new_address_token` `null`. Alte Zugangsdaten werden nicht erneuert, und abgelaufene Sitzungen müssen erneut eingeloggt werden.
- `GET /api/send_balance` liefert `address`, `send_balance`. Optionale Felder (`send_access_status`, `can_claim_send_balance`).
- Kunden müssen ihren aktuellen Token nur dann ersetzen, wenn `new_address_token` nicht null ist; wenn es `null` ist, sollten sie den aktuellen Token weiterhin verwenden.

Der Webclient aktualisiert nur den aktiven JWT aus einer erfolgreichen Einstellungsantwort. Der lokale Cache behält die Token-Strings sowie das bestehende Anhängen- und Bindungsverhalten bei, ohne historische Tokens zu ersetzen oder zu duplizieren. Um auf eine abgelaufene gespeicherte Sitzung umzustellen, muss man erneut einloggen. Die JWT-Dekodierung dient nur dazu, die Postfachadresse, den Anmeldeweg und die Token-Ablaufzeit anzuzeigen; die Autorisierung bleibt auf der Backend-Seite.

Mit `ENABLE_ADDRESS_PASSWORD=true` und `ADDRESS_PASSWORD_LOGIN_ONLY=true` stellen die Passwortanmeldung, die Postfacherstellung und der autorisierte Zugriff für Benutzer, Administratoren und Telegram Sitzungs-JWTs mit einer Gültigkeit von 30 Tagen aus. Sie erlauben den Zugriff auf die Postfach-API und lassen sich über `/api/settings` erneuern, sobald weniger als sieben Tage Gültigkeit verbleiben. Mit `ENABLE_ADDRESS_PASSWORD=false` gibt die Passwortanmeldung den Status 403 zurück. Sind Postfachpasswörter aktiviert und gilt `ADDRESS_PASSWORD_LOGIN_ONLY=false`, stellt die Passwortanmeldung bisherige Zugangsdaten aus. Die Postfacherstellung und andere autorisierte Zugänge stellen ebenfalls bisherige Zugangsdaten aus, wenn der Modus für ausschließliche Passwortanmeldung inaktiv ist. Bereits ausgestellte gültige Sitzungen bleiben nutzbar und können erneuert werden. Bisherige Zugangsdaten, ihre Anmeldelinks und der direkte API-Zugriff bleiben kompatibel. API-Clients ersetzen das aktuelle Token nur, wenn `new_address_token` nicht null ist. Eine Änderung des Postfachpassworts widerruft keine ausgestellten JWTs. Eine stets rechtzeitig erneuerte Sitzung hat kein festes Enddatum.

Die Benutzeroberfläche bewahrt den Sitzungs-Token-Zugriff und zeigt die Ablaufzeit des Tokens an. Die Auto-Login-Links und QR-Codes, die mit diesem Token verknüpft sind, gehen gleichzeitig ab. Der Passwort-basierte Modus verdeckt die Inhalte der alten Zugangsdaten, Verbindungsdetails und Optionen für den Wechsel der alten Postfachs. Die Verwaltungstabelle behält die alten Cachingeinträge für manuelle Entfernung bei und verdeckt deren Aktivierung. Der Selector zeigt weiterhin die bekannten aktuellen Postfächer an. Die Deaktivierung des Switches erlaubt die Nutzung des alten Caches.

Telegram behält seine eigenen, separaten dauerhaften internen Bindungstoken bei. Die Ablaufzeit wird nur für gespeicherte historische Bindungen ignoriert, die nach der Telegram-Authentifizierung gelesen werden – dabei werden weiterhin die Signatur und die Postfachidentität überprüft. Neue Bindungen erfordern eine normale Postfachauthentifizierung.

## E-Mails über die Mail API ansehen {#viewing-emails-via-mail-api}

Dies ist ein `python`-Beispiel, das die `requests`-Bibliothek verwendet, um E-Mails anzusehen.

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

**Hinweis**: `/api/mails` gibt von vornherein Roh-RFC822-Daten zurück (z. B. `source`/`raw`) und garantiert keine verarbeiteten Felder wie `subject`, `text` oder `html`. Verarbeiten Sie die Rohquelle auf der Client-Seite (z. B. mit `mail-parser-wasm` oder `postal-mime`), wenn Sie lesbigen Nachrichteninhalt benötigen.

Für regelmäßige Abfragen eignet sich `GET /api/mails?limit=20&offset=0&pagination=simple`. Die Antwort enthält `results` und den booleschen Wert `hasMore`, der angibt, ob eine weitere Seite vorhanden ist. In diesem Modus werden höchstens `limit` Nachrichten zurückgegeben, ohne die Gesamtzahl zu ermitteln. Ohne `pagination` enthält die Antwort wie bisher das Feld `count`.

Die Listen zeigen standardmäßig den Posteingang an. Mit `GET /api/mails?limit=20&offset=0&folder=junk` rufen Sie den Spam-Ordner ab. Auch `/api/parsed_mails`, `/user_api/mails`, `/admin/mails` und `/admin/mails_unknow` unterstützen `folder=junk`. Zugriffs- und Löschrechte bleiben unverändert. Nach der Migration hat `is_junk` für Spam den Wert `1` und für den Posteingang den Wert `0`.

[Seitennavigation im Web-Posteingang](./mailbox#appearance-and-reading-layout)

## Zusammenfassen oder übersetzen eines E-Mails {#summarize-or-translate-an-email}

Senden Sie das Postfach-JWT über die untenstehende Anfrage. Prüfen Sie `enableMailProcessing` in `GET /api/settings` auf Verfügbarkeit und `enableMailProcessingReadFromServer` für den Quellmodus. Standardmäßig wird das JSON `{ "subject": "...", "text": "..." }` gesendet; der Worker überprüft die Eigentümerschaft der E-Mail, ohne den ursprünglichen Inhalt zu lesen oder zu analysieren.

- `POST /api/mails/:mail_id/summarize` gibt `{ "text": "..." }` zurück.
- `POST /api/mails/:mail_id/translate` gibt `{ "subject": "...", "text": "..." }` zurück. Optional kann `targetLanguage` (`zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`) übergeben werden; ansonsten folgt `x-lang`.

Für die HTML-Übersetzung im Client-Modus senden Sie `html` anstelle von `text`. Wenn die Serverlese-Einstellung aktiviert ist, senden Sie `{}` für Zusammenfassungen oder `{ "format": "html" }` für die Übersetzung (verwenden Sie `"text"` um nur den reinen Textteil zu übersetzen). Der Worker liest die gespeicherte E-Mail und ignoriert den von dem Client angegebenen Betreff und den Inhalt. Lesen Sie den zurückgegebenen `html` oder `text`-Feld: Eine HTML-Anfrage weicht auf `text` um, wenn der gespeicherte E-Mailinhalt keinen HTML-Teil hat. Der Browser anwendet seine üblichen E-Mail-Sicherheitsfilter, ohne den Aufbau oder die Links mit dem Original zu vergleichen. Wählen Sie **Original anzeigen**, um zurückzukehren.

Die Ergebnisse werden nicht gespeichert oder in Caching gespeichert. Siehe [Site-AI-Dienst-Einrichtung](./ai-extract#mail-processing).

Zusammenfassungen und Übersetzungen haben eine Grenze von 8.192 Tokens. Browseranfragen und die Anfragen des Workers an externe Modelle haben jeweils eine Zeitüberschreitung von 120 Sekunden. Die Eingabegrenze bleibt unverändert.

## Admin-Mail-API {#admin-mail-api}

Unterstützt den `address`-Filter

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

**Hinweis**: `/admin/mails` folgt demselben Design wie `/api/mails`: es gibt gespeicherte Roh-MIME-Daten zurück. Wenn Sie lesbare Betreff/Inhalt benötigen, sollten Sie den Rohinhalt auf der Client-Seite verarbeiten.

**Hinweis**: Die Schlüsselwortsuche in der Backend-API wurde entfernt. Falls Sie E-Mails nach Inhalt filtern müssen, verwenden Sie bitte das Filterfeld im Frontend in der Benutzeroberfläche, das die aktuell angezeigte Seite filtriert.

## Mail-Read-Zustand-API {#mail-read-status-api}

Erhöhen Sie `ENABLE_MAIL_READ_STATUS` und aktualisieren Sie zuerst die Datenbank. Historische E-Mails haben `is_unread = NULL` und werden als gelesen behandelt; neue E-Mails haben `is_unread = 1`. Das Öffnen ungeöffneter E-Mails aus der Web-Mail-Liste markiert sie als gelesen, und der Detailansicht kann der Zustand manuell geändert werden. Die Seite neu anzeigen macht sie nicht als gelesen markieren:

- `PATCH /api/mails/:id/read`: setzt eine E-Mail, die zur aktuellen Adresse gehört; verwenden Sie `{ "isUnread": true }` für ungeöffnete E-Mails oder `{ "isUnread": false }` für geöffnete E-Mails

## Admin Get Mail API {#admin-get-mail-api}

Eine einzelne E-Mail anhand des E-Mail-ID ohne Postfach-JWT abrufen. Authentifizieren mit `x-admin-auth`.
Die Antwort entspricht einer Eintragung, die von `/admin/mails` zurückgegeben wird: Das gzip-compressierte Rohinhalt wird in `raw` entpackt, und `raw_blob` wird ausgeschlossen.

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

## Admin: E-Mail-API löschen {#admin-delete-mail-api}

Löschen eines E-Mails mit E-Mail-ID.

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

## Admin: Adress-API löschen {#admin-delete-address-api}

Löschen einer E-Mail-Adresse durch Adress-ID (dies führt auch dazu, dass die damit verbundenen E-Mails, Senderrechte und Benutzerbindungen gelöscht werden).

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

## Admin Clear Inbox API {#admin-clear-inbox-api}

Leert den Posteingang für die angegebene Adress-ID. E-Mails im Spam-Ordner bleiben erhalten.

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

## Admin Clear Sent Items API {#admin-clear-sent-items-api}

Alle gesendeten E-Mails für eine Adresse nach Adress-ID löschen.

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

## Benutzer-Mail-API {#user-mail-api}

::: warning Hinweis: Benutzer-JWT vs. Adress-JWT
Diese Endpunkte verwenden einen **User-JWT** (erhalten durch `/user_api/login` nach Registrierung), mit dem `x-user-token`-Header. Die Bindung einer Adresse erfordert ebenfalls einen Address-JWT in derselben Anfrage.

**Nicht mit Address JWT verwechseln**:
- In Address JWT verwendet man `Authorization: Bearer <jwt>`, um auf die `/api/*` Endpunkte zugreifen zu können.
- Der Benutzer JWT verwendet `x-user-token: <jwt>`, um auf die Endpunkte `/user_api/*` zugreifen zu können.
:::

### Binden einer E-Mail-Adresse an eine Benutzerkonto {#bind-an-email-address-to-a-user-account}

Die Bindung verknüpft eine bestehende Postfachverwaltung mit dem aktuell angemeldeten Benutzerkonto, sodass sie im Benutzerzentrum verwaltet werden kann. Für Telegram-Bindungen siehe [Telegram Bot](./telegram.md#per-user-mail-push).

`POST /user_api/bind_address` erfordert beide Zugangsdaten:

| Header | Wert |
| --- | --- |
| `x-user-token` | Das JWT des Benutzerkontos, aus dem `jwt`-Feld, das durch `POST /user_api/login` zurückgegeben wird |
| `Authorization` | `Bearer <Address-JWT>`, verwendet das `jwt`, das beim [Erstellen einer Postfachverbindung](./new-address-api.md) zurückgegeben wird, oder das Address-JWT, das nach dem Anmelden im Postfach erhalten wird |

Ein Anfrageinhalt ist nicht erforderlich. Die Benutzeridentitäten und Postfachidentitäten stammen aus diesen zwei JWTs; `user_id`, `address_id` und E-Mail-Adressen können nicht über den Anfrageinhalt angegeben werden. Fügen Sie `x-custom-auth` hinzu, wenn der Site ein Zugangspasswort erfordert.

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

Erfolg führt zu `{"success": true}`; die Wiederverbindung desselben Adresses mit demselben Benutzer ist ebenfalls erfolgreich. Ein Adressat, der bereits an einen anderen Benutzer oder an einen Benutzer gebunden ist, dessen Adressgrenze erreicht ist, führt zu einer 400-Antwort.

### Gebundenen Adressen-Liste {#bound-address-list}

`GET /user_api/bind_address` verwendet Serverseitige Paginierung und akzeptiert die folgenden Abfrageparameter:

Anfragen ohne Paginierungsparameter geben die Standarderste Seite zurück. Die Abrufung aller gebundenen Adressen in einer Anfrage ist nicht unterstützt.

| Parameter | Standardeinstellungen | Beschreibung |
| --- | --- | --- |
| `limit` | `20` | Seitengröße, von 1 bis 100 |
| `offset` | `0` | Paginationsversatz |
| `query` | Leer | Optionaler E-Mail-Adresse-Filter für die an den Benutzer gebundenen Adressen; maximal 100 Zeichen, ohne `%` oder `_` (ungültige Anfragen liefern 400) |

Der `results`-Array enthält nur die aktuelle Seite. Die gefilterte Gesamtzahl wird nur dann abgerufen, wenn `offset=0` ist; später folgende Seiten geben `count: 0` zurück, daher sollten die Benutzer die Gesamtzahl von der ersten Seite behalten.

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

### Erstellen eines Address-JWT für eine verknüpftes Postfach {#get-an-address-jwt-for-a-bound-mailbox}

`GET /user_api/bind_address_jwt/:address_id` verwendet das User-JWT und gibt nur die Zugangsdaten für Postfächer zurück, die an den aktuellen Benutzer gebunden sind. Erhalten Sie `address_id` aus `results[].id` in der oben genannten Adressliste. Verwenden Sie den zurückgegebenen `jwt` als `Authorization: Bearer <jwt>` für die `/api/*` Postfach-Endpunkte.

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

### E-Mail-Adresse debinden {#unbind-an-email-address}

`POST /user_api/unbind_address` verwendet das User-JWT mit einem Body von `{"address_id": 1}` und gibt bei Erfolg `{"success": true}` zurück. Es entfernt nur die Verbindung des aktuellen Benutzers mit dem Postfach, ohne das Postfach oder seine Nachrichten zu löschen oder die ausgestellten Address-JWTs zu entziehen. Speichern Sie die Postfachkennung, bevor Sie sie entfernen, um den Zugriff aufrechtzuerhalten, oder binden Sie sie später erneut an.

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

### Benutzer-E-Mail-Liste {#user-mail-list}

Unterstützt den `address`-Filter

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

**Hinweis**: `/user_api/mails` gibt auch Roh-Inhalt von RFC822 aus dem Speicher zurück; verarbeiten Sie diesen im Client, um `subject`, `text` und `html` zu extrahieren.

**Hinweis**: Die Schlüsselwortsuche in der Backend-API wurde entfernt. Falls Sie E-Mails nach Inhalt filtern müssen, verwenden Sie bitte das Filterfeld im Frontend in der Benutzeroberfläche, das die aktuell angezeigte Seite filtriert.

## Eine Token erhalten mit einer Postadresse und einem Passwort {#get-a-token-with-a-mailbox-address-and-password}

Mit `ENABLE_ADDRESS_PASSWORD=true` senden Sie `POST /api/address_login` an den Worker. Für diesen Aufruf benötigen Sie kein vorhandenes JWT.

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<lowercase hexadecimal SHA-256 hash of the mailbox password>"
}
```

Verwenden Sie die volle Postadresse als `email`. Bilden Sie einmal den SHA-256-Hash des UTF-8-Passworts und senden Sie das 64-Zeichen-lange, kleinbuchstabige Hexadezimalergebnis als `password`, nicht das gedruckte Passwort oder ein Hash des Hashes. Wenn der globale Turnstile aktiviert ist, senden Sie auch `cf_token` im JSON-Body. Wenn ein Passwort für eine private Website konfiguriert ist, fügen Sie den `x-custom-auth`-Header hinzu.

Eine erfolgreiche Antwort enthält `{ "jwt": "...", "address": "mailbox@example.com" }`. Senden Sie das zurückgegebene `jwt` im Header `Authorization: Bearer <jwt>` bei nachfolgenden Postfach-API-Anfragen, wie z. B. `GET /api/settings`. Schützen Sie den Passwort-Hash und den JWT, wie Sie ein Passwort schützen würden.

Mit `ADDRESS_PASSWORD_LOGIN_ONLY=true` ist das Token für 30 Tage ab Erstellung gültig – nicht für 30 Tage Inaktivität. Andernfalls gibt das Passwort-Login eine alte Zugangskarte zurück, die keine feste 30-Tage-Auslauffrist hat.
