# Administrationskonsole {#admin-console}

> [!NOTE]
> Sie müssen `ADMIN_PASSWORDS` oder `ADMIN_USER_ROLE` konfigurieren, um auf den Admin-Console zugreifen zu können.
> Administrationsrollenkonfiguration: Wenn die Benutzerrolle ADMIN_USER_ROLE entspricht, können sie auf die Admin-Konsole zugreifen.

Nach dem Deployen der Frontend-Anwendung klicken Sie 5 Mal auf das Logo oben links oder besuchen Sie den `/admin`-Pfad, um die Admin-Konsole zu öffnen.

Sie müssen `ADMIN_PASSWORDS` im Backend konfigurieren oder sicherstellen, dass die aktuelle Benutzerrolle `ADMIN_USER_ROLE` ist – andernfalls wird der Zugriff auf den Konsole verweigert.

## Batch-Briefkasten-Erstellung und Login-Link-Export {#batch-mailbox-creation-and-login-link-export}

In **Admin-Konsole → Postfachverwaltung → E-Mail-Adresse erstellen** wechseln Sie den Erstellungsmodus von der Standardeinstellung **Einzeln erstellen** auf **Stapel erstellen**. Wählen Sie das Domänenname, den Präfix und den optionalen, zufälligen/individuellen Subdomänennamen aus, geben Sie anschließend eine Anzahl der Batches von **1 bis 100** (Standard: 10) ein und klicken Sie auf **Stapel erstellen**. Jeder Postfach erhält einen zufälligen Namen, der von einem Browser erstellt wird. Im Einzelfeldmodus wird der Namefeld angezeigt; im Batchmodus wird das Anzahlfeld angezeigt. Beide Modi teilen die Domainsetzungen.

Die Erstellung erfolgt nacheinander und zeigt den abgeschlossenen bzw. angeforderten Fortschritt an. Wenn die Anfrage fehlschlägt, wird die Erstellung beendet, ohne erneut versucht zu werden, und die bestätigten Erfolge bleiben erhalten. Eine unterbrochene Anfrage könnte das Postfach bereits erstellt haben, auch wenn das Ergebnis unbekannt ist; überprüfen Sie die Postfachliste, bevor Sie eine weitere Batch starten. Bei Verlassen der Ansicht werden weitere Anfragen gestoppt.

Klicken Sie auf **Export CSV**, um das Export-Dialogfeld zu öffnen, wählen Sie eine Formatierung aus und klicken Sie anschließend auf **Download CSV**, um einen UTF-8 CSV zu downloaden, der ausschließlich `address` und `login_url` enthält. Jeder Link öffnet die erstellte Postfach auf dieser Frontend-Seite. Erfolgreiche Zeilen häufen sich über Batches an und bleiben beim Umschalten der Erstellungsmodi erhalten, bis auf **Klare Ergebnisse** geklickt wird oder Sie die Ansicht verlassen; sie werden nur im Speicher gespeichert. Moduswechsel, gemeinsame Einstellungen, Export und Löschen sind während der Erstellung nicht verfügbar.

- **Spreadsheet-siches CSV** (`mailbox-login-links.csv`): für Excel oder Google Sheets. Eine Zelle, die mit `=`, `+`, `-`, `@`, Tab oder Carriage Return beginnt (z. B. eine Adresse aus einem solchen `PREFIX`), wird mit einem Anfangszahlzeichen `'` geschrieben, damit die Tabellenkalkulation sie als Text behandelt. Programme, die dieses File lesen, erkennen den `'` als Teil des Wertes.
- **Verlustfreier CSV** (`mailbox-login-links-raw.csv`): für Skripte und Programme. Standardmäßig nur CSV-Quoting, sodass der CSV-Parser die ursprünglichen Adressen und Login-Links unverändert zurückgibt. Öffnen Sie es nicht in einer Tabellenkalkulation, wenn die Adresse mit einem der oben genannten Zeichen beginnt.

Jeder, der einen Loginlink besitzt, kann auf diese Postfachanlage zugreifen. Betrachten Sie das CSV als Zugangsdaten für das Postfach und teilen Sie es privat. Private Implementierungen benötigen weiterhin ihre bestehenden Zugangsdaten für die Website – diese sind nicht im Export enthalten.

## Admin-Passwörte vs. Benutzerkonten {#admin-passwords-vs-user-accounts}

`ADMIN_PASSWORDS` ist das Passwort für den Admin-Console. Es handelt sich nicht um ein Benutzerkonto für den Website-Benutzer.
und entspricht keiner Postfach. Das Anmelden mit einem Admin-Passwort ermöglicht den Zugang
Die Konsole – aber das Anmelden selbst kann keine E-Mails empfangen.

Die Benutzerkonten des Sites werden in der `users`-Tabelle gespeichert und verwenden den Benutzer-Anmeldungsprozess. Ob ein Benutzer zugelassen ist
Die Empfangsweise von E-Mails hängt davon ab, ob eine Postfachverwaltung erstellt oder gebunden wurde. Erstellen eines normalen Benutzers
Die E-Mail-Adresse des Accounts `admin@example.com` gewährt nicht automatisch Admin-Rechte.

Wenn Sie ein Benutzerkonto für den Zugriff auf die Admin-Konsole benötigen, konfigurieren Sie `ADMIN_USER_ROLE` und vergeben das
Dasselbe Rollen für diesen Benutzer in der Benutzerverwaltung.

![admin](/feature/admin.png)

## Statistiken {#statistics}

Die Statistikseite zeigt die Gesamtzahlen auf Website-Ebene für eingegangene E-Mails, Postfächer, Benutzer und gesendete E-Mails sowie aktive Postfächer und Benutzer in den letzten 7 und 30 Tagen an. Die Aktivität basiert auf der letzten Aktualisierungszeit jedes Datensatzes.

Verwenden Sie den Datumsempfänger, um Trends bei erhaltenen und gesendeten E-Mails, Postfach-Erstellungen und Benutzerregistrierungen zu sehen. Die Diagramme zählen die behaltenen Aufzeichnungen nach UTC-Datum und können bis zu 30 Tage umfassen.

## Postfachliste Sortieren {#mailbox-list-sorting}

**Admin Console → Mailbox Management → Mailboxes** unterstützt die Spaltensortierung. Klicken Sie auf einen Spaltenüberschriften, um die Reihenfolge auf „steigend“/„absteigend“ zu ändern:

- ID
- E-Mail-Adresse
- Erstellt am
- Aktualisiert am
- E-Mail-Anzahl
- Senden Anzahl

Bei der Suche nach E-Mail-Adressen wird die Seitenanzeige automatisch auf Seite 1 zurückgesetzt.

## Sperrliste für Absender eingehender E-Mails {#received-email-sender-blocklist}

Öffnen Sie **Postfachverwaltung → Globale Postfacheinstellungen** und wählen Sie **Blockierbegriffe für eingehende E-Mails**.

Geben Sie eine Absenderadresse oder einen Teil davon ein, etwa `@example.com`. Der Worker sucht den Begriff im SMTP-Umschlagabsender und in allen Adressen des `From`-Headers. Er beachtet die Groß- und Kleinschreibung und ignoriert Anzeigenamen. Standardmäßig weist er Treffer vor der Analyse und Speicherung des Nachrichtentexts ab.

Die Sperrbegriffe für Postfachnamen werden separat beim Anlegen von Adressen geprüft.

Zum Speichern einer nicht leeren Absendersperrliste in der Admin-Konsole braucht der Worker eine `KV`-Bindung. Ohne diese Bindung liefert die API HTTP 400. Bei einer Bereitstellung ohne KV können die Begriffe als kommagetrennte Liste in der Worker-Umgebungsvariable [`BLACK_LIST`](../worker-vars#email-reception-related-variables) hinterlegt werden. Dabei gelten dieselben Abgleichsregeln.

Aktualisieren Sie alle Worker, die diese D1-Datenbank nutzen, und alle zugehörigen Frontends. Um Treffer aus beiden Listen zu speichern, aktualisieren Sie D1 in der Admin-Konsole unter **Schnelleinrichtung → Datenbank → Datenbank migrieren** auf `v0.0.15`. Nach der Migration liefert `GET /admin/account_settings` den Wert `junkFolderAvailable: true`.

Bei Datenbanken vor `v0.0.4` ohne die Spalte `metadata` funktioniert der Posteingang weiterhin. Bis zur Migration bleibt das Original nach der Weiterleitung erhalten, da der Worker es zum Löschen nicht eindeutig identifizieren kann.

Fehlt bei einer bestehenden Datenbank `db_version`, folgen Sie der [Anleitung zum D1-Upgrade](../ui/d1#update-database-schema). Prüfen Sie das Schema, spielen Sie fehlende Patches in Versionsreihenfolge ein und führen Sie dann `POST /admin/db_migration` aus. Initialisieren Sie keine unvollständig aktualisierte Datenbank.

Auch wenn Sie `db/2026-12-24-mail-junk.sql` unter `v0.0.14` manuell ausgeführt haben, klicken Sie auf **Datenbank migrieren**, um die neue Version zu speichern. Die SQL-Datei aktualisiert nur das Schema.

Aktivieren Sie unter **Globale Postfacheinstellungen** **Blockierte E-Mails in den Spam-Ordner verschieben** (`emailRuleSettings.moveBlockedToJunk`) und klicken Sie oben auf der Seite auf **Speichern**.

Bei erlaubten unbekannten Adressen können nur Administratoren den vor der Registrierung empfangenen Spam lesen.

Rufen Sie zuerst die aktuellen Einstellungen mit `GET /admin/account_settings` ab. Um die Absenderstichwörter zu löschen, übernehmen Sie `{"fromBlockList": [], "clearFromBlockList": true}` in die vollständigen Einstellungen, behalten alle anderen Werte bei und senden das Ergebnis mit `POST /admin/account_settings`. Ein leeres Array allein lässt die Stichwörter unverändert.

Lassen Sie `emailRuleSettings.moveBlockedToJunk` bei unverändertem Wert weg. Dies schützt nur die aktuelle Spam-Einstellung. Stimmen Sie andere Änderungen mit den übrigen Administratoren ab, damit keine veralteten Werte gespeichert werden. Ist `verifiedAddressList` nicht leer, stellen Sie eine entfernte `SEND_MAIL`-Bindung vor dem Speichern wieder her, sonst antwortet die API mit HTTP 400.

Aktivierte Prüfungen auf unbekannte Empfänger und zur Absenderauthentifizierung gelten weiterhin. Bei **Spam** entfallen Weiterleitung, automatische Antworten, KI-Extraktion und Benachrichtigungen. Der Ordner ist in der vollständigen Postfachansicht, im Benutzerzentrum und in der Admin-Konsole verfügbar. Die geplante Bereinigung erfasst sowohl den Posteingang als auch den Spam-Ordner.

::: warning Rückkehr zu einer Version ohne Spam-Ordner
Ältere Worker können Spam im Posteingang anzeigen, bei einem Webhook-Test versenden oder beim Leeren des Posteingangs einer Adresse mitlöschen. Ältere Frontends können die Vorschau automatisch öffnen und externe Bilder laden.

Deaktivieren Sie die Option, klicken Sie auf **Speichern** und warten Sie, bis alle laufenden Zustellungen abgeschlossen sind. Lassen Sie die neuen Versionen aktiv, während Sie alle Spam-Nachrichten samt den zugehörigen Blöcken in `raw_mail_chunks` sichern und aus D1 entfernen. Wechseln Sie erst zurück, wenn Sie geprüft haben, dass keine Spam-Daten mehr vorhanden sind.
:::

## Wenn Ihre Website ausschließlich für private Nutzung bestimmt ist, können Sie diese Überprüfung deaktivieren. {#if-your-website-is-for-private-access-only-you-can-disable-this-check}

`DISABLE_ADMIN_PASSWORD_CHECK = true`

Richten Sie vor der Aktivierung für alle Admin-Routen eine unabhängige Zugriffskontrolle ein. Diese Option überspringt die Prüfung des Admin-Passworts. Jeder mit Zugriff auf diese Routen kann Verwaltungsaktionen ausführen, auch Benutzer, die nur das Website-Passwort besitzen.

## IP-Blacklist / Whitelist {#ip-blacklist-whitelist}

Konfigurieren Sie den Zugriffskontrolle im Admin Console → **IP Blacklist Settings**. Gilt für: Adresserstellung, E-Mail senden, externe E-Mail-Send-API, Benutzerregistrierung und Code-Endpunkte zur Verifizierung.

### IP Whitelist (Strenges Modus) {#ip-whitelist-strict-mode}

Wenn aktiviert, können **nur** die in der Liste aufgeführten IP-Adressen auf geschützte Endpunkte zugreifen; alle anderen erhalten eine 403-Antwort.

- Einfache Einträge: exakte Übereinstimmung (keine Substring), z. B. `1.2.3.4`
- Regex-Einträge: Verwenden Sie angehängte Muster, z. B. `^192\.168\.1\.\d+$`
- Whitelisted IPs überspringen die Schwarzbildschutz-Überprüfung
- Wenn die Whitelist aktiviert ist, aber die Liste leer ist, ignoriert der Server die Einstellung (Fehlerfreie Öffnung, um Lockout zu verhindern)

### IP-Blacklist {#ip-blacklist}

Wenn aktiviert, erhalten die übereinstimmenden IP-Adressen 403. Unterstützt Substring-Textvergleiche oder RegEx.

### ASN Organisation Blacklist {#asn-organization-blacklist}

Block nach ISP/Anbieternamen, unabhängig von Groß-/Kleinschreibung. Unterstützt Text- oder Regex-Match.

### Browser-Fingerabdruck-Blacklist {#browser-fingerprint-blacklist}

Anfragen anhand des Headers `x-fingerprint` sperren. Unterstützt werden Teilzeichenfolgen mit Beachtung der Groß- und Kleinschreibung sowie reguläre Ausdrücke.

### Täglicher Anfragegrenze {#daily-request-limit}

Der Tageszähler pro IP benötigt eine `KV`-Bindung. Er beginnt um Mitternacht UTC neu und gibt ab dem eingestellten Wert (1 bis 1.000.000) den Status 429 zurück. Gleichzeitige Anfragen können den Wert überschreiten.
