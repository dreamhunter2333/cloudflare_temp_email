# Einlösecodes {#redemption-codes}

Setzen Sie `ENABLE_REDEEM_CODE = true`, um die separaten `/redeem`-Seite für die Code-Validierung und die Erfüllung von Vorteilen zu aktivieren. Zahlungen, Bestellungen, Lagerbestände und Kartenausgabe liegen außerhalb dieses Projekts. Die in der Admin generierten Codes können in eine externe Verkaufplattform exportiert werden. Wenn deaktiviert, sind die Seitenansicht, das Admin-Menü und die damit verbundenen APIs nicht verfügbar.

Setzen Sie optional `REDEEM_CODE_URL` auf die externe Seite, auf der die Benutzer die Codes erhalten. Die Redemption-Seite versteckt diesen Link, wenn die Variable nicht gesetzt ist.

## Datenbank {#database}

Führen Sie die Datenbankmigration von der Admin-Datenbankseite nach der Aktualisierung aus. Die Migrationdateien und `db/schema.sql` sind die Quelle für die Tabellendarstellung.

Wenn der Admin Codes erstellt, verwendet der Worker `crypto.randomUUID()`, um UUID v4-Codes ohne feste Präfixe zu generieren. `code` speichert den anzeigetreuen, ungekürzten Rückgabecode, sodass die Exporte des Administrators nutzbare Codes enthalten können. `redeem_type` wählt den Geschäftsverarbeitungsprozess aus, und `value` ist eine einfache Zeichenfolge, die von diesem Prozess verarbeitet wird. Das System speichert `redeemed`, `result` und den Zeitstempel der Rückzahlung. `result` enthält den JSON-Rückzahlungsergebnis, der mit AES-256-GCM verschlüsselt ist und einen Schlüssel enthält, der aus `JWT_SECRET` abgeleitet wurde. Jeder Code erfordert eine zukünftige `expires_at`-Zeit; die Rückzahlung und die Abrufung der Ergebnisse enden nach Ablauf dieser Zeit. Die Änderung von `JWT_SECRET` macht sowohl die bestehenden Adresskredenzien als auch die gespeicherten Rückzahlungsergebnisse ungültig.

Die externe Plattform verkauft und verteilt nur Codes, die von Admin exportiert werden. Dieses Projekt kümmert sich nicht um Zahlungen, Bestellungen oder Lagerbestände.

## Unterstützte Vorteile {#supported-benefits}

### Rolenzuschläge {#role-benefits}

```text
redeem_type = role
value = vip
```

Die Rolle muss in `USER_ROLES` existieren und darf nicht gleich `ADMIN_USER_ROLE` sein. Die Erneuerung gilt alle für diese Rolle konfigurierten Präfix-, Domänen-, Adressanzahl- und Versandrechte. Konfigurieren Sie eine Rolle mit `prefix: ""` für dauerhaft präfixfreie Adressen.

Redemption weigert sich, eine bestehende Rolle zu überschreiben, die sich sowohl vom Standard- als auch vom Ziel-Rolle unterscheidet, sodass der Code ungenutzt bleibt. Diese Überprüfung gilt auch für gleichzeitige Rückzahlungen verschiedener Rollen. Wenn angemeldete Benutzer für sich selbst einen Gutschein einlösen, aktualisiert die Seite ihre Rollenkonfiguration und den Zugriffstoken.

### Kredite senden {#sending-credits}

```text
redeem_type = send_balance
value = 100
```

Dies fügt zu `address_sender.balance` für die auf der Rückzahlungsseite eingegebene Adresse hinzu. Postfächer ohne Empfängerverzeichnis erhalten zuerst `DEFAULT_SEND_BALANCE`, anschließend die zurückgezahlten Credits; bestehende Verzeichnisse erhalten die Standard-Credits nicht erneut. Die Credits gehören einer E-Mail-Adresse. Die Rückgabe aktiviert keine von einem Administrator deaktivierte Adresse erneut.

### Benutzerdefinierte Postfach {#custom-mailbox}

```text
redeem_type = address_prefix_once
value = vip
```

`value` akzeptiert kleinere Buchstaben und Zahlen, oder kann leer sein. Es muss mindestens ein Zeichen unter `MAX_ADDRESS_LEN` für die Benutzerausgabe bleiben. Das Redemption-Modul fügt es direkt dem Benutzerinput hinzu und erstellt anschließend die Adresse – wobei der System-Prefix deaktiviert ist; die konfigurierte Regex für den Adressnamen und die Blockliste gelten weiterhin. Eine leere Wertegruppe erzeugt somit eine adressfreie Präfix-Adresse. Die erste Redemption erstellt eine Adresse und schreibt die vollständige Antwort in verschlüsselter Form in `result`. Die Seite zeigt nur die Adresse und die Zugangsdaten an; sie wechselt nicht automatisch zu oder bindet die Postfach. Weitere Rückzahlungen vor Ablauf des Zeitraums liefern denselben vollständigen Ergebnis. Wenn die temporäre Adressbereinigung seine Zeile entfernt, ist das Ergebnis nicht mehr verfügbar und das System erstellt die Adresse nicht erneut.

## Admin {#admin}

Die Seite mit dem Admin-Redemption-Code filtriert jeweils nach einer Art und zeigt spezifische Geschäftskolumnen je Art an. Die Batch-Generierung und der Export verwenden beide den aktuell ausgewählten Typ. Codes in einer Charge teilen ihren Nutzenwert, den Aktivierungszustand und das Ablaufdatum, mit einer Obergrenze von 500 UUID v4-Codes pro Charge. Nach der Generierung laden die Seiten ein CSV herunter, das ausschließlich diese Batch enthält.

Die CSV-Exportfunktion ist ebenfalls auf einen Typ pro Operation beschränkt und enthält nutzbare Plaintext-Codes. Das Export-Dialogfeld erfordert eine Zeilengrenze von 10.000.

## API {#api}

| Endpunkt | Zweck |
| --- | --- |
| `POST /redeem_api/query` | Abfragen den Typ, den Wert und den Status eines Codes |
| `POST /redeem_api/result` | Erhalten Sie das Ergebnis eines noch nicht abgelaufenen zurückgezahlten Codes |
| `POST /redeem_api/redeem` | Eine Adresse erstellen, eine Rolle aktualisieren oder Sendungskredite hinzufügen |

Die für den Benutzer zugänglichen Redemption-Endpunkte überspringen die Authentifizierung von Adresse, Benutzer und Admin; der Code selbst ist die Geschäftsidentität. Die konfigurierte Site-Zugangspasswort hat weiterhin Vorrang. Die Endpunkte verwenden außerdem IP-Rate-Limiting und Zugriffskontrollen. Rolle und Kreditgeschäfte werden einmal vollständig verbraucht. Die erste erfolgreiche Anfrage für eine spezielle Adresse löst ihren vollständigen Ergebnisinhalt ab, der bis zum Ablauf wieder abrufbar bleibt.

## Hinzufügen von Vorteiltypen {#adding-benefit-types}

Um einen Vorteil zu hinzufügen, registrieren Sie einen neuen `redeem_type`-Handler mit strenger `value`-Validierung, einer sicheren Vorhersage und seiner Geschäftslogik. Die Tabelle `redeem_codes` muss nicht geändert werden.
