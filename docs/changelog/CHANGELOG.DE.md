<!-- markdownlint-disable-file MD004 MD024 MD033 MD034 MD036 -->
# Änderungsprotokoll

<p align="center">
  <a href="../../CHANGELOG.md">English</a> |
  <a href="../../CHANGELOG.ZH-CN.md">简体中文</a> |
  <a href="CHANGELOG.JA.md">日本語</a> |
  <a href="CHANGELOG.ES.md">Español</a> |
  <a href="CHANGELOG.PT-BR.md">Português (Brasil)</a> |
  <a href="CHANGELOG.DE.md">Deutsch</a> |
  <a href="CHANGELOG.AR.md">العربية</a> |
  <a href="CHANGELOG.ZH-HANT.md">繁體中文</a> |
  <a href="CHANGELOG.FR.md">Français</a> |
  <a href="CHANGELOG.RU.md">Русский</a> |
  <a href="CHANGELOG.IT.md">Italiano</a>
</p>

## v1.16.0(main)

### Neue Funktionen

- feat: |UI| Postfach und Benutzerbereich auf einer einheitlichen Seite zusammengeführt: linke Kopfzeilen-Navigation entfernt, Admin-Konsole und Benutzer-Login/-Menü nach rechts verschoben (ausgeblendet, wenn das Benutzersystem deaktiviert ist), Adressleiste mit Ansicht „Alle Postfächer“ modernisiert und moderne Tabs mit Unterstützung für alle Positionen eingeführt.
- feat: |UI| Vollständige Migration und Modernisierung aller Admin-Konsolen-Ansichten (Benutzer, Einstellungen, OAuth2, Rollen, Globale Einstellungen, Einlösecodes, Worker-Konfiguration, Telegram, Webhook, KI-Extraktion, IP-Blacklist, Datenbank, Wartung, Erstellen/Stapel, Verfassen, Statistiken und mobiles Menü) auf eigene UI-Komponenten ohne Naive-UI-Tags.
- feat: |Oberfläche| Öffne die Darstellung über die Kopfzeile oder das Mobilmenü. Die Design-Schaltfläche wechselt zwischen Automatisch, Hell und Dunkel. Auf dem Desktop zeigt die Schaltfläche den gewählten Modus an.
- feat: |Oberfläche| Modernisierung des Admin-Konsolen-Layouts mit gruppierter Desktop-Seitenleiste und mobilem Menü sowie Neugestaltung von Statistiken, Postfächern, Erstellen/Stapel-Erstellen, Admin-Mails/Gesendet/Verfassen und Absenderzugriff mit themenfähigen Karten, Dialogen und Suchleisten.
- feat: |UI| Benutzercenter-Seiten (Adressverwaltung, Benutzer-Posteingang/-Gesendet/-Verfassen, Benutzereinstellungen & Passkey-Dialoge, Adresse verknüpfen und OAuth2-Callback) mit themenbewussten Karten, Dialogen und Suchleisten modernisiert.
- feat: |UI| Startseiten- und Postfach-Unteransichten (E-Mail senden, Postfacheinstellungen, Web Push, Automatische Antwort, S3-Anhänge, Lokale Adressen und Einfachmodus) mit themenbewussten Karten, Dialogen und Steuerelementen modernisiert.
- feat: |UI| Kern-Mail-Komponenten (Posteingang, Gesendet, Mail-Zusammenfassung, Mail-Renderer und Adressauswahl) mit Theme-Toolbars, Split-Ansichten, Dialogen und Marken-Auswahlhervorhebung modernisiert.
- feat: |UI| Überarbeitet die Einstiegsansichten (Anmeldung, Adressleiste, Einlösen, Über) mit themenbewussten Karten, saubereren Abständen und responsiven Dialogen.
- feat: |UI| Überarbeitet Kopfzeile, Fußzeile und Seitenrahmen mit fixierter Navigationsleiste, schnellem Hell/Dunkel-Umschalter und Vollbild-Navigations-Drawer mit dreistufiger Themenauswahl auf Mobilgeräten.
- feat: |UI| Fügt in den Darstellungseinstellungen die drei Themenmodi Automatisch, Hell und Dunkel sowie 5 integrierte helle und dunkle Farbschemata hinzu.
- feat: |E-Mail| Für jeden Resend-Ersatzeintrag lassen sich Absenderdomains festlegen.
- feat: |E-Mail| Das Startguthaben lässt sich auf verknüpfte Postfächer beschränken. Der Prüfstatus ist sichtbar. Beim Löschen bleibt der Antrag erhalten und der Versand wird deaktiviert.
- feat: |E-Mail| Eigene E-Mail-Vorlagen pro Postfach in diesem Browser speichern und wiederverwenden (#790).
- feat: |Web Push| Benachrichtigungen über neue E-Mails auch bei geschlossener Seite empfangen.
- feat: |Email| Optionale KI-Prüfung zum Blockieren missbräuchlicher Nutzermails hinzugefügt. Bestätigungsmails des Systems zählen zum globalen Versandlimit, ohne das Guthaben der Absenderadresse zu belasten.
- feat: |Email| Optionalen Ausweichkanal über Resend oder SMTP und eine Dropdown-Liste mit Mehrfachauswahl für Ersatzabsender von Bestätigungscodes hinzufügen. Bestätigungsmails in der Sprache des Nutzers versenden.
- feat: |i18n| Vietnamesisch (`vi`) für die Benutzeroberfläche, Worker-Meldungen, Telegram sowie KI-gestützte E-Mail-Zusammenfassungen und -Übersetzungen hinzufügen.
- feat: |Frontend| Frontend miuix_frontend hinzufügen.
- feat: |Verwaltung| Lege beim Erstellen einzelner oder mehrerer Postfächer die Anzahl zufälliger Buchstaben und ein benutzerdefiniertes Präfix fest.
- feat: |Webhook| Die Bark-Vorlage auf POST `/push` verbessern, mit `device_key` im JSON-Text statt in der URL; der Mailinhalt wird standardmäßig nicht mehr mitgesendet, und gespeicherte Webhook-Konfigurationen bleiben unverändert.
- feat: |i18n| Traditionelles Chinesisch, Französisch, Russisch und Italienisch für Oberfläche, Worker, Telegram und Dokumentation hinzufügen.
- feat: |i18n| Worker-Fehlermeldungen und Telegram-Sprachauswahl übersetzen und die arabische Dokumentation ergänzen
- feat: |Frontend| Fügen Sie eine arabische (`ar`) Oberflächensprache mit einem Layout von rechts nach links, arabisch-tauglichen Schriftarten und einer vollständigen Übersetzung hinzu; Arabisch steht auch als Zielsprache für die Mailübersetzung zur Verfügung.

### Fehlerbehebungen

- fix: |Frontend| Unter 1200 px Breite seitliche Werbung ausblenden und auf Tablets bis zu sechs Zeilen der scrollbaren Ankündigung anzeigen.
- fix: |Frontend| Unter 1440 px Fensterbreite werden seitliche Anzeigen im Adminbereich ausgeblendet, damit Tabellen mehr Platz haben.
- fix: |Frontend| Ergebnisse und Seitenwechsel bei den Sendeberechtigungen richten sich nach der zuletzt bestätigten Suche. Das Aktionsmenü öffnet sich auf Mobilgeräten beim ersten Tippen.
- fix: |Frontend| Das Symbol und die Schließen-Schaltfläche der Ankündigung an der ersten Textzeile ausrichten.
- fix: |Frontend| Die Statusspalten der Sendeberechtigungen bleiben sichtbar und eine erfolglose Suche setzt die Gesamtzahl auf null.
- fix: |Frontend| Widerrufene Sendeberechtigungen im Adminbereich mit einem grauen Statusetikett anzeigen.
- fix: |Frontend| Beim Scrollen im Admin-Menü auf dem Desktop bleiben Titel und Umschaltknopf der Seitenleiste sichtbar.
- fix: |Frontend| Bei wenig Platz in der Desktop-Kopfzeile zuerst die Beschriftungen für Status und Sprache ausblenden, die der Hauptnavigation zuletzt.
- fix: |Frontend| Die ausgewählte E-Mail verdeckt beim Scrollen nicht mehr die Navigationsleiste.
- fix: |Frontend| Einzelauswahl an die verfügbare Breite anpassen und in der Verwaltung vorzeitige Umbrüche des Mailfilters sowie das Springen der Seitenleiste beim Menüwechsel verhindern.
- fix: |Frontend| Auf niedrigen Bildschirmen bleibt die Schaltfläche „Anwenden“ in der Datumsauswahl der Admin-Statistik vollständig erreichbar.
- fix: |Frontend| Die ersten Sprachoptionen werden im mobilen Menü nicht mehr abgeschnitten.
- fix: |Frontend| Auf Mobilgeräten öffnen sich empfangene und gesendete Nachrichten direkt unter der Kopfzeile der Website.
- fix: |Frontend| Das Abzeichen der Admin-Konsole wird auf schmalen Bildschirmen nicht mehr abgeschnitten.
- fix: |Frontend| Farbschemata übersetzen, den doppelten Tab „Über“ durch die Supportseite ersetzen und `/admin` zur Vermeidung von API-Pfadkonflikten auf `/admin-portal` umleiten.
- fix: |Frontend| Beim Ändern der Fenstergröße die Seitenzahlen vollständig anzeigen und in Rechts-nach-links-Layouts die Blätterpfeile spiegeln.
- fix: |Frontend| Scrollen der Seite über den Statistikdiagrammen im Adminbereich erlauben und den Zoom mit Strg + Mausrad beibehalten.
- fix: |Frontend| Blätterpfeile in einer Zeile fixieren, unter dem Hinweissymbol die volle Breite nutzen und die schwebende Schaltfläche „Nach oben“ entfernen.
- fix: |E-Mail| Leere Einträge und Leerzeichen um Kommas in `BLACK_LIST` werden ignoriert. Ein Komma am Ende blockiert nicht mehr alle eingehenden E-Mails.
- fix: |Frontend| Auf schmalen Bildschirmen Passkey-Details und Aktionen ohne horizontales Scrollen anzeigen.
- fix: |Frontend| Lange Dialogtitel auf schmalen Bildschirmen umbrechen statt abschneiden.
- fix: |Frontend| Auf Mobilgeräten leere Ordner kennzeichnen und den Tab für die Postfacheinstellungen auch bei 320 px Breite vollständig anzeigen. Gelöschte Postfächer aus der lokalen Liste entfernen.
- fix: |Frontend| Bei genügend Platz Postfachname und Domain nebeneinander anzeigen, Turnstile zentrieren und die Schaltfläche zum Aktualisieren oben rechts platzieren.
- fix: |Frontend| Zum Anmeldeformular zurückkehren, wenn kein Postfach mehr erstellt werden kann, und die Tastaturauswahl beim Überfahren deaktivierter Optionen beibehalten.
- fix: |Frontend| Bei einem erneuten Ladeversuch nach fehlgeschlagenem Nachladen einer Seite bleibt die Ziel-URL erhalten.
- fix: |Frontend| Das Haupt-Stylesheet bei einem Fehler bis zu dreimal erneut laden, ohne die Seite neu zu laden.
- fix: |Frontend| In den Darstellungseinstellungen werden die Namen der Anzeigemodi und Designvorlagen auf schmalen Bildschirmen vollständig angezeigt.
- fix: |Frontend| Den Ankündigungstext auf der Infoseite an der Leserichtung ausrichten.
- fix: |API| Bei fehlerhaftem JSON im Anfragekörper wird HTTP 400 zurückgegeben.
- fix: |i18n| Vereinfachtes Chinesisch steht in den Sprachmenüs an erster Stelle, Englisch an zweiter. Die Erkennung der Browsersprache bleibt unverändert.
- fix: |Telegram| Beim Blockieren oder Entsperren des Bots werden Statusänderungen ohne Nachricht an den Nutzer bestätigt. Das verhindert Webhook-Fehler und erneute Zustellversuche.
- fix: |E-Mail-Weiterleitung| Schlägt ein Ziel in `FORWARD_ADDRESS_LIST` fehl (etwa weil es nicht verifiziert ist), wird weiterhin an die übrigen Adressen weitergeleitet.
- fix: |Frontend| Die Sprachauswahl bleibt auch bei eingeblendeter Website-Mitteilung bedienbar.
- fix: |Frontend| Website-Ankündigungen mit grauem Megafon erscheinen bei einer Fensterbreite unter 768 px unten und ab 768 px oben rechts.
- fix: |Frontend| Lange, von der KI extrahierte Linktexte und URLs werden in der mobilen Mailansicht umgebrochen.
- fix: |Frontend| Wenn ein Frontend-Modul nach der Bereitstellung nicht geladen werden kann, wird der Ladevorgang 1, 3 und 8 Sekunden nach dem ersten Fehler erneut versucht, höchstens dreimal pro Minute.
- fix: |Frontend| Cloudflare Pages gibt für fehlende Dateien unter `/assets/` HTTP 404 zurück.
- fix: |Verwaltung| Ab der zweiten Seite der Einlösecodes lösen Typwechsel und Suchen keine doppelten Anfragen mehr aus.
- fix: |E-Mail| Protokollieren, warum `/user_api/verify_code` eine Anfrage mit HTTP 400 ablehnt.
- fix: |E-Mail| Protokollieren, warum `/api/new_address` eine Anfrage mit HTTP 400 ablehnt.
- fix: |E-Mail| Bei einem Ladefehler des Sendeguthabens lassen sich lokale Vorlagen weiterhin löschen. Beide Webclients erlauben einen erneuten Versuch.
- fix: |E-Mail| Das Sendeguthaben wird separat abgerufen, damit der Posteingang schon vor der Migration des Prüfstatus funktioniert.
- fix: |Web Push| Ein fehlgeschlagener Widerruf blockiert die Abmeldung vom Postfach nicht mehr. Die Telegram Mini App blendet Web-Push-Einstellungen aus und lässt Browser-Abonnements beim Trennen eines Postfachs unverändert.
- fix: |Frontend| Beim Öffnen des E-Mail-Versands abgelaufene Kontoanmeldedaten nicht erneut verwenden. Das Postfach bleibt angemeldet.
- fix: |Frontend| Nach einem fehlgeschlagenen Versuch, ein Postfach zu erstellen, wird Turnstile aktualisiert. Ein erneuter Versuch ist erst mit einem neuen Token möglich.
- fix: |IMAP Proxy| Bei STARTTLS die vollständige Zertifikatskette aus `imap_tls_cert` statt nur des Leaf-Zertifikats senden, damit Clients bei einer Fullchain-PEM-Datei nicht mehr mit „unable to get local issuer certificate“ scheitern.
- fix: |Authentifizierung| Die konfigurierte Ratenbegrenzung pro IP gilt jetzt auch für die Passwortanmeldung bei Postfächern und Benutzerkonten. Passwörter werden zeitkonstant verglichen. Dies gilt auch für Admin- und Website-Passwörter.
- fix: |Frontend| Beim Anmelden am Postfach werden Leerzeichen und Zeilenumbrüche am Anfang und Ende des Zugangstokens automatisch entfernt.
- fix: |Postfach| Postfächer auf der Freigabeliste können statt des Standardmodells der Instanz ein eigenes Modell verwenden.
- fix: |Postfach| Für den Proxy für eigene Modelle reicht `ENABLE_CUSTOM_MAIL_PROCESSING` aus. Das Routing des Workers bleibt unverändert.
- fix: |Webhook| SSRF über benutzerkonfigurierte Webhook-URLs blockieren: Beim Aktivieren, Testen und Zustellen werden nur öffentliche http/https-URLs ohne eingebettete Zugangsdaten akzeptiert, Weiterleitungen werden nicht mehr gefolgt (ersetzen Sie weiterleitende URLs durch das endgültige Ziel), ein deaktivierter alter Webhook kann weiterhin ausgeschaltet werden, und eine fehlgeschlagene Zustellung unterdrückt die anderen nicht mehr.
- fix: |Frontend| Das Sprachmenü der arabischen Oberfläche bleibt auf Desktop- und Mobilgeräten im sichtbaren Bereich.
- fix: |Konfiguration| Bei ungültigen oder nicht endlichen Zahlenwerten (etwa einer leeren Zeichenfolge, `12abc` oder `Infinity`) wird der Standardwert verwendet. Numerische Zeichenfolgen wie `1e3` behalten ihren bisherigen Ganzzahlwert.
- fix: |Telegram| Telegram-E-Mail-Benachrichtigungen weiterhin an andere Empfänger senden, wenn der Versand an einen Chat fehlschlägt.
- fix: |Webhook| Auf den HTML-Text zurückfallen, wenn eine E-Mail keinen Textteil hat, damit `${parsedText}` bei reinen HTML-E-Mails nicht mehr leer ist; Link-URLs beim Umwandeln von HTML in Text erhalten.

### Verbesserungen

- perf: |Postfach| Der Hauptposteingang und der einfache Modus zählen E-Mails standardmäßig nicht. Unter „Darstellung“ lässt sich „Gesamtzahl der Seiten anzeigen“ einschalten.
- docs: |Docs| Übersicht und Bereitstellungsanleitung für das dreispaltige Miuix-Frontend ergänzen.
- docs: |Docs| Einen kopierbaren Prompt für die Bereitstellung mit einem KI-Agenten in README und Schnellstart ergänzen.

## v1.15.0

### Neue Funktionen

- feat: |Postfach| Zusammenfassungen und Übersetzungen mit eigenen Modellen über `ENABLE_CUSTOM_MAIL_PROCESSING` aktivieren (standardmäßig aus). Der Browser verbindet sich standardmäßig direkt. Öffentliche HTTPS-Modellendpunkte lassen sich optional über den Serverproxy erreichen.
- feat: |Postfach| Optional: Lesen der gespeicherten E-Mails für Zusammenfassungen und Übersetzungen (standardmäßig deaktiviert); beide Modi verwenden einen konfigurierbaren Eingabemaximalwert für das Modell, der standardmäßig 24.000 Zeichen beträgt.
- feat: |Postfach| Hinzufügen von auf Anfrage erstellten Zusammenfassungen und direkter Übersetzungen, einschließlich HTML-E-Mails. Leser können während des Ladevorgangs einer Zusammenfassung zurück zur ursprünglichen Version wechseln, und der Wechsel zwischen Desktop- und Mobillesern erstellt die ursprüngliche Version wieder. Erhöhen Sie den AI-Dienst des Sites mit `ENABLE_MAIL_PROCESSING` (standardmäßig deaktiviert). Es unterstützt Workers AI, OpenAI Chat Completions, OpenAI Responses und Claude Messages und nutzt die bestehende Liste der erlaubten AI-Adressen. Die Übersetzungssprache kann in den Postfach-Einstellungen ausgewählt werden (#1243, #1244).
- feat: |Postfach| Fügen Sie die Feature-Flag `ENABLE_ADDRESS_EXPIRY` hinzu (Standardwert: `false`); wenn aktiviert, unterstützt sie die optionale `expiresAt`-Frist beim Erstellen von Adressen über die API (`/api/new_address`, `/admin/new_address`) und die Web-Oberfläche (Standard: nie ablaufend). Sie verpflichtet die Ablauffrist bei der Authentifizierung in geteilten Postfächern und bei der Überprüfung von Einzeladressen und beseitigt abgelaufene Adressen in begrenzten Cron-Batchs. Der Datenbankschema wird auf `v0.0.11` aktualisiert (migriere die Datenbank vor der Aktivierung; die tatsächliche Löschung hängt vom Cron-Plan und dem Fortschritt der Reinigung ab). Die Deaktivierung stoppt die Durchsetzung der Frist und die Reinigung, ohne die gespeicherten Deadlines zu löschen. Bestehende Deployment-Szenarien müssen `Admin -> Quick Setup -> Database -> Migrate Database` ausführen, oder `db/2026-11-18-address-expires-at.sql`, falls bereits auf `v0.0.10` gesetzt ist.
- feat: |E-Mail-Speicher| Fügen Sie `ENABLE_RAW_MAIL_CHUNKS` (standardmäßig deaktiviert) hinzu: Wenn aktiviert, werden neue E-Mails, deren Rohinhalt (oder gzip-Daten) mehr als 1.000.000 Bytes beträgt, in Teilen in einer neuen Tabelle `raw_mail_chunks` gespeichert. Dadurch wird das D1-2MB-Einträumengebot nicht mehr verletzt; der E-Mail-Eintrag und alle Teile werden in einem Batch geschrieben, nach dem Lesen wieder zusammengesetzt und durch eine kaskadierende Fremdkey entfernt, wenn E-Mails, Adressen oder abgelaufene E-Mails gelöscht werden. Kleinere E-Mails sowie neue E-Mails behalten den bestehenden Format, während chunkierte E-Mails nach dem Deaktivieren des Flags weiterhin lesbar bleiben. Das Datenbankschema `v0.0.12` ist nur zur Aktivierung der chunkierten Schreibvorgänge erforderlich (`Admin -> Quick Setup -> Database -> Migrate Database` oder `db/2026-11-23-raw-mail-chunks.sql`, falls bereits auf `v0.0.11` gesetzt; bis dahin wird großer E-Mailinhalt auch mit dem Flag aktiviert wie bisher gespeichert).

### Fehlerbehebungen

- fix: |Verwaltung| Nach dem Neuladen zuerst die Benutzerrolle prüfen, bevor der Dialog für das Admin-Passwort angezeigt wird.
- fix: |Gesendete E-Mails| Bereinigt HTML vor der Anzeige gesendeter E-Mails in der Desktop- und Mobilvorschau.
- fix: |Telegram| Unterstützt die optionale Authentifizierung für Telegram-Webhooks unter der bisherigen URL. Bot-API-Antworten in der Webhook-Response bleiben erhalten.
- fix: |CI| Dem PR-Agent-Workflow nur Lesezugriff auf die Repository-Inhalte gewähren.
- fix: |Frontend-i18n| Literale `@` in den Meldungen für en, zh, de, es, ja und pt-BR als `{'@'}` maskieren. Das betrifft den Platzhalter `forward@example.com` und den Hinweis zum E-Mail-Format bei OAuth2. Damit tritt der vue-i18n-Fehler „Invalid linked format“ nicht mehr auf. Ein neuer Test rendert alle Meldungen aller Sprachen.
- fix: |E-Mail-Versand| `/admin/send_mail_by_binding` akzeptiert Anhänge mit `encoding: "base64"` und decodiert sie vor dem Übergeben an `SEND_MAIL` in Bytes, sodass die Empfänger nicht mehr den Base64-Text als Datei erhalten. Unmarkierte Anhänge bleiben unverändert.
- fix: |Worker| Loggen Sie die zugrundeliegende Ursache, wenn die Erstellung einer Adresse ein allgemeines Fehlercode zurückgibt.
- fix: |Postfach| Erhöhen Sie die gemeinsame Anfrage-Timerunde und die Modellausgabengrenze für E-Mail-Zusammenfassungen und Übersetzungen.
- fix: |Postfach| Render Nachrichten im einzelnen Format in ihrem ursprünglichen Format, vermeiden ein weißes Hintergrundbild für E-Mails im dunklen Modus und zeigen die Formatumstellung nur dann an, wenn beide Inhalte vorhanden sind.
- fix: |Postfach| Übersetzen der Ablaufzeit-Spalte der Postfach in den Admin- und Benutzerlisten ins Spanisch, Brasilianische Portugiesisch, Japanisch und Deutsch
- fix: |SMTP Proxy| Senden Sie `basic_password` als `x-custom-auth` beim Versenden von E-Mails, damit SMTP nicht mehr mit 401 fehlschlägt, wenn der Worker `PASSWORDS` setzt.
- fix: |Postfach| Mit der Standardeinstellung `ADDRESS_REGEX` werden manuell eingegebene Adressnamen (einschließlich API-Aufrufe) vor der Filterung in kleinem Buchstaben gesetzt. So erzeugt `Alice` `alice@...` anstatt `lice@...`; benutzerdefinierte `ADDRESS_REGEX`-Regeln bleiben unverändert.

### Verbesserungen

- docs: |Dokumentation| Bereitstellungsbefehle, Voraussetzungen für Zugangsdaten und Bindings sowie API-Beispiele in allen sechs Sprachen korrigieren.
- docs: |Dokumentation| Die Architektur in der README zusammenfassen, die Details in `docs/architecture/` verlinken und den Posteingang in allen Sprachen im hellen Design zeigen. Neue Screenshots für die Dokumentation als verlustfreies WebP speichern.
- docs: |Dokumentation| Die Einleitung beibehalten und Repository-Badges sowie Sprachauswahl davor platzieren, den Sternverlauf nach oben verschieben und die Links zu Bereitstellung, Demo und Community unter der Sprachauswahl platzieren und die drei Bereitstellungsmethoden direkt verlinken. Die blaugrauen Schaltflächen aller sechs Sprachen in zwei SVG-Dateien für das helle und das dunkle Design bündeln. Die Bereitstellungsanleitung im Cloudflare-Orange hervorheben. Die aktive README-Sprache kennzeichnen und Dienststatus-Badges mit Alternativtexten versehen. Die vollständige Funktionsliste in eigene Dokumente und Resend-DNS-Hinweise in die Versandanleitung verschieben.
- docs: |Dokumentation| Für die Bereitstellungsanleitung und die Funktionsübersicht eigene Seitenleisten mit gemeinsamen Artikeln verwenden. Die bebilderten Anleitungen in kurze Schritte gliedern und Adressen getrennt von Benutzerkonten erklären. Für die Vorbereitung und Veröffentlichung eines GitHub-Releases denselben Commit verwenden.
- docs: |Dokumentation| Chinesische und englische Versionsübersichten sichtbar nach Themen gliedern. Der Agent verfasst die Telegram-Ankündigung und das Skript sendet den fertigen Text.
- docs: |Dokumentation| Die japanische, spanische, brasilianisch-portugiesische und deutsche Übersetzung prüfen, Sprachlinks korrigieren und betroffene Bereitstellungsbeispiele wiederherstellen.
- docs: |Dokumentation| Machen Sie Englisch die Standard-README- und Changelog-Dateien. Veröffentlichen Sie vollständige READMEs, Release-Historien und Deployment-Guides in sechs Sprachen, samt lokalisierten E-Mail-Screenshots und illustrierten Feature-Erklärungen.
- feat: |E-Mail-Analyse| Das ursprüngliche Körperformat wird in beiden WASM-Paketen als `bodyFormat` ausgegeben, ohne Anhänge, und die bestehende Körperausgabe bleibt erhalten.
- feat: |Postfach| Zeigt einen `Expired (Pending Deletion)`-Statusetikett in der Admin-Oberfläche `Mailbox Management -> Mailboxes` sowie in den Benutzer-Mailboxlisten für abgelaufene Postfächer an, die auf eine geplante oder manuelle Reinigung warten.
- refactor: |E-Mail-Analyse| Aufgreifen der Backend-Mail-Parsing in ein gemeinsames Modul, ohne das Parsingverhalten oder die WASM-Wahl zu ändern
- refactor: |Adresserfüllungszeitraum| Extrahieren gemeinsame Ablaufprüfungen, entfernen duplizierte Anfragen und Fallback-Wrapper, validieren die Formatierung und Zeitzone von `expiresAt` (eine gültige Zukunftsdatum vor 2100 UTC), entfernen `expires_at` aus Erstellungsantworten und fügen die Ablaufkolonne nur während der Versionumwandlung hinzu.
- docs: |Kontoeinstellungen| Die Sperre von Namen bei der Postfacherstellung von der Absendersperre für eingehende E-Mails unterscheiden und erklären, dass passende Nachrichten abgewiesen werden und nicht im Papierkorb landen (#983)
- docs: |Kontoeinstellungen| Den Menüpfad zur Absendersperrliste korrigieren und die KV-Voraussetzung beim Speichern sowie die Alternative `BLACK_LIST` dokumentieren.

## v1.14.0

### Neue Funktionen

- feat: |Postversand| Fügen Sie Regex-Filter für Adressen der Empfänger in die Versandregeln hinzu, um den internen Versand mit Übereinstimmung mit einer oder allen Bedingungen zu nutzen
- feat: |Postfach-Anmeldung| Beibehalten des Sitzungs-Token-Zugriffs mit Ablaufdaten, Verdeckung des alten Postfach-Zugangsdaten und Blockierung der alten Caching-Einstellungen im Passwort-basierten Modus, während die Caching-Entfernung beibehalten
- feat: |Postfachsitzungen| Erweitern der erneuerbaren 30-tägigen JWT-Generierung auf die Erstellung von Postfächern sowie den Zugang für autorisierte Benutzer, Administratoren und Telegram.
- feat: |Postfachsitzungen| Aktualisieren Sie nur die aktive Postfach-JWT bei der Erneuerung, indem Sie den bestehenden String-Cache beibehalten; abgelaufene historische Tokens erfordern einen Login; zeigen Sie die Login-Methode-Spalten oder -Tags nur dann an, wenn beide Token-Typen in der Liste erscheinen.
- feat: |Admin| Wechseln Sie zwischen Einzel- und Batch-Generierung, erstellen Sie Batches von bis zu 100 Postfächer mit zufälligen Namen und exportieren Sie deren Authentifizierungslinks als tabellenkartenfesten oder verlustfreien CSV-Format.
- feat: |Admin-Statistiken| Fügen Sie ein Dashboard hinzu mit Informationen zu E-Mails, Postfächern, Benutzern und Gesamtzahlen der gesendeten E-Mails, den Postfächern und Benutzeraktivitäten über 7 und 30 Tage sowie Trends auf Website-Ebene nach Datum.
- feat: |Postversand| Route-Übertragungsregeln intern durch konfigurierte Domains mit unabhängiger Empfangsbearbeitung, Extraktion und Benachrichtigungen – keine zweite Übertragung, nur eine automatische Antwort; optional kann das ursprüngliche Element am Ende gelöscht werden, während die globale Übertragung weiterhin ausschließlich extern verfügbar bleibt und ihr bestehendes Verhalten beibehält.
- feat: |Benutzer-System| Fügen Sie `DISABLE_USER_SYSTEM` hinzu, um die Benutzer-APIs zu blockieren, Benutzer-Admin-Token zu deaktivieren und Benutzerinterfaces zu verbergen.
- feat: |Postfachsitzungen| 30-Tage-JWTs beim Passwort-Anmelden, wenn der Passwort-Only-Modus aktiv ist, Validierung des Postfachzugriffs und Erneuerung über die unten angegebenen Einstellungen innerhalb von 7 Tagen
- feat: |Postfach-Anmeldung| Fügen Sie eine Login-Seite hinzu, die nur mit einem Passwort funktioniert und E-Mail-Passwörter erfordert; bewahren Sie die bestehenden Zugangsdaten, Login-Links, API-Zugang und die Lebensdauer der Legacy-JWT-Token bei.
- feat: |Postfach-Kennwort| Zeigen Sie im Klartext-Fenster des Zugangsdialogs ein QR-Code für den automatischen Anmelvorgang, um die Postfach auf dem Mobilgerät zu öffnen, mit einer Erinnerung, dass jeder, der den QR-Code hat, auf die Postfach zugreifen kann (Issue #1189)

### Fehlerbehebungen

- fix: |CI| Erhöhen Sie die Timeout-Zeit für das Unit-Test-Prozess von 5 auf 15 Minuten, um Zeit für die Installation von Abhängigkeiten zu gewähren
- fix: |Site-Authentifizierung| Fehlerbehandlung bei fehlerhaften oder nicht-string-Array `PASSWORDS`-Konfigurationen – gleichzeitig Beibehaltung des Verhaltens bei gültigen und leeren Konfigurationen
- fix: |CI| Warten Sie auf die Speicherung und testen Sie die Antworten in den Webhook-UI-Tests, um fehlerhafte Aussagen gegen fehlende oder veraltete Anfragen zu vermeiden
- fix: |Automatische Aktualisierung| Unterstützt eine optionale `UPSTREAM_SYNC_TOKEN`, um Workflow-Änderungen zu synchronisieren. Das Standard-Token bleibt erhalten, wenn es nicht gesetzt ist, und es wird angegeben, dass die Schreibrechte für die Inhalte erforderlich sind, um die Synchronisation durchzuführen.
- fix: |Inbox| Behalten Sie die aktuelle Nachricht bei und erstatten Sie die Seite sowie die Seitengröße wieder her, wenn die Paginierung fehlschlägt.
- fix: |Inbox| Zeigen nur den Erfolg der einfachen Inbox-aktualisierung, nachdem die Abrufung erfolgreich war
- fix: |E-Mail Leser| Sichern die E-Mail-Vorschauen von Shadow DOM, wenn entfernte Bilder erlaubt sind
- fix: |Gesundheitscheck| Gibt `OK` von `/health_check` zurück, wenn der Worker eine `ASSETS`-Bindung hat anstelle der Frontend-Seite, damit die Uptime-Monitore sie verwenden können.
- fix: |Adresse erstellen| Generierte Namen vor der Zeichenfilterung in Kleinbuchstaben umwandeln. So entfernt die Standardregel `[^a-z0-9]` nicht mehr den ersten Buchstaben jedes Namensteils und die Namen geraten weder unleserlich noch zu kurz.
- fix: |E-Mail Leser| Sandbox-Reguläre und Vollbild-IFrame-Vorschauen zur Blockierung von Skripten im E-Mail-Inhalt
- fix: |Geplanter Aufräumvorgang| Erkennen von Fehlern bei jeder eingebauten und benutzerdefinierten SQL-Entfernungsaufgabe, Protokollieren von Fehlern und fortfahren mit den nachfolgenden Aufgaben
- fix: |Header| Hinzufügen von horizontaler Abstände zum Telefon-Headers
- fix: |Inbox| Behalten Sie die fehlgeschlagenen Batch-Entfernungsauswahlbegriffe bei und zeigen Sie den Erfolg nur, wenn der Batch abgeschlossen wird
- fix: |E-Mail-Verarbeitung| Verwenden Sie die neu gespeicherte Zeilenzugehörigkeit für Metadaten-Updates und Telegram-Links, um falsche Zeilen-Updates oder Links zu vermeiden, wenn der Message-ID wiederholt oder fehlt.
- fix: |E-Mail Leser| Wiederherstellen der vererbten Anwendungsanpassungen in Shadow Mail und Verwendung der Browser-Standardfarben für normale Dokumente, während die Farben des Absenders erhalten bleiben
- fix: |Telegram| Vor dem Löschen eines Postfachs im Admin-Bereich die aktuelle Telegram-Verknüpfung und Push-Zuordnung entfernen. Dadurch wird der Platz freigegeben und alte Push-Zuordnungen bleiben bei einer Wiederherstellung entfernt. Schlägt die KV-Bereinigung fehl, bleibt das Postfach für einen erneuten Versuch bestehen. Schlägt das Löschen aus der Datenbank fehl, kann das Postfach ohne Telegram-Verknüpfung zurückbleiben.
- fix: |CI| Beheben Sie die Veröffentlichungspfade für WASM npm, damit lokale Tarballs nicht als GitHub-Repositories interpretiert werden.
- fix: |CI| Verwenden Sie die integrierten Tools der E2E-Image für Service-Proben, sodass die Build keine Ubuntu-Paket-Mirrors benötigt.
- fix: |CI| Verhindern von intermittierenden Fehlern bei der Testumgebung für die Reinigung von E-Mails, wenn sie eine zweite Grenze überschreitet
- fix: |CI| Warten Sie auf die Aktualisierung der Weiterleitungs Einstellungen nach der Speicherung, damit die Browsertests nicht intermittierend veraltete Einstellungen senden.
- fix: |E-Mail-Parser| Upgradieren der Abhängigkeiten des WASM-Parser, verwenden nur Rohwerte für strukturierte Header, erhalten den dekodierten Text-Headers bei gleichzeitiger Behebung der `header.From` Webhook-Filter und der Verlust des Senders nach Entfernung der Anhangsdatei
- fix: |E-Mail-Parser| Unterstützt die Semantik des first-header in postal-mime v4: Handhabt leere/fehlende „From“-Einträge bei der Fallback-Parseung und regeneriert MIME-Typ-/Kodierungs-Header, wenn Anhänge entfernt werden, um die gespeicherten Nachrichteninhalte zu erhalten.
- fix: |Telegram| Speichern separate dauerhafte interne Bindungstoken, erhalten historische abgelaufene Bindungen und erteilen E-Postfach-Credentials bei Zugriff, während interne Tokens an E-Postfach-APIs abgelehnt werden.
- fix: |Worker| Verarbeiten von unbekannten E-Mails, ungebundenen Adressen und leeren Adressen in begrenzten Batches, um D1-Timeout-Fehler bei großen Lasten zu vermeiden
- fix: |Benutzer| Binden den Button für die Bestätigung der Postfachübertragung an den bestehenden Anfrage-Loading-Zustand an und beheben die undefinierten Loading-Variable.

### Verbesserungen

- perf: |CI| Wiederbenutzen E2E-Bilder, planen Browser-Tests parallel, reduzieren Seitenladevorgänge, verbessern Wartezeiten und wiederholte Browseraktionen sowie beschleunigen die Installation des WASM-Tools
- docs: |Dokumentation| Fügen Sie Anleitungen zu den Anmeldepunkten für Postfach, User Center und Admin Console hinzu; listen Sie den erforderlichen Zustand und den Standardverhalten jeder Worker-Variable auf; erklären Sie die benutzerdefinierten Rollen; vergleichen Sie die Versandkanäle; und aktualisieren Sie die Schritte zur Kompatibilität mit Node.js entsprechend der Kompatibilitätsdatum
- perf: |Datenbank| Upgradieren Sie das Schema auf `v0.0.10` mit einem abdeckenden Index für die Entfernung von unbekannten E-Mails und einem auf Ausdrücken basierenden kompositen Index für die Entfernung von Domains; vergleichen Sie die Haupt-, Neben- und Patchniveaus numerisch, um Fehler bei zwei-stelligen Versionen sowie Downgrades durch Version-Marker zu vermeiden.
- docs: |Benutzer| Dokumentation der Postfach-Bindung, der Abruf der Credentials einer gebundenen Postfach sowie der Entbindung-APIs mit doppelter Authentifizierung-Anforderungen und Anforderungsbeispielen

- perf: |CI| Organisieren Sie Testpakete und führen Sie eine spezielle Webhook-UI-Gruppe zusammen mit der API, anderen Browsertests und SMTP/IMAP durch, wobei nur die erforderlichen Dienste jeder Gruppe, separate Unit-/WASM-Tests und eine Gesamtschau ausgeführt werden.

## v1.13.0

### Neue Funktionen

- feat: |Webhook| Fügen Sie E-Mail-Filter mit Bedingungs-/AND-/OR-/NOT-Knoten hinzu, Nesting, String- und Native-Regex-Matchings, visuelle/JSON-Editierung und Regelprüfung; bewahren Sie alle ursprünglichen From-Header auf, während gleichzeitig Anhänge entfernt werden, wenn From fehlt oder ungültig ist (Issue #1155)
- feat: |Benutzer| Suche nach gesperrten Postfächern nach E-Mail-Adresse in der Adressverwaltung mit präziser Seitenanzeige (Issue #1156)
- feat: |AI Extraktion| Fügen Sie `AI_EXTRACT_MODE` hinzu, um explizit nur lokale Regeln (`local`) oder die Workers AI (`ai`) zu verwenden; wenn nicht gesetzt, gelten standardmäßig lokale Regeln, sodass der E-Mailinhalt niemals an die AI gesendet wird. **Upgraderat**: Deployments, die auf die Verbindung mit der Workers AI angewiesen waren, um die AI-Extraktion zu ermöglichen, müssen ausdrücklich `AI_EXTRACT_MODE = "ai"` setzen.

### Fehlerbehebungen

- fix: |E-Mail| SMTP-Umschlagabsender und alle E-Mail-Adressen im From-Header gegen die Absendersperrliste prüfen. Adressen einzeln verarbeiten, damit Fehler bei der Textverarbeitung oder mehrere From-Adressen die Prüfung nicht umgehen. Die Prüfung des Umschlagabsenders bleibt bei Fehlern der Adressanalyse aktiv.
- fix: |AI Extraktion| Im `ai`-Modus überspringt die Adressen-Allowlist jetzt nur den Workers-AI-Aufruf und greift anschließend wieder auf die lokale Verifizierungscode-Extraktion zurück.
- fix: |Telegram| Wenn der Textkörper leer ist, zurück auf die HTML-zu-Text-Konvertierung – dadurch werden die „Parse-Fehler“-Meldungen in Telegram-Notifizierungen vermieden.

### Verbesserungen

- feat: |AI Extraktion| Verbessern Sie lokale Verifizierungscode-Regeln: Lesen Sie auch die E-Mail-Betreff; Unterstützungscodes vor Schlüsselwörtern (z. B. `116352（动态验证码）`, `ABC123 is your code`), `G-123456`-Präfixen, gruppierte / beabstandete / Null-Breite-Split / Vollbreite-Codes sowie russische, spanische, portugiesische, französische, italienische, türkische und hebräische Schlüsselwörter; lehnen Sie Zahlen ab, die länger als 8-Ziffern, Dezimalstellen und Beträge, Zeiten, Ziffern in URLs und E-Mail-Adressen sind, Tracking / Bestell- / Gutscheincodes und Buchstaben-only-Wörter; akzeptieren Sie nur Keyword-lose Nummern in strengeren Positionen; gebundene Eingabelänge und entfernen Sie regex Backtracking-Risiken
- feat: |Frontend| Eineheitlich machen Sie den Desktop- und Mobil-Mailzusammenfassungen durch auffällige Themen, vollständige Absenderidentitäten und Voransichten des Inhalts; verwenden Sie themenverantwortliche Lesebutton und Badges für Anzahl der Anhänge, fügen Sie tastenbasiert zugängliche Aktionen und ein Dialogfeld für E-Mail-Details hinzu.

## v1.12.0

### Neue Funktionen

- feat: |Webhook| Unterstützt zufällige oder vorgegebene E-Mail-IDs im Testdialog mit Validierung des Anfrage-Bodys, Überprüfung der Eigentumsrechte an den Postfächern, vorhandenen UI-Sprachen sowie chinesischen/englischen Fehlern
- feat: |Webhook| Unterstützt signierte Anhänger-URLs ohne S3, einfache URLs und Markdown-Linklisten – dabei sind die Signatur ohne Anfangsbuchstabe an die eingefügte E-Mail sowie die ursprünglichen Downloadnamen gebunden; die Anhänger-Download sind verweigert, wenn der Webhook deaktiviert ist (Issue #1142)
- feat: |Worker| Fügen Sie `DISABLE_ADDRESS_UPDATED_AT` hinzu, um die individuelle und allgemeine Adressaktivität, die „keep-alive“-Aktualisierungen sowie die integrierte manuelle/zeitgesteuerte Reinigung von inaktiven Adressen zu deaktivieren und die D1-Schreiben zu reduzieren.
- feat: |Frontend| Fügen Sie die `VITE_DEFAULT_LANG`-Build-Variable hinzu und unterstützen Sie die Übernehmen von Frontend-Einstellungen durch Laufzeitkonfiguration in `index.html`.
- feat: |Einlösecodes| Hinzufügen von Rollen, Verwertung von Senden-Kredit und Custom-Postfach mit Admin-Verwaltung, Konkurrenzschutz und Formvalidierung
- feat: |E-Mail| Fügen Sie einen optionalen Lesen/Unlesen-Zustand hinzu mit Klick-lesen und manueller Zustandsumschaltung
- feat: |Admin| Fügen Sie Details zur Speicherkapazität von D1 zur Datenbankseite hinzu, mit einer persistenten Auswahl der kostenlosen und bezahlten Workers-Plan sowie einer Vergleichstabelle zwischen der aktuellen Datenbankgröße und der Kapazitätsgrenze.
- feat: |Admin| Fügen Sie die Möglichkeit zur einfachen Generierung eines zufälligen E-Mail-Namens zur Adresserstellungseite hinzu (Issue #1126)
- feat: |Admin API| Fügen Sie `ADMIN_API_IP_WHITELIST` hinzu, um alle Admin-Endpunkte nach Quell-IP zu beschränken
- feat: |Benutzer| Fügen Sie der Benutzerzentrale die E-Mail-Bearbeitung, die Filterung von versendeten Elementen im Inbox-Stil nach festgelegten Adressen sowie das Dialogfeld für gemeinsame Adress- und Zugangsdaten hinzu. Dies wird durch die User JWT-APIs für Adresskonfigurationen, Sendenzuganganfragen, Versendungen und die Verwaltung versendeter Elemente unterstützt.

### Fehlerbehebungen

- fix: |Postfach-Authentifizierung| Veraltete Postfach-Zugangsdaten dürfen keinen Zugriff erhalten. Unberechtigte Telegram-Verknüpfungen entfernen, unwirksame Verknüpfungen reparieren und Zugangsdaten in versendeten E-Mails schützen. Fehler bei der Anmeldung für Website und Admin-Bereich unterscheiden und E2E-Testendpunkte aus Produktions-Builds entfernen.
- fix: |Frontend| Entfernen Sie die nicht unterstützten Attribute `data-onload` und `data-onerror` aus dem AdSense-Skript
- fix: |Admin| Vermeiden Sie es, das Admin-Passwort-Dialogfeld kurz anzuzeigen, bevor die Zugriffseinstellungen geladen sind
- fix: |Admin| Beheben, dass sekundäre Tabellen gelegentlich ihren aktiven Element verlieren, Inhalte verstecken und nach dem Wechsel der primären Tabellen ein Abstand im Indikator bleibt
- fix: |E-Mail-Versand| Verwenden Sie eine konsistente Reihenfolge der Adresse/Namenfelder und richten Sie den leeren Inhalt-Editor-Caret mit seinem Platzhalter aus
- fix: |Benutzer: E-Mail senden| Anwendung von rollenbasierter unbegrenzter Versand an User-Adress-APIs

### Verbesserungen

- fix: |Frontend| Eineheitlich die Terminologie für Core-Postfach, E-Mail-Adresse, Benutzerkonto und Admin-Console verwenden und die fehlenden zusätzlichen-Locale-Strings für den Mailstatus und Remote-Bilder ergänzen (Issue #1129)
- feat: |E-Mail-Versand| Verbessern Sie die Informationshierarchie und das reaktive Layout der Benutzer- und Admin-Composern, mit einer Inhaltsformat-Toolbar, einem Entwurfsstatus, einem unteren Senden-Aktionenbereich und einer isolierten HTML-Vorschau.

### Tests

- test: |E2E| Deckt den D1-Datenbankgrößen-Response, die Konfigurationsschlüssel-Isolation sowie die Dauerhaftigkeit der Datenbankseitenplanauswahl bei Neuladungen ab
- fix: |E2E| Umfassende Bearbeitung des Entwurfs, Wechsel der Inhaltsformate und HTML-Vorschau im Send-Mail-Komponator
- fix: |E2E| Adress-verantwortung, Guthabenabzug, Versand und Operationen mit versendeten Artikeln über die User JWT API, sowie Anzeige der Benutzerzentrale-Credentials, Wechsel des Absenders und Filterung von versendeten Artikeln nach Adresse

## v1.11.0

### Neue Funktionen

- feat: |Frontend| Hinzufügen von Modiauswahl für Normal, Zufällig und Custom unter dem Bereich random-subdomain (Issue #1108)

### Fehlerbehebungen

- fix: |Frontend| Umbenennen der Postfacheinstellungen und Löschvorgänge als E-Mail-Adresseoperationen, und klären, dass die Versandberechtigung und der Balancergebnis unabhängig für die aktuelle E-Mail-Adresse verwaltet werden.

### Verbesserungen

- docs: |E-Mail-Versand| Dokumentieren Sie die Unterschiede zwischen Benutzerkonten, E-Mail-Adressen und Senderechte, einschließlich der Art und Weise, wie eine Genehmigung für die aktuell ausgewählte Adresse beantragt wird.

- fix: |Worker| Die Adress-aktivitäten werden täglich nur einmal geschrieben, sodass die Benutzeranpassungen und der Zugang zur Postfach nicht wiederholt aktive Adressen aktualisieren – dadurch werden die D1-Schreiben reduziert (Issue #1103).

- feat: |Benutzer| Fügen Sie eine Serverseitige Paginierung für gebundene Adressen hinzu, wobei die Gesamtzahlen nur auf der ersten Seite abgerufen werden; überprüfen Sie die Eigentumsrechte an der Benutzer-E-Mail-Liste mit einem JOIN und löschen Sie das Eigentum mit `EXISTS` anstatt alle gebundenen Adressen für große Benutzer zu laden (Issue #1103)

- feat: |Worker| Verarbeitung von E-Mails, gesendeten Nachrichten und Reinigung von Adressen basierend auf Erstellung/aktivitäten in Standardmäßig 3000-Batch-Größen, konfigurierbar über `CLEANUP_BATCH_SIZE` bis 5000 – dadurch werden die Scans und Löschungen pro Ausführung reduziert (Issue #1103)

### Tests

- fix: |E2E| Fügen Sie eine Regressionabdeckung hinzu, damit die Benutzeranpassungen die Zeitenstempel der aktuellen Adressaktivitäten nicht überschreiben.
- fix: |E2E| Begrenzungen bei der Reinigung der Umschläge, Fortsetzung bei nachfolgenden Ausführungen, Erhaltung der aktuellen Daten sowie Reinigung von Adressbezogenen Daten

## v1.10.0

### Neue Funktionen

- feat: |Admin| Fügen Sie `GET /admin/mails/:id` hinzu, damit Administratoren einzelne E-Mails anhand der ID über alle Postfächer abrufen können, inklusive Unterstützung für gzip-kompresierten Speicher (Issue #1096).
- feat: |Frontend| Fügen Sie eine Schalterfunktion „Vollbreit Postfachlisteansicht“ in den Anzeigeeinstellungen hinzu. Wenn aktiviert, zeigt das Postfach standardmäßig eine vollbreite Liste der Themen und Voransichten des Inhalts an; beim Klicken auf eine E-Mail wird diese in eine zweiteilige Ansicht ausgedehnt, beim erneuten Klicken auf dieselbe E-Mail kehrt man zur Listeansicht zurück; im Mehrwahlmodus aktualisiert das Klicken auf eine E-Mail sowohl den markierten Zustand als auch die Voransicht auf der rechten Seite, während die Zusammenfassung derselben E-Mail deaktiviert bleibt – die geteilte Breite folgt weiterhin der Einstellung „Breite der linken Liste in der zweigeschachtelten Postfachansicht“. Standardmäßig aus, wodurch das ursprüngliche zweiteilige Verhalten beibehalten wird
- feat: |Frontend| Fügen Sie „Körpervoransichtenlinien“ in die Erscheinungsweise-Einstellungen für den vollbreiten Postfach-Listeansicht hinzu, sodass Sie während des Betriebs die Körpervoransicht einstellen können. Standardmäßig sind 2 Linien vorgesehen, und 0 deaktiviert die Voransichten.
- feat: |Frontend| Fügen Sie eine Schalterfunktion „Automatisch laden von externen Bildern im E-Mail-Inhalt“ in den Erscheinungsweise-Einstellungen hinzu. Wenn deaktiviert, wird der E-Mail-Inhalt (einschließlich der Vollbildansicht) durch DOMPurify und eine Erlaubnisliste-Regelung verarbeitet: Nur Referenzen, die *beweisen* können, dass sie lokale sind, werden behalten (`cid:`, `data:image/`, `blob:` und relative Pfade desselben Origin), alles andere wird blockiert. Elemente, die selbstständig geladen werden oder die Art und Weise, wie relative URLs verarbeitet werden, verändern – `base`, `meta`, `script`, `link`, `iframe`, `object`, `embed`, `noscript` – werden in diesem Modus entfernt, während `<style>` beibehalten wird und remote `url()`, `image-set()` sowie `@import`-Referenzen ersetzt werden. Ein Banner über dem Inhalt meldet, wie viele Ressourcen blockiert wurden, und lädt diese nach Bedarf für diese E-Mail; standardmäßig auf „on“, sodass das vorherige Verhalten beibehalten wird (Issue #1073)

### Fehlerbehebungen

- fix: |Frontend| Behalten Sie die externen Navigationslinks auf den `<a>`- und `<area>`-Elementen bei, wenn die automatische Ladevorgänge für Remote-Bilder deaktiviert sind, und blockieren Sie die Remote-CSS-Ressourcen, die hinter entfernbaren Funktionen- oder at-rule-Namen versteckt sind.
- fix: |Frontend| Sichern HTML-Berichte sowohl auf der „About“-Seite als auch in den Startup-Notifikationen durch einen gemeinsamen DOMPurify-Helfer, um auslöschbare Tags oder Event-Attributen in `ANNOUNCEMENT` zu verhindern, die eine XSS verursachen könnten.
- fix: |Worker| Aufeinander abgestimmt mit Authentifizierungsstandards für unnötige E-Mails: SPF, DKIM und DMARC `none` sowie SPF/DKIM `neutral` gelten als nicht vorhanden, und unregistrierte Ergebnisse sowie ununterstützte Methode-Versionen werden ignoriert; `JUNK_MAIL_FORCE_PASS_LIST` erfordert weiterhin eine explizit unterstützte `pass`-Option.
- fix: |Admin| Wenn eine Adresse im Admin-Panel gelöscht wird, müssen die damit verbundenen E-Mails, Absenderdaten, Sendbox- und Auto-Reply-Einträge vor dem Löschen der Adresszeile selbst entfernt werden. Früher wurde die Adresszeile zuerst gelöscht, sodass die nach Namen abgeleiteten Subfragen nichts ergaben und die E-Mails im Database als „Orphaned“ zurückblieben.
- fix: |AI Extraktion| Stärken Sie den Prompt, um die ursprünglichen Link-Domains aus der E-Mail zu bewahren und kleine Modelle daran zu hindern, die Verifizierungs-Link-Domains neu zu schreiben (Issue #1072)
- fix: |AI Extraktion| In den HTML-basierten E-Mail-Inhalten werden vor der Versendung an Workers AI komprimierter, lesbarer Text umgewandelt, um zu verhindern, dass lange Vorlagen Verifizierungscodes über die 4000-Charakter-Begrenzung hinaus senden.
- fix: |Frontend| Hinzufügen von Puffer am mobilen Headerseite, damit der Titel und der Menüknopf nicht mehr zu nahe am Bildschirmrand stehen
- fix: |IMAP Proxy| Beheben des IMAP `STORE`-Features, das die E-Mails nicht tatsächlich als gelesen markiert: Die Nachrichten werden nicht mehr fest auf `\Seen` gesetzt, und die Änderungen der `SimpleMailbox`-Flag werden nun in einer lokalen SQLite-Datei gespeichert (neue `imap_flag_db_path`-Einstellung), sodass der gelesene/ungelesene Zustand nach einer Abbrüchung und Wiederanbindung des Clients (z. B. Thunderbird-Polling) erhalten bleibt – anstatt bei jeder neuen Verbindung wiederhergestellt zu werden (Issue #1074).
- fix: |IMAP Proxy| Beheben Sie den Fehler, durch den `SEARCH UNSEEN` alle Nachrichten zurückgab: `SimpleMailbox.search()` berechnet nun `SEEN`/`UNSEEN`/`FLAGGED`/`DELETED`/`ANSWERED`/`DRAFT` sowie deren Negationen gegenüber den gespeicherten Flaggen und kombiniert mehrere Schlüssel mit AND; Schlüssel für die Suche, die nicht berechnet werden können, behalten das vorherige Verhalten bei – alle Ergebnisse zu finden.
- fix: |IMAP Proxy| Beheben, dass die Abrufe nie die E-Mail als gelesen markieren: Die Abrufe `BODY[...]`, `RFC822` und `RFC822.TEXT` setzen jetzt `\Seen` gemäß RFC 3501, während die Abrufe `BODY.PEEK[...]`, `RFC822.HEADER` und nur Metadaten-Abrufe (z. B. `FLAGS`) das nicht tun.

### Tests

- test: |Worker| Fügen Sie Regressionstests für junk_mail_policy hinzu (Issue #1084): Ergebnisse `none`/`neutral` für SPF/DKIM/DMARC werden als fehlende Methode behandelt, explizite `fail`-Ergebnisse werden weiterhin abgelehnt, und `JUNK_MAIL_FORCE_PASS_LIST` akzeptiert nur explizit `pass`.

### Verbesserungen

- docs: |README| Fügen Sie einen vollständigen japanischen README und japanische Navigationslinks zum chinesischen und englischen README hinzu.
- feat: |Frontend| Reduzieren Sie den Mindestwert für „Breite der linken Liste in der zweikolumnigen Posteingangansicht“ von 0,25 auf 0, sodass der linken Listeneinstellung vollständig zusammengefaltet werden kann und eine Markierung bei 0 hinzugefügt wird; gilt für beide zweikolumnigen Ansichten des Posteingangs und des Sendekastens, und klärt die Beschriftung der Erscheinungsweise, damit klar ist, dass der Wert die Breite der linken Postliste steuert.

## v1.9.0

### Neue Funktionen

- feat: |AI Extraktion| Wenn keine Bindung von Workers AI konfiguriert ist, kehrt der integrierte Regex-Überprüfungs-Extraktor zurück (Englisch / Chinesisch / Japanisch / Koreanisch, mit Ablehnung von Datumselementen in Form von `YYYYMMDD`), sodass selbsthostete Deploymenten ohne Workers AI weiterhin Codes in Telegram-Pushs und Webhooks anzeigen.
- feat: |Telegram| Zeigen der AI-Extraktionergebnisse in Telegram-Nachrichtenbenachrichtigungen und den Historieansichten von `/mails`, einschließlich Verifizierungscodes, Authentifizierungslinks, Dienstlinks und Abonnementlinks
- feat: |Webhook| Unterstützt Platzhalter für AI-Extraktion in E-Mail-Webhook-Templates, einschließlich `aiExtractType`, `aiExtractResult` und `aiExtractResultText`.
- feat: |Frontend| Fügen Sie `DISABLE_SHOW_GITHUB_FOR_USER` hinzu, um die Eintragung „Header GitHub/version“ für normale Benutzer zu verbergen, während sie für Admin-Benutzer sichtbar bleibt (Issue #1041)
- feat: |Frontend| Erweitern Sie das Postfach-Zugangsdatendialog um „Postfach-Zugangsdaten & Verbindungsmethoden“ und verwenden Sie es sowohl für normale Benutzer als auch für von Administratoren erstellte Adressen; Unterstützung für die Anzeige von AI-Agent-Zugriff über `ENABLE_AGENT_EMAIL_INFO` sowie für SMTP/IMAP-Kliente Einstellungen über `SMTP_IMAP_PROXY_CONFIG`.
- docs: |Zufälliger Subdomänenname| Klären Sie im „Use Random Subdomain“-Frontend-Tip sowie in den Dokumenten zu `subdomain` / `worker-vars` (zh & en), dass das Empfangen von E-Mails an `name@<random>.abc.com` eine Wildcard `*` MX-Eintragung unter dem Basisdomänen-DNS erfordert, da Cloudflare Email Routing die Oberkonfiguration nicht auf Subdomains überträgt (Issue #1035).

### Fehlerbehebungen

- fix: |Admin| Hächen Sie die Passwörter im Frontend vor den Admin-Reset-Anfragen und lassen Sie das Backend nur die Hash-Dateien akzeptieren und speichern, anstatt den Plaintext.
- fix: |Adresse| Stoppen die Rückgabe der gespeicherten Adress-Passwort-Hashes aus den APIs der Admin-Adressliste und der Benutzer-bindeten-Adressliste, um sensible Daten nicht offenzulegen
- fix: |Adresse| Normalisieren Sie den Leerraum und die Groß-/Kleinschreibung für konfigurierte Domains, Domains der eingehenden Empfänger sowie Präfixe in `DOMAINS`, `DEFAULT_DOMAINS`, `USER_ROLES.domains`, zufälligen Subdomains, Weiterleitungsregeln, SMTP und `SEND_MAIL`-Domain-Matching. Bewahren Sie die allgemeinen Weiterleitungsregeln für leere Domains bei und klären Sie, dass leere `DEFAULT_DOMAINS`/Rolldomains auf `DOMAINS` zurückfallen, um Fehler durch gemischte Groß-/Kleinschreibung oder eingehende Empfänger-Domains zu vermeiden (Issue #926).
- fix: |AI Extraktion| Wechseln Sie das Standard-Workers AI-Modell für die Erkennung von AI-E-Mails auf das `@cf/meta/llama-3.1-8b-instruct-fast`, das mit dem JSON-Mode kompatibel ist und nicht deprimiert wurde, und dokumentieren Sie die Kompatibilitätshinweise für die strukturierte Ausgabe für `@cf/zai-org/glm-4.7-flash` (Issue #1029).
- fix: |CI| Upgraden von GitHub Actions und e2e Docker-Images auf Node.js 24, um die Anforderungen des Wrangler 4.90.0-Runtimes zu erfüllen.
- fix: |Frontend| Verhindern Sie, dass iOS Safari die Seite automatisch zoomen lässt, wenn mobile Formularsteuerungen mit kleinen Schriftgrößen verwendet werden

### Verbesserungen

## v1.8.0

### Neue Funktionen

- feat: |Frontend| Hinzufügen von sechs-Sprachigen Frontend-Unterstützung (`zh` / `en` / `es` / `pt-BR` / `ja` / `de`), `zh` bleibt als Standard-Lokalisierung; Routen ohne Lokalisierungs-Suffix (z. B. `/` und `/user`) werden standardmäßig auf Chinesisch angezeigt, während die Browsersprache weiterhin als gespeicherte Einstellung erhalten bleibt. Explicit locale-Switches werden gespeichert, und die aktuelle Route, die Query-String sowie die kanonische locale-URL bleiben während des Wechsels synchron.
- feat: |API| Fügen Sie Serverseitige Endpunkte für das Parsen von E-Mails `/api/parsed_mails` und `/api/parsed_mail/:id` hinzu, die die Metadaten `sender` / `subject` / `text` / `html` / `attachments` direkt zurückgeben (wiederholt `commonParseMail`), sodass AI-Agenten keine Clientseitigen MIME-Parser mehr benötigen.
- feat: |Fähigkeit| Bündeln Sie die Leserichtlinienfähige Fähigkeit `cf-temp-mail-agent-mail` (`skills/cf-temp-mail-agent-mail/`) so, dass AI-Agenten wie OpenClaw / Codex / Cursor eine Postfachverwaltung mit einem von dem Benutzer bereitgestellten Address-JWT + API-Base-URL verwenden können – E-Mails anzeigen, Verifizierungscodes abrufen usw. – indem sie die Turnstile-Hürde, die für die Erstellung einer Postfachverwaltung erforderlich ist, umgehen. Installieren mit `npx degit dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail`
- docs: |Dokumentation| Fügen Sie die Dokumentation „AI Agent Postfach Usage“ (`guide/feature/agent-email`) hinzu, die die `parsed_mail` API sowie einen lokalen Fallback-weg mit `mail-parser-wasm` + `postal-mime` (der das Frontend widerspiegelt) bei nicht verfügbaren Parsing-Endpunkten behandelt.
- docs: |Dokumentation| Erkläre im Anfang von `quick-start`, `worker-vars` und `email-routing` (zh + en) explizit, dass die Cloudflare Email Routing-Einstellung vor der Installation mit den email DNS-Records aktiviert werden muss, die Catch-all-Regel nach der Installation des Workers festgelegt werden muss und Subdomains das Email-Routing des Parent-Domains nicht übernehmen – sodass Nutzer nicht mehr ohne eine nutzbare Domain starten können und letztendlich keine E-Mails erhalten (Issue #1004).
- docs: |Fehler bei der Bereitstellung| Verbessern Sie die Dokumentation zu aktuellen UI-Deployment- und Upgradeschwierigkeiten: Dokumentieren Sie `nodejs_compat`, die erforderliche Großbuchstaben-basierte `DB` D1-Bindung, die Überprüfung von `/open_api/settings`, die Eingabe der Backend-API-URL, die von Cloudflare-Sicherheitsherausforderungen verursachten `Network Error`, die Größenbegrenzungen von D1 und die Reinigung von Cron Trigger, die GitHub OAuth-Publikums-E-Mail-Anforderungen, den Unterschied zwischen Admin-Passwörtern und Benutzerkonten sowie den `enableRandomSubdomain` API-Flag; verschieben Sie das Help/FAQ-Menü direkt nach der Core Configuration, damit es leichter zu finden ist.
- docs: |Dokumentation| Beschreiben Sie, wie der Fall „Adresse bereits existiert“ behandelt werden soll, wenn eine alte Postfachadresse neu erstellt wird, und klären Sie das GitHub Actions-Werkzeugwerk für automatische Updates mit Page Functions, die Backend-Anfragen weiterleiten (Issues #947 #654).
- docs: |OAuth2| Dokumentieren die Konfiguration des privaten-Email-Logins auf GitHub unter Verwendung von `https://api.github.com/user/emails`, einem JSONPath-E-Mail-Feld und dem `user:email`-Scope, um die Haupt-E-Mail zu lesen (Issue #655)

### Fehlerbehebungen

- fix: |Frontend| Niedrige Breite des Adressverwaltungsmodals und horizontale Scrollbar für Adresstabellen innerhalb des Modals, um die multiadressierten Listen nicht zu verlängern und den Dialog zu verhindern
- fix: |Frontend| Beheben Sie die Frontend-Einstellungen von Bootstrap, die einen `undefined`-Fehler auslöst, wenn `/open_api/settings` kein `domains`-Array zurückgibt, indem Sie das Feld vor der Mapping vorverarbeiten, indem es in einen leeren Array umgewandelt wird.
- fix: |Frontend| Beheben Sie jeden API-Aufruf, der clientseitig mit `Invalid character in header content ["Authorization"]` abstürzt, wenn veraltete LocalStorage-Anmeldeinformationen (`jwt`/`auth`/`adminAuth`/`userJwt`/`access_token`) leer sind, die literale Zeichenfolge `"undefined"` oder ein verirrtes Newline- oder anderes Steuerzeichen enthalten (Ausgabe #1000). Fügt die Hilfsfunktionen `safeHeaderValue` / `safeBearerHeader` hinzu, die jeden Authentifizierungs-Header gegen RFC 7230 überprüfen und den Header vollständig weglassen, wenn er unsicher ist – sodass der Worker einen sauberen 401 zurückgibt anstatt dass die Anfrage von axios/undici abgelehnt wird.
- fix: |Frontend| Beseitigen Sie das mehrsprachige Header auf mobilen Geräten, indem Sie nur den Menüknopf in der oberen Bar belassen und die Sprach-/Version-Aktionen in den Schubladen platzieren, um horizontale Überfüllung oder Überlauf zu vermeiden.

### Verbesserungen

- refactor: |Worker| Teilen Sie `mails_api/index.ts` und `admin_api/index.ts` auf, sodass die Index-Dateien nur die Routen verknüpfen. Die Geschäftslogik wurde in dedizierte `*_api.ts`-Dateien verlegt (`mails_crud.ts` / `new_address.ts` / `parsed_mail_api.ts` / `address_api.ts` / `address_sender_api.ts` / `sendbox_api.ts` / `statistics_api.ts` / `account_settings_api.ts`). Wege und Verhalten unverändert

## v1.7.0

### Inkompatible Änderungen

- breaking: |E-Mail senden| Die Semantik von `SEND_MAIL` wurde von einer kompatibilitätsorientierten Vorgehensweise mit nur verifizierten Adressen zu einem normalen Fallback-Sendkanal geändert. Wenn eine Instanz bereits `SEND_MAIL` bindet und keine Resend/SMTP-Konfiguration hat, werden Empfänger außerhalb der `verifiedAddressList` nach der Aktualisierung ebenfalls über die Cloudflare-Bindung gesendet. Dadurch ändert sich das Laufzeitverhalten und die Kostenverlagerung.

### Neue Funktionen

- feat: |E-Mail senden| Empfehlen Sie die Cloudflare `send_email`-Bindung als Standard-Sendkanal. Domains, die in den Email-Routing ohne Resend/SMTP aufgenommen wurden, verwenden nun automatisch die Bindung, um an beliebige Adressen zu senden (Workers Paid beinhaltet 3.000 Nachrichten pro Monat, $0,35 pro 1.000 über). Bestehende `verifiedAddressList` / Resend / SMTP-Konfigurationen bleiben vollständig kompatibel (#964)

### Fehlerbehebungen

- fix: |E-Mail-Versand| Automatisch initialisiert der Standard-Send-Balancie für Adressen, die noch keine Zeile `address_sender` haben, wenn `DEFAULT_SEND_BALANCE > 0`, beim ersten Lesen der Send-Einstellungen oder beim API-Aufruf zur Sendung (`ON CONFLICT DO NOTHING`). Bestehende Zeilen – einschließlich solcher, die von der Verwaltung deaktiviert oder bearbeitet wurden – werden durch den Laufzeitpfad niemals überschrieben, sodass Benutzer nicht mehr manuell die Berechtigung zum Senden anfordern müssen (#925 #985)
- fix: |Benutzerpostfach| Beheben eines Problems, bei dem der Benutzerzentrum weiterhin Löschvorgänge anzeigte und E-Mails noch über `/user_api/mails/:id` gelöscht werden konnten, wenn `ENABLE_USER_DELETE_EMAIL` deaktiviert war (#978)
- fix: |Adresse| Kleinbuchstaben konfigurierte Präfixe beim Erstellen von Adressen, um die Erzeugung von gemischten Postfachnamen zu vermeiden; vorhandene Daten müssen vom Benutzer manuell in Kleinbuchstaben migriert werden (#930)

### Verbesserungen

## v1.6.0

### Neue Funktionen

- feat: |Admin| Fügen Sie **IP Whitelist (strenger Modus)** zu den IP-Blacklist-Einstellungen hinzu: Wenn aktiviert, können NUR die auf der Whitelist enthaltenen IPs APIs mit Ratebeschränkung nutzen (Adresse erstellen, E-Mail senden, externe E-Mail senden, Benutzerregistrierung, Code verifizieren); alle anderen IPs werden abgelehnt (#920)
- feat: |Adresse| Unterstützung, um die maximale Anzahl der Adressen auf `0` zu setzen, um unbegrenzte Erweiterung zu ermöglichen (#968)

### Fehlerbehebungen

- fix: |Admin| Fix `D1_ERROR: LIKE or GLOB pattern too complex` auf `/admin/address` und `/admin/users` bei der Suche nach voller E-Mail-Adresse (Abfragelänge drückt das LIKE-Muster über D1 50-Byte-Limit). Lange Abfragen verwenden jetzt `instr()`, um die Obergrenze für die Länge des LIKE-Musterns (#956) zu umgehen.

### Verbesserungen

- docs: |Mail senden API| Klären die Unterschiede bei der Authentifizierung zwischen `/api/send_mail` und `/external/api/send_mail`, fügen Erklärung zum Konzept „Address JWT“ hinzu (#922)
- docs: |Worker-Umgebungsvariablen| Hinzufügen von Anleitungen zur Generierung von `JWT_SECRET` (`openssl rand -hex 32`) (#932)
- docs: |CLI-Deployment| Hinzufügen einer Anleitung zur Verwendung für die Konfiguration des benutzerdefinierten Domains `routes` (#932)
- docs: |Admin API| Fügen Sie das Feld `address_id` zur Dokumentation der Antwort von `/admin/new_address` hinzu (#912)
- docs: |Admin| Dokumentation der Funktion zur Sortierung der Kontenliste (#918)
- docs: |Seiten Deployment| Fügen Sie Anleitungen für den SPA-Modus hinzu, um 404-Fehler beim Neustarten oder direkten Zugriff auf Unterpfade zu vermeiden (#813)
- docs: |Sidebar| Umstrukturieren der Dokumentationsseite in Gruppen „Kernkonfiguration“, „Benachrichtigungen & Integrationen“, „Fortgeschrittene Funktionen“ und „Admin-Konsole“
- docs: |Häufige Fragen| Erweitern Sie die FAQ erheblich um SPA 404, senden Sie den Saldo, SMTP_CONFIG, den Login des E-Mail-Clients und mehr (#919, #925, #839, #715, #921, #609)
- docs: |E-Mail Versenden| Verbessern Sie die Referenz zum Feld SMTP_CONFIG und die Beispiele für mehrere Domains, fügen Sie die Dokumentation zum Sendungsausgleichmechanismus hinzu.
- docs: |E-Mail-Routing| Bitte beachten Sie, dass Subdomains die E-Mail-Routing-Einstellung separat aktivieren müssen; die Aktivierung nur auf dem Apex-Domain reicht nicht für Subdomains aus (#969)

## v1.5.0

### Neue Funktionen

- feat: |Admin| Die Liste der Admin-Konten unterstützt jetzt die Sortierung nach Spalten (ID, Name, Erstellungsdatum, Aktualisierungsdatum, Anzahl der E-Mails, Anzahl der Versendungen), die automatisch die Paginierung auf Seite 1 (#918) zurücksetzt.
- feat: |Admin API| Der Endpunkt `/admin/new_address` gibt nun das Feld `address_id` zurück, um eine zusätzliche Abfrage nach der Adresserstellung zu vermeiden (#912)
- feat: |Adresse erstellen| Fügen Sie den Schalter `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` und einen Schalter im Admin-Panel für die basierende Subdomain-Matchung in den create-address-APIs hinzu; wenn aktiviert, kann `foo.example.com` die Basisdomain `example.com` erfassen.
- feat: |Automatische Antworten| Fügen Sie eine Regex-Match-Unterstützung für den Sender-Filter hinzu, verwendet mit der `/pattern/`-Syntax (z. B. `/@example\.com$/`), die mit vordefinierten Präfixen kompatibel ist
- feat: |Turnstile| Fügen Sie den globalen Turnstile-CAPTCHA für alle Anmeldformulare über die Umgebungsvariable `ENABLE_GLOBAL_TURNSTILE_CHECK` hinzu (#767)
- feat: |Telegram| Unterstützung bei der Versendung von E-Mail-Anhängen per Telegram-Push (Grenze: 50 MB pro Datei); mehrere Anhänge können über `sendMediaGroup` gesendet werden, gesteuert durch die Umgebungsvariable `ENABLE_TG_PUSH_ATTACHMENT` (#894)
- feat: |E-Mail-Speicher| Unterstützung für die Aktivierung von gzip-komprimiertem E-Mail-Speicher über die Variable `ENABLE_MAIL_GZIP` (#823)
  - Führen Sie die Datenbank-Migration aus, bevor Sie sie aktivieren: `Admin -> Quick Setup -> Database -> Migrate Database`, oder rufen Sie `POST /admin/db_migration` auf.
  - Neue E-Mails werden in `raw_blob` gespeichert, und die Lesefunktionen bleiben mit `raw` / `raw_blob` kompatibel; Komprimierung und Dekomprimierung führen zu einer CPU-Overhead, daher wird ein bezahlter Worker-Plan empfohlen.

### Fehlerbehebungen

- fix: |Automatische Antworten| Beheben, dass die automatische Antwort nicht ausgelöst wird, wenn `source_prefix` eine leere Zeichenfolge ist (#459); die leere Werte passen jetzt korrekt zu allen Sendern
- fix: |OAuth2| Beheben Sie das Fehlen des OAuth2-Login-Callback auf Android über den Browser und andere mobile Browser, aufgrund des Verlusts von SessionStorage während des Redirects, fügen Sie einen localStorage-Fallback hinzu (#900)
- fix: |IMAP| Beheben von Mojibake in verzweigten Antwort-E-Mails, Fehler bei der Verarbeitung des leeren Content-Type-Headers in Gmail, fehlender Datei-Header sowie locale-abhängige Datumserstellung-Probleme

### Tests

- test: |E2E| Fügen Sie Tests für die Subdomain-Matchung von „create-address“ hinzu, die das Standardverhalten der exakten Übereinstimmung, die verwaltungseingeschränkte Matchung und die harte Unterdrückung der Vorrangmöglichkeit mit „env=false“ ab
- test: |E2E| Fügen Sie Auto-Reply-Trigger für E2E-Tests hinzu, die den leeren Präfix, Präfix-Matchung, Regex-Matchung und deaktivierten Zustand abdecken.

### Dokumentation

- docs: |Adresse erstellen| Aktualisieren der API für die Erstellung von Adressen, der Arbeitsvariablen und der Dokumentation der Subdomains, um den Unterschied zwischen explizit angegebenen und zufällig generierten Subdomains klar zu machen
- docs: |API| Fügen Sie Klarheit zwischen Address JWT und User JWT hinzu, um Verwirrung zu vermeiden; reorganisieren Sie die Dokumentationsmenüstruktur mit einer speziellen API Endpoints-Sektion (#910)
- docs: |Telegram| Dokumentation zu per-User-Mail-Push und Global-Push (#769)
- docs: |Webhook| Hinzufügen von Beispielen für Webhook-Templates für Telegram Bot, WeChat Work, Discord und andere gängige Push-Plattformen
- feat: |Webhook| Fügen Sie Telegram-Bot, WeChat Work und Discord-Preset-Templates in die Frontend-Webhook-Einstellungen hinzu

### Verbesserungen

## v1.4.0

### Neue Funktionen

- feat: |Benutzerregistrierung| Fügen Sie eine E-Mail-Regex-Validierung für die Benutzerregistrierung hinzu; Admins können die Regeln für die E-Mail-Formatvalidierung konfigurieren.
- feat: |Frontend| Fügen Sie einen konfigurierbaren Button im Status-Menü über die Umgebungsvariable `STATUS_URL` hinzu, um den Link zur Statusüberwachungsseite zu verwenden.
- feat: |SMTP| Hinzufügen von STARTTLS-Unterstützung für den SMTP-Proxy-Server über die Umgebungsvariablen `smtp_tls_cert` und `smtp_tls_key`
- feat: |Webhook| Fügen Sie einen Dropdown-Listenfeld für vorgefertigte Vorlagen zur Seite der Webhook-Einstellungen hinzu, der eine einzelne Eingabe für Message Pusher, Bark und ntfy ermöglicht.

### Fehlerbehebungen

- fix: |Telegram| Beheben Sie Admin-Benutzer, die E-Mails über Telegram MiniApp aufgrund des `Auth date expired`-Fehlers nicht anzeigen können, und unterstützen Sie das Admin-Passwort auth zum Anzeigen von E-Mails
- fix: |Admin API| Beheben des Fehlers `/admin/account_settings`, der `Cannot read properties of undefined (reading 'put')` auslöst, wenn KV nicht konfiguriert ist und `fromBlockList` leer ist
- fix: |Datenbank| Beheben des fehlenden `idx_raw_mails_message_id`-Index in `DB_INIT_QUERIES`, der eine vollständige Tabellenscan bei `UPDATE raw_mails ... WHERE message_id = ?` verursacht; synchronisieren `schema.sql` mit dem Init-Code; hinzufügen der Migration v0.0.6
- fix: |Dokumentation| Beseitigt die falsche Verwendung von `x-admin-auth` in der Dokumentation der User Mail API, geändert auf korrekten `x-user-token`
- fix: |Frontend| Beheben des unlesbaren E-Mail-Inhalts im Dunklen Thema, verbessern die Styles des dunklen Modus für E-Mails im Fließtext sowie die Darstellung in Shadow DOM
- docs: |Dokumentation| Fügen Sie Dokumentation zur Admin-API für Löschen von E-Mails, Löschen von Adressen, Reinigen des Posteingangs und Reinigen von versendeten Elementen hinzu.
- fix: |Frontend| Beheben des Problems, bei dem die Antwort an eine HTML-E-Mail den ursprünglichen HTML-Inhalt verliert – lieber HTML-Mail als reines Textverkehr.
- fix: |Sicherheit| Beheben der XSS-Vulnerabilität im E-Mail-Inhalt – sanitisieren das HTML mit DOMPurify-Wallets und entfernen unverarbeiteten Text.
- fix: |API| Fehlerhafte Schreibweise im API-Pfad `requset_send_mail_access`, umbenannt in `request_send_mail_access`

### Tests

- test: |E2E| Fügen Sie ein Dockerisiertes E2E-Testumfeld hinzu (Playwright + Mailpit), führen Sie es mit `cd e2e && npm test` aus.
- test: |E2E| API-Health-Check, Lebenszyklus der Adressen, SMTP-Senden, Inbox-UI, HTML-Antworten & XSS-Sanitierung
- test: |Worker| Fügen Sie den Testendpunkt `/admin/test/seed_mail` hinzu

### Verbesserungen

- style: |E-Mail-Liste| Verbessern des Ausdrucks des leeren Zustands für das Posteingangskorb und das versendete Korb, unterschiedliche Nachrichten anzeigen je nach Anzahl der E-Mails, semantische Icons hinzufügen
- feat: |Admin| Fügen Sie einen IP-Überprüfungslink für die Quell-IP in der Adressliste hinzu, klicken Sie darauf, um die IP-Informationen schnell anzusehen.
- docs: |Dokumentation| Beheben Sie den Fehler im Pfad zur Sprachwechsel-Funktion von VitePress – verwenden Sie eine duale Präfix-Konfiguration für Lokalisationen.
- feat: |IMAP Proxy| Refactorieren Sie den IMAP-Server in separate Module (HTTP-Client, Postfach, Nachricht), verwenden Sie `deferToThread` für asynchrone HTTP-Operationen, um den Twisted Reactor nicht zu blockieren, verwenden Sie das Backend-`id` als stabile UID, fügen Sie STARTTLS-Unterstützung hinzu, eine LRU-Nachrichten-Cache, Verwaltung von Session-lokalen Flaggen, Unterstützung für den SEARCH-Befehl, JWT-Credentials sowie die duale Anmeldemethode mit Adresse und Passwort, und ein umfassendes Testpaket.
- fix: |IMAP Proxy| Beheben des Filterings von `getHeaders()` und des Crashes von `store()`
- fix: |E-Mail-Parser| Beheben Sie `parse_email.py`, indem Sie den privaten `_payload`-Attribut verwenden, der Encoding-Fehler verursacht; verwenden Sie `get_payload(decode=True)`, um den E-Mail-Inhalt korrekt zu dekodieren.

## v1.3.0

### Neue Funktionen

- feat: |OAuth2| Hinzufügen der Unterstützung für die Formatumwandlung von E-Mails für OAuth2, sodass auf Basis von Regex die E-Mail-Formatumwandlung von Drittanbieter-Loginanbietern erfolgen kann (z. B. Umwandlung von `user@domain` in `user@custom.domain`).
- feat: |OAuth2| Hinzufügen von SVG-Icon-Unterstützung für OAuth2-Provider: Administratoren können benutzerdefinierte Icons für Login-Buttons konfigurieren, vordefinierte Icons für GitHub, Linux Do und Authentik-Templates.
- feat: |E-Mail-Versand| Automatisches Verschwinden der Sendmail-Tab, Sendbox-Tab und des Antwort-Knopfes, wenn die E-Mail-Sendung nicht konfiguriert ist

### Fehlerbehebungen

- fix: |Benutzeradresse| Beheben Sie das Fehlen der Adressanzahl-Einschränkung, wenn die anonyme Erstellung für eingeloggte Benutzer deaktiviert ist, fügen Sie die öffentliche Funktion `isAddressCountLimitReached` hinzu, um die Logik der Adressanzahl-Einschränkung zu vereinheitlichen

### Verbesserungen

- refactor: |Code-Refactoring| Die Überprüfung der Adressanzahlbegrenzung als öffentliche Funktion einfügen, um die Code-Reusbarkeit zu verbessern
- perf: |Leistung| Ändern der Aktivitätszeit-Update in GET-Anfragen auf asynchrone Ausführung mit `waitUntil`, nicht blockierende Antwort

## v1.2.1

### Fehlerbehebungen

- fix: |Sämtliche Aufgaben| Fix planned task cleanup error `e.get is not a function`, verwenden Sie optionale Verkettung für den sicheren Zugriff auf Context-Methoden

### Verbesserungen

- style: |AI-Extraktion| Verwenden Sie eine weichere Blautönung (#A8C7FA) für die AI-Extraktion-Informationen im Dunkelnmodus, um die Augenbelastung zu verringern.

## v1.2.0

### Inkompatible Änderungen

- |Datenbank| Fügen Sie das Feld `source_meta` hinzu. Sie müssen `db/2025-12-27-source-meta.sql` ausführen, um die Datenbank zu aktualisieren, oder klicken Sie auf die Schaltfläche „Datenbank aktualisieren“ auf der Admin-Maintenance-Seite.

### Neue Funktionen

- feat: |Admin| Hinzufügen der Admin-Kontenseite, Anzeige des aktuellen Anmeldungsverfahrens und Unterstützung für Abmelden (nur Passwortanmeldung)
- fix: |GitHub Actions| Der Name der Container-Image muss in kleinem Buchstaben stehen
- feat: |E-Mail-Rücksendung| Hinzufügen von Regex-Filterung für Quelladresse, Filterung nach Absenderadresse, vollständig rückwärtskompatibel
- feat: |Quellenadresse| Fügen Sie eine Funktion zum Verfolgen der Adressquelle hinzu, indem die Quelle der Adresserstellung erfasst wird (Web-Protokolle enthalten IP-Adressen, Telegram-Protokolle enthalten Benutzer-ID, das Admin-Panel ist markiert).
- feat: |E-Mail-Filterung| Entfernen Sie das Backend-Kennwortparameter, wechseln Sie zu einer Frontend-Filterung der E-Mails der aktuellen Seite, optimieren Sie die Abfrageleistung
- feat: |Frontend| Eine Adresswechselschnittstelle in eine Dropdown-Komponente zusammenfassen, Unterstützung für den Wechsel im einfachen Modus bieten, Eintrag für Adressverwaltung auf der Hauptseite hinzufügen
- feat: |Datenbank| Fügen Sie einen Index für das Feld `message_id` hinzu, um die E-Mail-Update-Aufgaben zu optimieren. Es ist notwendig, `db/2025-12-15-message-id-index.sql` auszuführen, um die Datenbank zu aktualisieren.
- feat: |Admin| Die Wartungsseite unterstützt eigene SQL-Anweisungen für die Bereinigung. Diese können auch als geplante Aufgabe ausgeführt werden.
- feat: |i18n| Die Fehlermeldungen der Backend-API unterstützen jetzt vollständig die Internationalisierung in Chinesisch und Englisch
- feat: |Telegram| Der Bot unterstützt die Wechsel zwischen Chinesisch und Englisch; fügen Sie den Befehl `/lang` hinzu, um die Sprachvorliebe zu setzen.

## v1.1.0

- feat: |AI-Extraktion| Fügen Sie eine Funktion zum Erkennen von E-Mails mit KI hinzu – nutzen Sie Cloudflare Workers AI, um automatisch Verifizierungscodes, Authentifizierungslinks, Dienstlinks und andere wichtige Informationen aus E-Mails zu extrahieren.
  - Prioritätsauswahl der Unterstützung: Verifizierungscodes > Authentifizierungslinks > Dienstlinks > Abonnementlinks > andere Links
  - Der Administrator kann eine Adressen-Whitelist konfigurieren (Wildcard-Optionen unterstützt, z. B. `*@example.com`).
  - Frontend-Liste und Detailseiten zeigen die Extraktionsergebnisse an
  - Es muss die Umgebungsvariable `ENABLE_AI_EMAIL_EXTRACT` sowie die AI-Bindung konfiguriert werden.
  - Es muss der SQL-Befehl in der Datei `db/2025-12-06-metadata.sql` ausgeführt werden, um die `D1`-Datenbank zu aktualisieren, oder man kann auf die Schaltfläche „Datenbank aktualisieren“ auf der Admin-Maintenance-Seite klicken.
- feat: |Admin| Funktion hinzufügen, um Adressen mit leeren Postfächern, die älter als n Tage sind, auf der Wartungsseite zu bereinigen
- fix: Beheben des Problems mit der benutzerdefinierten Authentifizierungspasswortfunktion (Fehler beim Namen der Frontend-Eigenschaft & / blockierte OpenAPI-API)

## v1.0.7

- feat: |Admin| Funktion zur IP-Blackliste für die Begrenzung des Zugriffs auf hohe Frequenz-APIs hinzufügen
- feat: |Admin| Fügen Sie die Funktion einer schwarzen Liste von ASN-Organisationen hinzu, unterstützen Sie die Filterung von Anfragen basierend auf dem Namen einer ASN-Organisation (unterstützt Textabgleich und Regex)
- feat: |Admin| Fügen Sie die Blacklist-Funktion für Browser-Fingerabdruck hinzu, unterstützen Sie die Filterung von Anfragen basierend auf dem Browser-Fingerabdruck (genauen Vergleich und Regex unterstützen).

## v1.0.6

- feat: |DB| Datenbank-Schema aktualisieren – Index hinzufügen
- feat: |Adresse Passwort| Fügen Sie die Adresspasswort-Anmeldefunktion hinzu, die über die Konfiguration `ENABLE_ADDRESS_PASSWORD` aktiviert wird. Es ist notwendig, SQL in der Datei `db/2025-09-23-patch.sql` auszuführen, um die `D1`-Datenbank zu aktualisieren.
- fix: |GitHub Actions| Beheben Sie die Konfiguration des Debug-Modus – aktivieren Sie ihn nur, wenn DEBUG_MODE auf „true“ ist.
- feat: |Admin| Die Kontoverwaltungsseite fügt mehrschichtige Batch-Aktionen hinzu (Batch-Löschen, Batch-Clearing des Posteingangs, Batch-Clearing des Outbox).
- feat: |Admin| Die Wartungsseite fügt eine Funktion hinzu, um ungebundene Benutzeradressen zu bereinigen
- feat: Unterstützt die Konfiguration unterschiedlicher Grenzen für die gebundenen Adressen für verschiedene Rollen – diese können auf der Admin-Seite eingestellt werden.

## v1.0.5

- feat: Fügen Sie die Konfiguration `DISABLE_CUSTOM_ADDRESS_NAME` hinzu: deaktivieren Sie die Funktion für den benutzerdefinierten E-Mail-Adressnamen.
- feat: Fügen Sie die Konfiguration `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` hinzu: Bevorzugen Sie den ersten Domänennamen bei der Erstellung von Adressen.
- feat: |UI| Hinzufügen eines Buttons zum Wechsel in den minimalistischen Modus auf der Homepage
- feat: |Webhook| Fügen Sie eine Whitelist-Switch-Funktion hinzu, unterstützen Sie flexible Zugriffskontrolle

## v1.0.4

- feat: |UI| Optimieren der Homepage im minimalistischen Modus, hinzufügen der Funktionen der E-Mail-Seite (Löschen/Download/Anhänge...), swappierbar in `Appearance`
- feat: Admin-Kontoeinstellungsseite fügt `Email Forwarding Rules` Konfiguration hinzu
- feat: Seite der Admin-Kontoeinstellungen fügt die Konfiguration `Reject Unknown Address Emails` hinzu
- feat: Die E-Mail-Seite fügt die Schaltflächen „Vorher/Weiter“ hinzu.

## v1.0.3

- fix: Beheben des Deployment-Problems in GitHub Actions
- feat: Telegram /new: Wenn der Domainname nicht angegeben ist, wird eine zufällige Adresse verwendet.

## v1.0.2

- fix: Beheben des Fehlers bei der Oauth2-Anmeldung

## v1.0.1

- feat: |UI| Hinzufügen der minimalisten Modus-Homepage, swappierbar in `Appearance`
- fix: Beheben des Problems, dass die Standardrolle für das Oauth2-Login nicht wirkt

## v1.0.0

- fix: |UI| Beheben der Benutzer-E-Mailboxansicht: Wenn die Adresse nicht ausgewählt ist, funktioniert die Schlüsselwortsuche nicht.
- fix: Beheben Sie die automatische Reinigung-Task, Problem mit dem Nichtanwendungsverhalten bei Zeit 0
- feat: Die Reinigung-Funktion fügt die Reinigung von Adressen hinzu, die n Tage vorher erstellt wurden, sowie die Reinigung von Adressen, die n Tage inaktiv sind.
- fix: |IMAP Proxy| Beheben des Problems, bei dem der IMAP Proxy-Server keine neuen E-Mails anzeigen kann

## v0.10.0

- feat: Unterstützung der Ansicht des Benutzerposteingangs, Interface `/user_api/mails`, Unterstützung der Filterung nach `address` und `keyword`
- fix: Beheben Sie die Abrufung des Oauth2-Login-Tokens – einige Oauth2-Anforderungen benötigen den `redirect_uri`-Parameter.
- feat: Wenn der Benutzer die Webseite aufruft und der `user token` innerhalb von 7 Tagen abläuft, wird automatisch aufgefrischt.
- feat: Funktion zur Initialisierung der Datenbank im Admin-Portal hinzufügen
- feat: Fügen Sie die Variable `ALWAYS_SHOW_ANNOUNCEMENT` hinzu, um zu bestimmen, ob die Ankündigungen immer angezeigt werden sollen.

## v0.9.1

- feat: |UI| Google Ads unterstützen
- feat: |UI| Verwenden Sie Shadow DOM, um Stilverschmutzung zu vermeiden
- feat: |UI| Support-URL: jwt-Parameter für automatischen Login in die Postfach, jwt-Parameter überschreiben den Browser-jwt
- fix: |KORRIGIERUNG| Beheben der Reinigungs-E-Mails, wenn die Reinigungszeit länger als 30 Tage ist – Fehler-Bug
- feat: Seite zur Verwaltung von Admin-Benutzern: Funktion zur Anzeige der Benutzeradresse hinzufügen
- feat: | S3 Anhänge| Funktion zur Löschung von S3-Anhängen hinzufügen
- feat: | Admin API| Hinzufügen von Admin-Bind-User und Adresse für die API
- feat: | Oauth2 | Wenn Oauth2 Benutzerinformationen erhält, unterstützt es `JSONPATH` Ausdrücke

## v0.9.0

- feat: |Worker| Mehrsprachige Unterstützung
- feat: |Worker| Die Konfiguration `NO_LIMIT_SEND_ROLE` unterstützt mehrere Rollen, getrennt durch Kommas
- feat: | Aktionen | Fügen Sie `worker-with-wasm-mail-parser.zip` in die Build hinzu, um die UI-Deployment mit dem `wasm`-Worker zu unterstützen

## v0.8.7

- fix: |UI| Beheben des Problems mit der Datumanzeige auf mobilen Geräten
- feat: |Worker| Unterstützung bei der Versendung von E-Mails über `SMTP`, unter Verwendung von [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

## v0.8.6

- feat: |UI| Ankündigungen unterstützen das HTML-Format
- feat: |UI| `COPYRIGHT` unterstützt das HTML-Format
- feat: |Doc| Optimieren der Deployment-Dokumentation, ergänzen `Github Actions Deployment Documentation`, hinzufügen `Worker Variable Description`

## v0.8.5

- feat: |mail-parser-wasm-worker| Beheben Sie die Warnung bezüglich des `deprecated`-Parameters beim Aufruf der `initSync`-Funktion
- feat: RPC-Header-Convertierung & Tippfehler (#559)
- fix: Telegram-Mailseite mit iframe – E-Mail anzeigen (#561)
- feat: |Worker| Fügen Sie `REMOVE_ALL_ATTACHMENT` und `REMOVE_EXCEED_SIZE_ATTACHMENT` hinzu, um E-Mail-Anhänge zu entfernen. Aufgrund der Parsing von E-Mails gehen einige Informationen verloren, wie beispielsweise Bilder.

## v0.8.4

- fix: |UI| Beheben Sie den Fehler der API-Anfrage zum Löschen im Admin-Portal, wenn kein Empfänger-E-Mail-Adresse vorhanden ist.
- feat: |Telegram Bot| Telegram-Bot-Entfernung: Befehl für ungültige Adresskredenzahlen
- feat: Fügen Sie die Arbeitserweiterung `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` hinzu, um die Erstellung von E-Mail-Adressen für anonyme Benutzer zu deaktivieren – nur eingeloggte Benutzer dürfen E-Mail-Adressen erstellen.
- feat: Fügen Sie die Arbeiterkonfigurationen `ENABLE_ANOTHER_WORKER` und `ANOTHER_WORKER_LIST` hinzu, um andere Worker-RPC-Interferenzen aufrufen zu können (#547)
- feat: |UI| Automatische Aktualisierung der in den Browser gespeicherten Konfiguration, verstellbar auf Basis der Aktualisierungsintervallzeit
- feat: Spam-Detektion fügt die Liste `JUNK_MAIL_CHECK_LIST` hinzu für die Prüfung, wenn sie vorhanden ist.
- feat: |Worker| Fügen Sie die Klasse `ParsedEmailContext` hinzu, um den verarbeiteten E-Mail-Inhalt zu speichern und die Parsierungzeiten zu verringern.
- feat: |GitHub Action| Die Arbeitsstationenverteilung fügt die `DEBUG_MODE`-Ausgabelogging-Funktion sowie die `BACKEND_USE_MAIL_WASM_PARSER`-Konfiguration hinzu, um festzulegen, ob WASM verwendet wird, um E-Mails zu verarbeiten.

## v0.8.3

- feat: |GitHub Action| Hinzufügen der Auto-Update- und Deploy-Funktion
- feat: |UI| Admin-Benutzer Einstellungen, Deletion der Oauth2-Konfiguration
- feat: Hinzufügen der Spam-Detektion-Überprüfungsliste `JUNK_MAIL_FORCE_PASS_LIST` in der Konfiguration

## v0.8.2

- fix: |Doc| Beheben einige Dokumentationsfehler
- fix: |GitHub Action| Beheben des Fehlers bei der Deployment-Frontend-Branch
- feat: Admin-E-Mail-Send-Funktion
- feat: Admin-Backend, Kontoeinstellungsseite fügt eine unbegrenzte Liste von E-Mail-Adressen hinzu

## v0.8.1

- feat: |Doc| Aktualisieren der Dokumentation zur Installation der UI
- feat: |UI| Verbergen des Postfachkontoeintrags für Benutzer
- feat: |UI| `Forward`-Button zur E-Mail-Detailseite hinzufügen

## v0.8.0

- feat: |UI| Zufällige Adressgenerierung überschreitet die maximale Länge nicht
- feat: |UI| E-Mail-Zeitanzeige im Browser-Timeszone – kann in den Einstellungen auf die UTC-Zeit umgeschaltet werden
- feat: Unterstützung bei der Übertragung von E-Mails an andere Benutzer

## v0.7.6

### Inkompatible Änderungen

Der UI-Deployment-Worker muss auf „Settings -> Runtime“ klicken, die Kompatibilitätszeichen setzen und `nodejs_compat` hinzufügen.

![worker-runtime](../../vitepress-docs/docs/public/ui_install/worker-runtime.png)

### Änderungen

- feat: Unterstützung für die vorab Einstellung von Bot-Informationen, um die Latenzzeit der Telegram-Callback zu verringern (#441)
- feat: Telegram Mini-App Build-Archiv hinzufügen
- feat: Fügen Sie `ENABLE_CHECK_JUNK_MAIL` zur Aktivierung der Spam-Prüfung hinzu.

## v0.7.5

- fix: Beseitigen der `name`-Validierungprüfung

## v0.7.4

- feat: UI-Listseite erhöht die Mindestbreite
- fix: Beseitigen der `name`-Validierungprüfung
- fix: Beheben des Problems, dass die `DEFAULT_DOMAINS`-Konfiguration leer ist und keine Wirkung zeigt

## v0.7.3

- feat: Der Worker fügt `ADDRESS_CHECK_REGEX` hinzu – ein Regex für den Adressnamen, nur zur Überprüfung; die Übereinstimmung wird dann durchgehen.
- fix: UI-Fehler: Icon für aktive Tab im Loginseite aktiviert, nicht richtig angeordnet
- fix: UI-Fehler: Popup für Neustart der Admin-Seite – Passwort-Eingabefehler
- feat: Unterstützt `OAuth2`-Anmeldung – Anmeldung über `Github`, `Authentik` und andere Dritte, Details finden Sie unter [OAuth2 Third-party Login](https://temp-mail-docs.awsl.uk/de/guide/feature/user-oauth2.html).

## v0.7.2

### Inkompatible Änderungen

Die `webhook`-Struktur fügt das `enabled`- Feld hinzu. Bestehende Konfigurationen müssen erneut aktiviert und auf der Seite gespeichert werden.

### Änderungen

- fix: Der Worker fügt die Konfiguration `NO_LIMIT_SEND_ROLE` hinzu – Problem mit der Ladefehlerbehandlung
- feat: Worker fügt `# ADDRESS_REGEX = "[^a-z.0-9]"`-Konfiguration hinzu, Regex zum Ersetzen illegaler Symbole, wenn nicht festgelegt, Standardwerte zu [^a-z0-9], Verwendung mit Vorsicht, einige Symbole können dazu führen, dass Probleme auftreten
- feat: Der Worker optimiert die Webhook-Logik, unterstützt die Konfiguration von globalen Webhooks durch Administratoren und fügt ein Beispiel für die Integration von `message pusher` hinzu.

## v0.7.1

- fix: Beheben des Fehlers bei der Laden des Benutzerrollen
- feat: Anpassungen der Admin-Kontoeinstellungen: Ergänzung der Blacklist-Konfiguration für die Quell-E-Mail-Adresse

## v0.7.0

### Inkompatible Änderungen

DB-Änderungen: Hinzufügen der Benutzer-Tabelle `passkey`. Es ist notwendig, `db/2024-08-10-patch.sql` auszuführen, um die `D1`-Datenbank zu aktualisieren.

### Änderungen

- Docs: Aktualisieren new-address-api.md (#360)
- feat: Der Worker fügt die Konfiguration `ADMIN_USER_ROLE` hinzu, um die Admin-Benutzerrolle zu konfigurieren. Benutzer mit dieser Rolle können die Admin-Verwaltungsseite erreichen (#363)
- feat: Der Worker fügt die Konfiguration `DISABLE_SHOW_GITHUB` hinzu, um zu bestimmen, ob der GitHub-Link angezeigt wird.
- feat: Der Worker fügt die Konfiguration `NO_LIMIT_SEND_ROLE` hinzu, um Rollen zu konfigurieren, die unbegrenzt E-Mails senden können.
- feat: Der Benutzer fügt die `passkey`-Anmeldemethode hinzu. Für die Benutzeranmeldung ist kein Passwort erforderlich.
- feat: Der Worker fügt die Konfiguration `DISABLE_ADMIN_PASSWORD_CHECK` hinzu, um zu bestimmen, ob die Prüfung des Passworts für den Admin-Console deaktiviert wird. Wenn Ihr Site nur privat zugänglich ist, können Sie die Prüfung deaktivieren.

## v0.6.1

- Seiten GitHub Actions && Beheben der E-Mail-Entsorgung – Tag 0 wirkt nicht, von @tqjason (#355)
- fix: Der IMAP-Proxy-Server unterstützt keine Passwörter (@dreamhunter2333) (#356)
- Der Worker fügt die `ANNOUNCEMENT`-Konfiguration hinzu, um Informationen zu Ankündigungen zu konfigurieren – von @dreamhunter2333 (#357)
- fix: Telegram-Bot: Neue Adresse – Standardmäßig auf den ersten Domainnamen durch @dreamhunter2333 gesetzt (#358)

## v0.6.0

### Inkompatible Änderungen

DB-Änderungen: Hinzufügen der Benutzerrolentabelle, es muss `db/2024-07-14-patch.sql` ausgeführt werden, um die `D1`-Datenbank zu aktualisieren

### Änderungen

Das Arbeitserweiterungsdatei fügt `DEFAULT_DOMAINS`, `USER_ROLES` und `USER_DEFAULT_ROLE` hinzu. Siehe Dokumentation [Arbeitserweiterung](https://temp-mail-docs.awsl.uk/de/guide/cli/worker.html).

- Entfernen Sie den mit `apiV1` verbundenen Code sowie die damit verbundenen Datenbanktabellen.
- Update die `admin/statistics` API, fügen Benutzerstatistikinformationen hinzu
- Adressregeln aktualisieren, erlauben nur Kleinbuchstaben + Zahlen, für historische Adressen `lowercase` Verarbeitung wird durchgeführt, wenn E-Mails abgefragt werden
- Funktion zur Hinzufügung von Benutzerrollen: `admin` kann Benutzerrollen festlegen (derzeit kann für jede Rolle ein Domain- und Präfix konfiguriert werden)
- Optimierung der Suche auf der Admin-Seite, automatische Suche mit Eingabe-Taste, automatische Kürzung des Eingabestrings

## v0.5.4

- Klicken Sie 5 Mal auf das Logo, um zur Admin-Seite zu gelangen
- Fix: 401 – keine Möglichkeit, auf die Anmeldeseite umzuleiten (Admin- und Site-Authentifizierung)

## v0.5.3

- Beheben einige Fehler im SMTP IMAP-Proxy-Server
- Verbessern der Funktion für die Löschung von Posteingang/Postausgang durch Benutzer/Administrator
- Der Administrator kann die Sendungsberechtigungsdaten löschen.
- Hinzufügen der chinesischen E-Mail-Alias-Konfiguration `DOMAIN_LABELS` [Dokumentation](https://temp-mail-docs.awsl.uk/de/guide/cli/worker.html)
- Entfernen Sie den Code, der mit `mail channels` zusammenhängt
- GitHub Actions fügt die Variable `FRONTEND_BRANCH` hinzu, um die Deployment-Branch zu spezifizieren (#324)

## v0.5.1

- Fügen Sie `mail-parser-wasm-worker` hinzu für die E-Mail-Parsingarbeit, [Dokumentation](https://temp-mail-docs.awsl.uk/de/guide/feature/mail_parser_wasm_worker.html)
- Fügen Sie die Konfigurationen für die Validierung der E-Mail-Länge des Benutzers hinzu: `MIN_ADDRESS_LEN` und `MAX_ADDRESS_LEN`
- Fix `pages function` nicht weiterleiten `telegram` api Ausgabe

## v0.5.0

- UI: Hinzufügen einer lokalen Cache für die Adressverwaltung
- worker: `FORWARD_ADDRESS_LIST` globale E-Mail-Weiterleitungsadresse hinzufügen (entspricht `catch all`)
- UI: Mehrsprachige Anwendung nutzt Routing zur Umstellung
- Hinzufügen von gespeicherten Anhängen zur S3-Funktion
- UI: Fügen der empfangenen E-Mail-Liste die Optionen `batch delete` und `batch download` hinzu

## v0.4.6

- Das Arbeitserweiterungsdatei fügt `TITLE = "Custom Title"` hinzu, sodass der Titel der Website angepasst werden kann
- Fix: KV nicht gebunden – nicht möglich, Adresse zu löschen

## v0.4.5

- UI Lazy-Load
- Telegram-Bot fügt einer globalen Push-Funktion für Benutzer hinzu (Admin-Benutzer)
- Hinzufügen von Unterstützung für Cloudflare-verifizierte Benutzer, die E-Mails senden
- Fügen Sie `resend` hinzu, um E-Mails zu versenden. `resend` bietet eine HTTP- und SMTP-API, die einfacher zu verwenden ist. Dokumentation: https://temp-mail-docs.awsl.uk/de/guide/config-send-mail.html

## v0.4.4

- Telegram Mini-App hinzufügen
- Telegram-Bot fügt `unbind` und `delete`-Befehle hinzu
- Beheben des Problems mit mehrzeiligem Webhook-Text

## v0.4.3

### Inkompatible Änderungen

Konfigurationsdatei `main = "src/worker.js"` wurde auf `main = "src/worker.ts"` geändert.

### Änderungen

- `telegram bot` Whitelist-Konfiguration
- `ENABLE_WEBHOOK` fügt Webhook hinzu
- UI: Die Admin-Seite verwendet zweistufige Tabellen
- UI: Kann nach Anmeldung direkt die Adressen auf der Hauptseite wechseln
- UI: Die Outbox verwendet ebenfalls eine geteilte Ansicht (ähnlich der Inbox)
- `SMTP IMAP Proxy` – Ausgabefensteransicht

* feat: Telegram-Bot TelegramSettings && Webhook von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/244>
* Build-Probleme behoben von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/245>
* feat: UI-Änderungen von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/247>
* feat: SMTP IMAP Proxy: add sendbox && UI: sendbox verwendet geteilte Ansicht durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/248>

## v0.4.2

- Beheben einige Fehler im SMTP IMAP-Proxy-Server
- Beheben UI-Interface-Textfehler, die Schnittstelle fügt die Versionnummer hinzu
- Hinzufügen der Dokumentation zum Telegram-Bot: https://temp-mail-docs.awsl.uk/de/guide/feature/telegram.html

* fix: IMAP-Server von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/227>
* fix: Wiederholte Fehler bei der Wartung durch @dreamhunter2333 in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/229>
* feat: Hinzufügen einer Version für Frontend und Backend durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/230>
* feat: Füge die Seitenfunktionen Proxy hinzu, um die Antwortgeschwindigkeit zu erhöhen – von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/234>
* feat: Seite hinzufügen von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/235>
* feat: remove mailV1Alert && fix mobile showSideMargin von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/236>
* feat: Telegram-Bot von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/238>
* fix: Entfernen des Aufräumadresses, da viele Tabellen von @dreamhunter2333 in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/240> gereinigt werden müssen.
* feat: docs: Telegram Bot von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/241>
* fix: smtp_proxy: Kann 8-Bit-Decodierung nicht durchführen && tg Bot – neue zufällige Adresse durch @dreamhunter2333 in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/242>
* fix: smtp_proxy: Update den Fehler „imap4.NoSuchMailbox“ durch @dreamhunter2333 in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/243>

### v0.4.1

- Benutzername beschränkt auf maximal 30 Zeichen
- Beheben, dass `/external/api/send_mail` keinen Fehler zurückgibt (#222)
- `IMAP proxy`-Dienst hinzufügen, Unterstützung von `IMAP` beim Anzeigen von E-Mails
- Die Benutzeroberfläche fügt die Anzeige des Versionnummers hinzu

* feat: Verwenden Sie die gemeinsame Funktion handleListQuery, wenn eine Seitenbasierte Abfrage durch @dreamhunter2333 auf <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/220> durchgeführt wird.
* fix: Tippfehler von @lwd-temp in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221>
* fix: Name: max 30 && /external/api/send_mail – Kein Ergebnis von @dreamhunter2333 auf <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/222>
* fix: smtp_proxy_server unterstützt die Dekodierung von E-Mail-Charsets durch @dreamhunter2333 auf <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/223>
* feat: Hinzufügen von IMAP-Proxy-Server durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/225>
* feat: UI zeigt die Version von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/226> an.

### Neue Mitwirkende

* @lwd-temp leistete seinen ersten Beitrag unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221>

## v0.4.0

### Datenbankänderungen und Inkompatibilitäten

Hinzugefügt wurden Benutzerbezogene Tabellen zur Speicherung von Benutzerinformationen

- `db/2024-05-08-patch.sql`

### Konfigurationsänderungen

Die Aktivierung der E-Mail-Verifizierung für Benutzerregistrierung erfordert `KV`

```toml
# kv config for send email verification code
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"
```

### Funktionen ändern

- Fügen Sie eine Benutzerregistrierungsfunktion hinzu, die E-Mail-Adressen verknüpfen kann und nach Verknüpfung automatisch die E-Mail-JWT-Credentials erhält.
- Fügen Sie eine Standardtextanzeige für E-Mails hinzu, sowie einen Schalter zum Wechseln zwischen Text- und HTML-E-Mail-Anzeigemodus.
- Fix `BUG` zufällig generierte E-Mail-Namen sind ungültig #211
- Die E-Mail-Seite für `admin` unterstützt die Suche nach E-Mail-Inhalten #210
- Fehlerbehebung: E-Mails wurden nicht gelöscht, wenn Adressen gelöscht wurden #213
- Die UI fügt eine globale Konfiguration der Tab-Position sowie eine Konfiguration der Seitenrande hinzu.

* feat: Dokumentation aktualisieren von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/204>
* feat: Hinzufügen des „Deploy to Cloudflare Workers“-Button durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/205>
* feat: Hinzufügen der Dokumentation „Deploy to Cloudflare Workers“ durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/206>
* feat: Hinzufügen von UserLogin durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/209>
* feat: admin-Suchpostfach && fix-generierenName-multi-dot && Benutzer-JWT abgelaufen in 30 Tagen && UI-globaleTabposition && useSideMargin von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/214>
* feat: UI-Prüfung von openSettings auf der Login-Seite durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/215>
* feat: UI verschieben AdminContact zu common durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/217>
* feat: Dokumentation von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/218>

## v0.3.3

- Beheben des Fehlers bei der Löschung von E-Mails durch Admin
- UI: E-Mail-antwortknopf, Original-E-Mail-Text anzeigen #186
- Hinzufügen der E-Mail-Adresse-Liste für Sperren
- Fügen Sie die `CF Turnstile` CAPTCHA-Konfiguration hinzu
- Fügen Sie `/external/api/send_mail` hinzu – API für das Versenden von E-Mails, Verwendung der Körperndatenerfassung #194

## v0.3.2

## Änderungen

- UI: Reaktions-E-Mail-Knopf hinzufügen
- Hinzufügen einer geplanten Reinigungsfunktion, die auf der Admin-Seite konfigurierbar ist (erforderlich, die geplante Aufgabe im Konfigurationsfile zu aktivieren)
- Beheben des Problems mit dem Löschen des Kontos ohne Antwort

* feat: UI: MailBox fügt einen Antwortknopf hinzu von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/187>
* feat: Hinzufügen von Cron-Automatik zur Reinigung durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/189>
* fix: Konto löschen durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/190>

## v0.3.1

### Datenbankänderungen

Hinzugefügt die `settings`-Tabelle zur Speicherung von allgemeinen Konfigurationsinformationen.

- `db/2024-05-01-patch.sql`

### Änderungen

- `ENABLE_USER_CREATE_EMAIL` Ob Benutzer die Erstellung von E-Mails erlaubt werden soll
- Erlaubt dem Administrator, E-Mails ohne Präfix zu erstellen
- `SMTP proxy server` hinzufügen, unterstützt SMTP das Versenden von E-Mails
- Beheben einige Fälle, in denen Browser den `wasm`-Format nicht laden können – verwenden Sie JS, um E-Mails zu verarbeiten
- Der Footer fügt `COPYRIGHT` hinzu.
- Die Benutzeroberfläche ermöglicht es den Benutzern, den E-Mail-Anzeigemodus `v-html` / `iframe` zu wechseln.
- Fügen Sie die Seite zur Konfiguration des `admin`-Kontos hinzu, um die schwarze Liste der Benutzerregistrierungsnamen zu konfigurieren.

* feat: Support-Admin: Adresse erstellen && ENABLE_USER_CREATE_EMAIL hinzufügen von @dreamhunter2333 in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/175>
* feat: Hinzufügen von SMTP-Proxy-Server durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/177>
* fix: cf ui var ist ein String von @dreamhunter2333 auf <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/178>
* fix: UI-Postfach von 100vh bis 80vh von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/179>
* fix: smtp_proxy_server Hostname && Docker-Image für Linux/arm64 von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/180> hinzufügen
* fix: Einige Browser unterstützen WASM nicht, von @dreamhunter2333 auf <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/182>.
* feat: Fügen Sie das Copyright von @dreamhunter2333 in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/183> hinzu.
* feat: UI: Hinzufügen der Benutzerseite: useIframeShowMail && mailboxSplitSize von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/184>
* feat: add address_block_list for new address by @dreamhunter2333 in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/185>

## v0.3.0

### Inkompatible Änderungen

Der Präfix der `address`-Tabelle wird von Code auf db übertragen. Bitte ersetzen Sie `tmp` im untenstehenden SQL durch Ihren Präfix und führen Sie anschließend die Anweisung aus.
Wenn Ihre Daten wichtig sind, bitte erst Ihre Datenbank sichern.

**Hinweis: Ersetzen Sie den Präfix**

```sql
update
    address
set
    name = 'tmp' || name;
```

### Änderungen

- Übertragen Sie den Präfix der `address`-Tabelle von der Code- zu der Datenbank.
- Die Seite des `admin`-Kontos fügt die Anzahl der gesendeten/empfangenen E-Mails hinzu.
- `admin` Outbox-Seite standardmäßig alle anzeigen
- Die `admin` -Permissepage unterstützt die Suche nach Adressen
- Die E-Mail-Seite `admin` verwendet eine geteilte Ansicht-UI

* feat: Entfernen Sie die PREFIX-Logik in der Datenbank durch @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/171>
* feat: Admin-Seite: Konto hinzufügen, Anzahl der E-Mails && Sendbox Standardwert für alles && sen… von @dreamhunter2333 auf <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/172>
* feat: Alle E-Mails verwenden den MailBox Component von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/173>.

**Vollständiger Changelog**: https://github.com/dreamhunter2333/cloudflare_temp_email/compare/0.2.10...v0.3.0

## v0.2.10

- `ENABLE_USER_DELETE_EMAIL` ob Benutzer die Möglichkeit haben, Konto und E-Mails zu löschen
- `ENABLE_AUTO_REPLY` – ob die Autoreply aktiviert werden soll
- Fehlermeldung für fetchAddressError verbessern
- Die automatische Aktualisierung zeigt eine Zeitdauer an

* feat: Dokumentation-Update von @dreamhunter2333 unter <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/165>
* feat: ENABLE_USER_DELETE_EMAIL und ENABLE_AUTO_REPLY hinzufügen, die Übersetzung von fetchAddressError korrigieren und das Aktualisierungsintervall anzeigen · @dreamhunter2333 <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/169>

## v0.2.9

- Hinzufügen des Texteditor-Editors
- Admin-Kontaktinformationen – nicht angezeigt, wenn nicht konfiguriert – kann jede Zeichenfolge `ADMIN_CONTACT = "xx@xx.xxx"` angeben.
- Standard-E-Mail-Send-Balans, wenn nicht festgelegt, beträgt 0 `DEFAULT_SEND_BALANCE = 1`

## v0.2.8

- Erlaubt Benutzern E-Mails zu löschen
- Der Administrator informiert den Benutzer per E-Mail, wenn die Versandrechte geändert werden.
- Die Standardeinstellung für die Versanderlaubnis ist 1
- Fügen Sie RATE_LIMITER für die E-Mail-Sendung und die Erstellung neuer Adressen hinzu.
- Einige Fehlerbehebungen

- feat: Benutzer erlaubt das Löschen von E-Mails && Benachrichtigung, wenn der Zugriff auf die Sendung durch @dreamhunter2333 in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/132> geändert wird
- feat: Standardguthaben für request_send_mail_access auf 1 setzen · @dreamhunter2333 <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/143>
- fix: RATE_LIMITER ruft nicht auf jwt durch @dreamhunter2333 in <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/146>
- fix: delete_address nicht delete address_sender von @dreamhunter2333 auf <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/153>
- fix: send_balance wird nicht aktualisiert, wenn man auf „sendmail“ klickt – von @dreamhunter2333 auf <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/155>.

## v0.2.7

- Hinzugefügt: Dokumentation zur Installation der Benutzeroberfläche
- Support-E-Mail: DKIM
- Konfiguration der Rate-Limiting für `/api/new_address`

## v0.2.6

- Hinzugefügt: Seite für die Admin-Query-Outbox
- Hinzufügen der Seite für die Reinigung von Admin-Daten

## 2024-04-12 v0.2.5

- E-Mail senden unterstützen

DB-Änderungen:

- `db/2024-04-12-patch.sql`

## 2024-04-10 v0.2.0

### Inkompatible Änderungen

- Entfernen der `ENABLE_ATTACHMENT` Konfiguration
- Verwenden Sie Rust WASM, um E-Mails im Frontend zu verarbeiten
- Die veraltete API wurde auf `/api/v1` verlegt.

### Rust-Mailparser

Aufgrund einiger Probleme mit der Node.js-E-Mail-Parsing-Bibliothek wechselt diese Version dazu, die Rust WASM-Bibliothek zu verwenden, um die Rust-Mail-Parsing-Bibliothek aufzurufen.

- Bessere Geschwindigkeit, gute Anhängungsunterstützung, kann Anhängungsbilder von E-Mails anzeigen
- Die Parsing-Unterstützung umfasst mehr RFC-Spezifikationen

### Datenbankänderungen

Die Tabelle `mails` wird gelöscht, und der `raw`-Text des neuen `mail`-Objekts wird direkt in die Tabelle `raw_mails` gespeichert.

## Upgraderische Schritte

```bash
git checkout v0.2.0
cd worker
wrangler d1 execute dev  --file=../db/2024-04-09-patch.sql --remote
pnpm run deploy
cd ../frontend
pnpm run deploy
```

Hinweis: Für historische Nachrichten verwenden Sie die Seite „Deploy New“, um alte Daten anzusehen.

```bash
git checkout feature/backup
cd frontend
# Create a new pages for accessing old data
pnpm run deploy --project-name temp-email-v1
```

## 2024-04-09 v0.0.0

Veröffentlichung v0.0.0

## 2024-04-03

DB-Änderungen

- `db/2024-04-03-patch.sql`

Änderungen:

- Hinzufügen Löschen Konto
- Hinzufügen des Admin-Panel-Suchfens

## 2024-01-13

DB-Änderungen

- `db/2024-01-13-patch.sql`
