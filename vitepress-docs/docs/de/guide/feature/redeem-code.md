# Einlösecodes {#redemption-codes}

Setzen Sie `ENABLE_REDEEM_CODE = true`, um die separaten `/redeem`-Seite für die Code-Validierung und die Erfüllung von Vorteilen zu aktivieren. Zahlungen, Bestellungen, Lagerbestände und Kartenausgabe liegen außerhalb dieses Projekts. Die in der Admin generierten Codes können in eine externe Verkaufplattform exportiert werden. Wenn deaktiviert, sind die Seitenansicht, das Admin-Menü und die damit verbundenen APIs nicht verfügbar.

Setzen Sie optional `REDEEM_CODE_URL` auf die externe Seite, auf der die Benutzer die Codes erhalten. Die Einlöseseite blendet diesen Link, wenn die Variable nicht gesetzt ist.

## Einen Code einlösen {#redeem-a-code}

- Öffnen Sie die Redemption-Seite des Sites, geben Sie den Code ein und prüfen Sie ihn.
- Überprüfen Sie die Vorteile und den Empfänger vor der Bestätigung.
- Ein Code kann eine Rolle verleihen, Credits für die E-Postfach versenden oder eine benutzerdefinierte E-Postfach.

[![Abfindungsformular mit den drei verfügbaren Vorteilarten](/screenshots/redeem-user-de.webp)](/screenshots/redeem-user-de.webp)

## Datenbank {#database}

Führen Sie die Datenbankmigration von der Admin-Datenbankseite nach der Aktualisierung aus. Die Migrationdateien und `db/schema.sql` sind die Quelle für die Tabellendarstellung.

Wenn der Admin Codes erstellt, verwendet der Worker `crypto.randomUUID()`, um UUID v4-Codes ohne feste Präfixe zu generieren. `code` speichert den Einlösecode im Klartext unter Beachtung der Groß- und Kleinschreibung, sodass die Exporte des Administrators nutzbare Codes enthalten können. `redeem_type` wählt den Geschäftsverarbeitungsprozess aus, und `value` ist eine einfache Zeichenfolge, die von diesem Prozess verarbeitet wird. Das System speichert `redeemed`, `result` und den Zeitpunkt der Einlösung. `result` enthält den Einlöseergebnis als JSON, das mit AES-256-GCM und einem Schlüssel verschlüsselt wird, der aus `JWT_SECRET` abgeleitet wurde. Jeder Code erfordert eine zukünftige `expires_at`-Zeit; Einlösung und Ergebnisabruf enden nach Ablauf dieser Zeit. Die Änderung von `JWT_SECRET` macht sowohl die bestehenden Adresskredenzien als auch die gespeicherten Einlöseergebnisse ungültig.

Die externe Plattform verkauft und verteilt nur Codes, die von Admin exportiert werden. Dieses Projekt kümmert sich nicht um Zahlungen, Bestellungen oder Lagerbestände.

## Unterstützte Vorteile {#supported-benefits}

### Rollenrechte {#role-benefits}

```text
redeem_type = role
value = vip
```

Die Rolle muss in `USER_ROLES` existieren und darf nicht gleich `ADMIN_USER_ROLE` sein. Bei der Einlösung gelten alle für diese Rolle konfigurierten Präfix-, Domänen-, Adressanzahl- und Versandrechte. Konfigurieren Sie eine Rolle mit `prefix: ""` für dauerhaft präfixfreie Adressen.

Die Einlösung überschreibt keine bestehende Rolle, die sich sowohl vom Standard- als auch vom Zielrolle unterscheidet, sodass der Code ungenutzt bleibt. Diese Überprüfung gilt auch für gleichzeitige Einlösungen unterschiedlicher Rollen. Wenn angemeldete Benutzer für sich selbst einen Gutschein einlösen, aktualisiert die Seite ihre Rollenkonfiguration und den Zugriffstoken.

### Versandguthaben {#sending-credits}

```text
redeem_type = send_balance
value = 100
```

Dies fügt zu `address_sender.balance` für die auf der Einlöseseite eingegebene Adresse hinzu. Postfächer ohne bestehenden Versandeintrag erhalten zuerst `DEFAULT_SEND_BALANCE`, anschließend die eingelöste Guthaben; bestehende Versandeinträge erhalten die Standard-Credits nicht erneut. Die Credits gehören einer E-Mail-Adresse. Die Einlösung aktiviert keine von einem Administrator deaktivierte Adresse erneut.

### Individuelles Postfach {#custom-mailbox}

```text
redeem_type = address_prefix_once
value = vip
```

`value` akzeptiert Kleinbuchstaben und Zahlen, oder kann leer sein. Es muss mindestens ein Zeichen unter `MAX_ADDRESS_LEN` für die Eingabe bleiben. Die Einlösung stellt den Wert der Eingabe direkt voran und erstellt anschließend die Adresse – wobei der System-Prefix deaktiviert ist; die konfigurierte Regex für den Adressnamen und die Blockliste gelten weiterhin. Ein leerer Wert erzeugt damit eine Adresse ohne Präfix. Die erste Einlösung erstellt eine Adresse und schreibt die vollständige Antwort in verschlüsselter Form in `result`. Die Seite zeigt nur die Adresse und die Zugangsdaten an; sie wechselt nicht automatisch zu oder bindet die Postfach. Weitere Einlöseversuche vor dem Ablauf liefern dasselbe vollständige Ergebnis. Wenn die temporäre Adressbereinigung seine Zeile entfernt, ist das Ergebnis nicht mehr verfügbar und das System erstellt die Adresse nicht erneut.

## Admin {#admin}

Die Seite mit dem Einlösecodes im Admin-Bereich filtriert jeweils nach einer Art und zeigt spezifische Geschäftskolumnen je Art an. Die Batch-Generierung und der Export verwenden beide den aktuell ausgewählten Typ. Codes in einer Charge teilen ihren Nutzenwert, den Aktivierungszustand und das Ablaufdatum, mit einer Obergrenze von 500 UUID v4-Codes pro Charge. Nach der Generierung laden die Seiten ein CSV herunter, das ausschließlich diese Batch enthält.

Die CSV-Exportfunktion ist ebenfalls auf einen Typ pro Operation beschränkt und enthält nutzbare Plaintext-Codes. Das Export-Dialogfeld erfordert ein Zeilenlimit von höchstens 10.000.

Der reguläre CSV-Export kann das JWT oder Passwort eines eingelösten Postfachs enthalten. Geben Sie nur die CSV-Datei weiter, die beim Erstellen eines neuen Stapels heruntergeladen wird.

## API {#api}

| Endpunkt | Zweck |
| --- | --- |
| `POST /redeem_api/query` | Abfragen den Typ, den Wert und den Status eines Codes |
| `POST /redeem_api/result` | Erhalten Sie das Ergebnis eines noch nicht abgelaufenen eingelösten Codes |
| `POST /redeem_api/redeem` | Eine Adresse erstellen, eine Rolle aktualisieren oder Sendungskredite hinzufügen |

Die für den Benutzer zugänglichen Endpunkte zur Einlösung überspringen die Authentifizierung von Adresse, Benutzer und Admin; der Code selbst ist die Geschäftsidentität. Die konfigurierte Site-Zugangspasswort hat weiterhin Vorrang. Die Endpunkte verwenden außerdem IP-Rate-Limiting und Zugriffskontrollen. Rolle und Kreditgeschäfte werden einmal vollständig verbraucht. Die erste erfolgreiche Anfrage für eine spezielle Adresse löst ihren vollständigen Ergebnisinhalt ab, der bis zum Ablauf wieder abrufbar bleibt.

Die IP-Ratenbegrenzung gilt mit einer konfigurierten `RATE_LIMITER`-Bindung, sofern Cloudflare die Client-IP bereitstellt.

Rufen Sie das Ergebnis mit `POST /redeem_api/result` ab, solange der Code aktiv und gültig ist. Jede Antwort enthält `type` und die folgenden Felder.

- `role`: `user_email`, `role`.
- `send_balance`: `address`, `amount`.
- `address_prefix_once`: `address`, `jwt`, `password` (falls gesetzt). Das Postfach muss noch vorhanden sein. Ist es gelöscht, liefert der Ergebnisendpunkt HTTP 400.

Ein erneuter Aufruf von `POST /redeem_api/redeem` liefert die vollständige gespeicherte Antwort nur für ein noch vorhandenes individuelles Postfach. Bei bereits eingelösten Rollen- oder Guthabencodes antwortet der Endpunkt mit HTTP 400.

## Hinzufügen von Vorteiltypen {#adding-benefit-types}

Um einen Vorteil zu hinzufügen, registrieren Sie einen neuen `redeem_type`-Handler mit strenger `value`-Validierung, einer Vorschau ohne vertrauliche Daten und seiner Geschäftslogik. Die Tabelle `redeem_codes` muss nicht geändert werden.
