# Worker-Umgebungsvariablen {#worker-variables}

> [!NOTE] Hinweis
> Für die Syntax der CLI-Deployment-Logik siehe `worker/wrangler.toml.template`.

## Standardwerte und Beispielwerte {#defaults-and-example-values}

Jede Tabelle teilt **Erforderlich**, **Standardwert / Wenn nicht gesetzt** und **Beispiel** auf. Die erforderlichen Variablen müssen für die Deployment-Konfiguriert werden. Andere Standardeinstellungen beschreiben das tatsächliche Laufzeitverhalten des Workers, wenn die Variable nicht gesetzt ist; sie sind keine Beispieleinstellungen aus `wrangler.toml.template`.

Sofern eine Eintragung oder ihre Anmerkungen einen anderen Fallback beschreiben, wird eine `Text/JSON`-Boolean-Wert nur durch den Wert `true` oder den String `"true"` aktiviert; ein nicht gesetzter Wert wird als `false` behandelt. Daher wird eine nicht gesetzte `ENABLE_*`-Funktion standardmäßig deaktiviert, während eine nicht gesetzte `DISABLE_*`-Einschränkung nicht angewendet wird. Verwenden Sie für Strings, Zahlen, Arrays und Objekte das durch den einzelnen Eintrag dokumentierte Verhalten.

## Kernvariablen {#core-variables}

| Variablenname              | Typ        | Erforderlich | Beschreibung                                                            | Standardwert / Wenn nicht gesetzt | Beispiel                              |
| -------------------------- | ----------- | -------- | ---------------------------------------------------------------------- | -------------------- | ------------------------------------ |
| `DOMAINS`                  | JSON        | Ja      | Alle Domains für temporäres E-Mail, unterstützt mehrere Domains             | Keines                 | `["awsl.uk", "dreamhunter2333.xyz"]` |
| `JWT_SECRET`               | Text/Geheimnis | Ja      | Geheime Schlüssel für die Signierung von JWTs, die bei Anmeldung und Authentifizierung verwendet werden. Verwenden Sie einen zufälligen String, z. B. generiert durch `openssl rand -hex 32`. | Keines | `a1b2c3d4...` |
| `ADMIN_PASSWORDS`          | JSON        | Kein       | Admin-Konsole-Passwörte; das Anmelden mit dem Admin-Passwort ist deaktiviert, wenn nicht gesetzt.   | `[]`                 | `["123", "456"]`                     |
| `DISABLE_USER_SYSTEM`      | Text/JSON   | Kein       | Blocken der Benutzer-System-APIs und verbergen der Benutzerinterfaces                        | `false`              | `true` |
| `ENABLE_USER_CREATE_EMAIL` | Text/JSON   | Kein       | Ob Benutzer Postfächer erstellen dürfen                             | `false`              | `true` |
| `ENABLE_USER_DELETE_EMAIL` | Text/JSON   | Kein       | Ob Benutzer E-Mails löschen dürfen                                | `false`              | `true` |
| `ENABLE_MAIL_READ_STATUS`  | Text/JSON   | Kein       | Ermöglicht den Zustand „gelesen/ungelesen“ der E-Mails. Erweitern Sie das Datenbankschema, bevor Sie das Feature aktivieren. | `false` | `true` |
| `ENABLE_WEB_PUSH` | Text/JSON | Nein | [Benachrichtigungen bei neuen E-Mails](./feature/mailbox#web-push) · D1 `v0.0.13` | `false` | `true` |
| `VAPID_PUBLIC_KEY` | Text | Nein | Web Push · Öffentlicher Schlüssel | — | Base64url |
| `VAPID_PRIVATE_KEY` | Secret | Nein | Web Push · Privater Schlüssel | — | Base64url |
| `VAPID_SUBJECT` | Text | Nein | Web Push · Kontakt | — | `mailto:admin@example.com` |
| `ENABLE_MAIL_PROCESSING`   | Text/JSON   | Kein       | Erhöhen Sie auf Anfrage Zusammenfassungen und Übersetzungen über den [Site AI-Dienst](./feature/ai-extract#mail-processing), unabhängig von der automatischen Extraktion | `false` | `true` |
| `ENABLE_CUSTOM_MAIL_PROCESSING` | Text/JSON | Nein | Erlaubt [eigene Modelle](./feature/ai-extract#custom-mail-models) für alle Postfächer | `false` | `true` |
| `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER` | Text/JSON | Kein | Lese und analysiere die gespeicherte E-Mail für Zusammenfassungen und Übersetzungen, anstatt den von dem Browser bereitgestellten Inhalt zu akzeptieren | `false` | `true` |
| `MAIL_PROCESSING_MAX_INPUT_LENGTH` | Text/JSON | Kein | Eingabengrenze für das Modell in beiden Modi: bis zu 120.000 Zeichen; die eigenen Grenzen des Modells gelten weiterhin. | `24000` | `36000` |
| `MAIL_PROCESSING_PROVIDER` | Text        | Wenn aktiviert | Anbieter von Site-Modellen für auf Anfrage erstellte Zusammenfassungen und Übersetzungen | Keines | `workers-ai` |
| `MAIL_PROCESSING_MODEL`    | Text        | Für externe APIs | Modellname für die auf Anfrage erledigte E-Mail-Verarbeitung | Workers AI Standard nur | `@cf/meta/llama-3.1-8b-instruct-fast` |
| `MAIL_PROCESSING_BASE_URL` | Text        | Kein       | Optionaler HTTPS-API-Prefix für den ausgewählten externen Anbieter | Anbieter Standard | `https://api.openai.com/v1` |
| `MAIL_PROCESSING_API_KEY`  | Geheimnis      | Für externe APIs | API-Schlüssel für den konfigurierten Anbieter | Keines | Setzen als Worker-Secret |
| `MAIL_PROCESSING_SUMMARY_PROMPT` | Text | Kein | Benutzerdefinierte Anleitungen für Zusammenfassungen | In内置anleitungen | `Highlight deadlines.` |
| `MAIL_PROCESSING_TRANSLATION_PROMPT` | Text | Kein | Benutzerdefinierte Anweisungen für Übersetzungen | In内置anleitungen | `Preserve paragraph breaks.` |
| `ENABLE_AI_SEND_REVIEW` | Text/JSON   | Kein       | [KI-Prüfung ausgehender E-Mails](./feature/ai-extract#send-review) | `false` | `true` |
| `AI_SEND_REVIEW_PROVIDER` | Text | Kein | Prüfdienst | `workers-ai` | `openai-chat` |
| `AI_SEND_REVIEW_MODEL` | Text | Für externe APIs | Prüfmodell | `@cf/cloudflare/clef-flash` (Workers AI) | `@cf/cloudflare/clef` |
| `AI_SEND_REVIEW_BASE_URL` | Text        | Kein       | Optionaler HTTPS-API-Prefix für den ausgewählten externen Anbieter | Anbieter Standard | `https://api.openai.com/v1` |
| `AI_SEND_REVIEW_API_KEY`  | Geheimnis      | Für externe APIs | API-Schlüssel für den konfigurierten Anbieter | Keines | Setzen als Worker-Secret |
| `AI_SEND_REVIEW_PROMPT` | Text | Kein | Zusätzliche Regeln | — | `Flag fake support notices.` |
| `ENABLE_ADDRESS_EXPIRY`    | Text/JSON   | Kein       | Ermöglicht die optionale Ablaufzeit für jede Adresse (`expiresAt`), die Durchsetzung der Ablaufzeit sowie die Cron-Entfernung. Aktualisieren Sie die Datenbank auf `v0.0.11` vor der Aktivierung; die Deaktivierung stoppt die Durchsetzung der Ablaufzeit und die Entfernung ohne Löschung der gespeicherten Deadlines. | `false` | `true` |
| `ENABLE_REDEEM_CODE`       | Text/JSON   | Kein       | Ermöglicht die Rückgabeseite, öffentliche Rückgabe-APIs und die Verwaltung der Admin-Rückgabe | `false` | `true` |
| `REDEEM_CODE_URL`          | Text        | Kein       | Externer URL zur Erhaltung von Einlösecodes                           | Leer; Link versteckt   | `https://example.com/redeem-codes` |

> [!IMPORTANT] `DOMAINS` und `DEFAULT_DOMAINS` müssen bereits bei Cloudflare eingerichtet sein.
> Jeder Domain, den Sie hier einfügen (einschließlich `DEFAULT_DOMAINS`, `USER_ROLES.domains` und `RANDOM_SUBDOMAIN_DOMAINS` weiter unten) **muss bereits die Cloudflare Email Routing-Funktion aktiviert sein und seine E-Mail-DNS-Records vorhanden sein**. Nach dem Deployen des Workers binden Sie die Catch-all-Regel des Domains an diesen Worker – andernfalls erreicht die eingehende E-Mail niemals den Worker.
> Siehe [Cloudflare Email Routing](/de/guide/email-routing) für die Einrichtungsschritte.

## Konsole-Bezogene Variablen {#console-related-variables}

| Variablenname                  | Typ      | Erforderlich | Beschreibung                                             | Standardwert / Wenn nicht gesetzt | Beispiel          |
| ------------------------------ | --------- | -------- | ------------------------------------------------------- | -------------------- | ---------------- |
| `PASSWORDS`                    | JSON      | Kein       | Webseite – private Passwörter; muss ein String-Array sein (für Secrets kann auch ein JSON-Array verwendet werden). Eine ungültige Konfiguration liefert `500 / Invalid PASSWORDS configuration` anstatt die Passwortschutzfunktion zu deaktivieren. | Keine festgelegte, leere Zeichenkette oder keine nicht-leeren Passwörter: öffentlicher Zugang | `["123", "456"]` |
| `ADMIN_API_IP_WHITELIST`       | JSON      | Kein       | Admin-API IP-Whitelist: Wenn konfiguriert, können nur die aufgelisteten IP-Adressen `/admin/*` erreichen. | `[]`; keine IP-Beschränkung | `["203.0.113.10"]` |
| `DISABLE_ADMIN_PASSWORD_CHECK` | Text/JSON | Kein       | Warnung: überspringen Sie die Passwort- oder Benutzerprüfung im Admin-Konsole     | `false`              | `true`           |

Wenn `ADMIN_API_IP_WHITELIST` nicht gesetzt oder leer ist, werden die Quell-IPs nicht eingeschränkt. Nach Konfiguration gilt es sowohl für den Zugriff mit dem Admin-Passwort als auch mit dem Admin-User-Token – es vertraut nur auf den `CF-Connecting-IP`-Header von Cloudflare und lehnt Anfragen ohne diesen Header ab.

## E-Mail-Bezogene Variablen {#email-related-variables}

| Variablenname                         | Typ      | Erforderlich | Beschreibung                                                                                                                                                                                                       | Standardwert / Wenn nicht gesetzt | Beispiel                                   |
| ------------------------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------- |
| `PREFIX`                              | Text      | Kein       | Standardpräfix für neue `email address`-Namen                                                                                                                                                                      | Leer; kein Präfix     | `tmp`                                     |
| `MIN_ADDRESS_LEN`                     | Zahl    | Kein       | Minimale Länge des Namens `email address`                                                                                                                                                                            | `1`                  | `1`                                       |
| `MAX_ADDRESS_LEN`                     | Zahl    | Kein       | Maximale Länge des Namens `email address`                                                                                                                                                                            | `30`                 | `30`                                      |
| `DISABLE_CUSTOM_ADDRESS_NAME`         | Text/JSON | Kein       | Deaktivieren der benutzerdefinierten E-Mail-Adressnamen; wenn aktiviert, können Benutzer keine benutzerdefinierten Namen eingeben, und diese werden automatisch generiert.                                                                                            | `false`              | `true`                                    |
| `DISABLE_ADDRESS_UPDATED_AT`          | Text/JSON | Kein       | Stoppe die individuelle und allgemeine Adressaktivität, stelle die Keep-Alive-Updates ein und deaktiviere die integrierte manuelle sowie geplante Reinigung von inaktiven Adressen. Die ursprünglichen Adresszeitstempel, Passwortoperationen und andere Reinigungsregeln bleiben unverändert. | `false` | `true` |
| `ADDRESS_CHECK_REGEX`                 | Text      | Kein       | Regulärer Ausdruck für den `email address`-Namen, nur zur Validierung verwendet                                                                                                                                             | Leer; keine Überprüfung      | `^(?!.*admin).*`                          |
| `ADDRESS_REGEX`                       | Text      | Kein       | Regulärer Ausdruck wird verwendet, um illegale Symbole in `email address`-Namen zu ersetzen. Verwenden Sie mit Vorsicht, da einige Symbole den Empfang von Post verhindern können                                                                     | `[^a-z0-9]`          | `[^a-z0-9]`                               |
| `DEFAULT_DOMAINS`                     | JSON      | Kein       | Standard-Domains für Benutzer (nicht eingeloggt oder Benutzer ohne zugewiesene Rollen)                                                                                                                                | Wenn zurück zu `DOMAINS` | `["awsl.uk", "dreamhunter2333.xyz"]`   |
| `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` | Text/JSON | Kein       | Bei der Erstellung einer Adresse ohne expliziten Domain wird der erste Standarddomain priorisiert – hauptsächlich im Zusammenhang mit Telegram-Bot-Szenarien.                                                                                        | `false`              | `true`                                    |
| `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` | Text/JSON | Kein     | Stellen Sie sicher, dass die APIs für die Erstellung von Adressen die Domain-Suffix-Matchung verwenden können. Wenn dies aktiviert ist, können `/api/new_address` und `/admin/new_address` auch `foo.example.com` oder `a.b.example.com` akzeptieren, sofern `example.com` erlaubt ist. | `false`, wenn keine Admin-Überrüstung vorhanden ist | `true` |
| `RANDOM_SUBDOMAIN_DOMAINS`            | JSON      | Kein       | Basisdomänen, die zufällige oder manuelle Subdomains ermöglichen; der Zufallsmodus kann `name@abc.com` in `name@<random>.abc.com` verwandeln                                                                                              | `[]`; deaktiviert       | `["abc.com"]`                            |
| `RANDOM_SUBDOMAIN_LENGTH`             | Zahl    | Kein       | Zufällige Subdomänenlänge, gültige Bereich `1-63`                                                                                                                                                                       | `8`                  | `8`                                       |
| `DOMAIN_LABELS`                       | JSON      | Kein       | Für chinesische Domains verwenden Sie DOMAIN_LABELS, um lokalisierte Namen anzuzeigen.                                                                                                                                                 | `[]`; ursprüngliche Namen | `["中文.awsl.uk", "dreamhunter2333.xyz"]` |
| `ENABLE_AUTO_REPLY`                   | Text/JSON | Kein       | Automatische E-Mail-Antworten erlauben. Der Sender-Filter (`source_prefix`) unterstützt drei Modi: leer, um alle Sender zu erfassen, ein Präfix für die `startsWith`-Matchung oder die `/regex/`-Syntax für regex-Matchungen (z. B. `/@example\.com$/`). | `false` | `true` |
| `DEFAULT_SEND_BALANCE`                | Zahl/Text | Kein     | Standardwert für die E-Mail-Sendmenge. Wenn dieser Wert größer als `0` ist, wird er automatisch initialisiert, wenn die Benutzer die Einstellungsseite öffnen oder zum ersten Mal eine E-Mail senden.                                                                   | `0`                  | `1`                                       |
| `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE` | Text/JSON | Kein | Startguthaben nur für Postfächer vergeben, die mit registrierten Konten verknüpft sind. | `false` | `true` |
| `ENABLE_ADDRESS_PASSWORD`             | Text/JSON | Kein       | Erhöhen Sie die Unterstützung für Adresspasswörter; Passwörter werden für neue Adressen erstellt und können für Anmeldung und Änderung verwendet werden.                                                                                            | `false`              | `true`                                    |
| `ADDRESS_PASSWORD_LOGIN_ONLY`         | Text/JSON | Kein       | Nur dann wirksam, wenn `ENABLE_ADDRESS_PASSWORD=true` gesetzt ist. Zeigt nur Passwortanmeldung an und erstellt bei Erstellung, Anmeldung und autorisiertem Zugriff erneuerbare 30-tägige Postfach-JWTs. Alte Zugangsdaten, Links und API-Zugriff bleiben kompatibel. Siehe [Postfach-Sessions](./feature/mail-api#mailbox-password-jwt-validation-and-renewal) | `false` | `true` |
| `ENABLE_AGENT_EMAIL_INFO`             | Text/JSON | Kein       | Zeigen der Zugriffsinformationen des AI-Agenten im Frontend-Dialog „Adresszertifikate & Verbindungsmethoden“ (Adress-JWT, parsed-mail-APIs, Skill-Link)                                                                           | `false`              | `true`                                    |
| `SMTP_IMAP_PROXY_CONFIG`              | JSON      | Kein       | Zeige die SMTP/IMAP-Proxy-Verbindungsinformationen in der Frontend-Dialogbox „Adress- und Zugangsdaten sowie Verbindungsmethoden“ an; nur für Anzeige, startet das Proxy-Dienst nicht, welches separat implementiert werden muss.                         | Leer; versteckt        | Siehe Beispiel unten                         |
| `SEND_MAIL_DOMAINS`                   | JSON      | Kein       | Einschränken, welche Absender-Domains die `SEND_MAIL` Bindung verwenden dürfen                                                                                                                                                     | `[]`; alle Domains erlaubt | `["example.com", "mail.example.com"]` |

> [!NOTE]
> Wenn `DEFAULT_DOMAINS` nicht gesetzt oder als leerer Array konfiguriert ist, weicht es auf `DOMAINS` um.
>
> `RANDOM_SUBDOMAIN_DOMAINS` definiert den Basisdomänenumfang, der von der Frontend-Random- und Manual-Funktion gemeinsam genutzt wird
> Subdomain-Modi. Es erstellt keine Cloudflare-seitige Subdomain-Routing für Sie.
>
> Um E-Mails an Adressen wie `name@<random>.abc.com` zu erhalten, müssen Sie eine Platzhalterkarte hinzufügen.
> `*` MX-Record unter dem Basendomain in DNS**, indem die bestehenden MX-Records des Apex kopiert werden
> Host `*` (behält die Priorität und den Zielort jedes Records). Cloudflare Email Routing tut das nicht
> Übertragen die Apex-Konfiguration auf Subdomains – siehe
> [Cloudflare-E-Mail-Routing — Subdomains](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> docs
> [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035) und
> [Konfigurieren des Subdomain-E-Mail-Adresses](/de/guide/feature/subdomain).
>
> Subdomain-Adressen werden in der Regel nur zur Empfangsverarbeitung verwendet; für die Versendung sollten die Hauptadressen bevorzugt werden.
> Domain.
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` ist unabhängig von diesen Frontend-Modi. Es ermöglicht die API
> Anrufer geben **direkt** Subdomains wie `foo.example.com` unter anderen erlaubten Basendomains an.
>
> Ist die Umgebungsvariable `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` ausdrücklich auf `false` gesetzt, ist die Funktion für die gesamte Instanz deaktiviert.
> In den übrigen Fällen hat die gespeicherte Einstellung in der Admin-Konsole Vorrang.
> Ohne gespeicherte Einstellung wird der Wert der Umgebungsvariable verwendet.
>
> Die Admin-Konsole bietet drei Optionen: **Umgebungsvariable folgen**, **Erzwingt aktivieren** und **Erzwingt deaktivieren**.
> Beim Speichern von **Umgebungsvariable folgen** wird die bisherige Einstellung in der Admin-Konsole gelöscht.
> Danach gilt das Verhalten für eine nicht gesetzte Einstellung.
>
> `SEND_MAIL_DOMAINS` beeinflusst nur den Fallback-Pfad der `SEND_MAIL`-Bindung
> `/admin/send_mail_by_binding`. Es hat keinen Einfluss auf Resend, SMTP oder `verifiedAddressList`.
>
> Beispiel `SMTP_IMAP_PROXY_CONFIG`:
>
> ```json
> {
>   "smtp": { "host": "smtp.example.com", "port": 8025, "starttls": true },
>   "imap": { "host": "imap.example.com", "port": 11143, "starttls": true }
> }
> ```
>
> SMTP und IMAP können verschiedene Hostnamen verwenden, was für Reverse Proxies oder getrennte Port-Mapping-Systeme nützlich ist.

## E-Mail-Empfang – Verwandte Variablen {#email-reception-related-variables}

| Variablenname                   | Typ      | Erforderlich | Beschreibung                                                                                                            | Standardwert / Wenn nicht gesetzt | Beispiel                    |
| ------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------- | -------------------------- |
| `BLACK_LIST`                    | Text      | Kein       | Kommagetrennte Suchbegriffe für Absender. Der Worker sucht unter Beachtung der Groß- und Kleinschreibung nach Teilzeichenfolgen im SMTP-Umschlagabsender und in allen `From`-Adressen. Anzeigenamen bleiben unberücksichtigt. Treffer werden standardmäßig abgewiesen oder auf Wunsch [in den Spam-Ordner verschoben](./feature/admin#received-email-sender-blocklist). | Leer – keine Blockierung | `gov.cn,edu.cn` |
| `ENABLE_CHECK_JUNK_MAIL`        | Text/JSON | Kein       | Ob die Überprüfung von unnötigem Posten aktiviert werden soll, verwendet mit den folgenden zwei Listen                                                | `false`              | `true`                     |
| `JUNK_MAIL_CHECK_LIST`          | JSON      | Kein       | Existenzprüfung; registrierte Fehler/Ergebnisse gelten als unbrauchbar, während `none` und SPF/DKIM `neutral` als nicht vorhanden betrachtet werden.  | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `JUNK_MAIL_FORCE_PASS_LIST`     | JSON      | Kein       | Strenge Pass-Prüfung; jeder Item muss explizit `pass` zurückgeben, andernfalls wird er als Unsinn behandelt.                           | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `FORWARD_ADDRESS_LIST`          | JSON      | Kein       | Globale, externe Übertragung über Cloudflare; keine interne Postfachversandnutzung                                | `[]`; deaktiviert       | `["xxx@xxx.com"]`          |
| `REMOVE_EXCEED_SIZE_ATTACHMENT` | Text/JSON | Kein       | Wenn die Anhanggröße mehr als 2 MB beträgt, entfernen Sie sie; das E-Mail könnte dadurch einige Informationen verlieren.                                   | `false`              | `true`                     |
| `REMOVE_ALL_ATTACHMENT`         | Text/JSON | Kein       | Alle Anhänge entfernen; das E-Mail kann aufgrund der Parsing-Prozesse einige Informationen verlieren                                                 | `false`              | `true`                     |
| `ENABLE_MAIL_GZIP`              | Text/JSON | Kein       | Wenn aktiviert, werden neue E-Mails gzip-komprimiert und in `raw_blob` Spalte zum Speichern D1 Datenbankraum; vorhandener Klartext `raw` Daten sind automatisch zum Lesen kompatibel. **Führen Sie zuerst die Datenbankmigration durch ()`Admin -> Quick Setup -> Database -> Migrate Database` oder `POST /admin/db_migration`um sicherzustellen, dass die `raw_blob` Diese Funktion fügt Komprimierungs-/Dekomprimierungs-CPU-Overhead hinzu, so dass es auf einer bezahlten Cloudflare Der Arbeiterplan wird empfohlen.** | `false` | `true` |
| `ENABLE_RAW_MAIL_CHUNKS`        | Text/JSON | Kein       | Wenn aktiviert, werden neue E-Mails, deren Rohinhalt (oder gzip-Daten) mehr als 1.000.000 Bytes beträgt, in Blöcken in der Tabelle `raw_mail_chunks` gespeichert, sodass sie nicht mehr den 2 MB-Satzbeschränkung von D1 überschreiten. **Nur diese Funktion erfordert die Datenbankmigration (`Admin -> Quick Setup -> Database -> Migrate Database` oder `POST /admin/db_migration`); vor der Migration wird die E-Mail wie zuvor gespeichert, auch wenn die Funktion aktiviert ist.** Nach deaktivierung werden neue E-Mails auf die alte Weise gespeichert und chunkierte E-Mails bleiben lesbar. | `false` | `true` |
| `CLEANUP_BATCH_SIZE`            | Zahl    | Kein       | Limit pro Run für eingebaute E-Mail-, Senden- und Adressreinigungsaufgaben, gültige Werte `1-5000`. Kleinere Werte reduzieren die D1-Druck pro Run; größere Werte löschen den Arbeitsstau schneller. | `3000` | `3000` |

> [!NOTE]
> Die Authentifizierungsergebnisse folgen ihren Standards: SPF `none` bedeutet, dass kein verwendbarer Domainname oder SPF-Record gefunden wurde, und SPF `neutral` muss wie `none` behandelt werden. DKIM `none` bedeutet, dass die Nachricht nicht signiert ist, und DKIM `neutral` wird ebenfalls als nicht signiert angesehen. DMARC `none` bedeutet, dass keine anwendbare DMARC-Policy gefunden wurde. Nicht registrierte Ergebnisse und ununterstützte Methode-Versionen werden ignoriert. `JUNK_MAIL_CHECK_LIST` betrachtet diese Ergebnisse als nicht vorhanden, während `JUNK_MAIL_FORCE_PASS_LIST` weiterhin eine explizit unterstützte `pass`-Liste erfordert.
>
> `ENABLE_MAIL_GZIP` erhöht die CPU-Kosten für die Gzip-Kompression beim Schreiben und die Dekompression beim Lesen. Arbeitskräfte im kostenlosen Tarif haben eine größere Wahrscheinlichkeit, die CPU-Grenzen zu erreichen, daher wird vor der Aktivierung eines Pay-Plans ein Abonnement empfohlen.
>
> `Junk mail checking` und `attachment removal` erfordern E-Mail-Parsing, die CPU der freien Stufe ist begrenzt, kann zu einem großen Zeitaufwand beim E-Mail-Parsing führen
>
> Wenn Sie stärkere E-Mail-Parsing-Fähigkeiten wünschen
>
> Siehe [Konfigurieren des Workers, um WASM für die E-Mail-Parsing verwenden zu lassen](/de/guide/feature/mail_parser_wasm_worker)

## Webhook-Bezogene Variablen {#webhook-related-variables}

| Variablenname    | Typ      | Erforderlich | Beschreibung                                       | Standardwert / Wenn nicht gesetzt | Beispiel            |
| ---------------- | --------- | -------- | ------------------------------------------------- | -------------------- | ------------------ |
| `ENABLE_WEBHOOK` | Text/JSON | Kein       | Ob Webhook aktiviert werden soll                         | `false`              | `true`             |
| `FRONTEND_URL`   | Text      | Kein       | Frontend-URL, verwendet zur Versendung von Webhook-E-Mail-URLs | Leer                | `https://xxxx.xxx` |
| `BACKEND_URL`    | Text      | Kein       | Öffentliche Basis-URL des Backends für signierte Anhängelinks | Leer; URL der Anhänge werden weggelassen | `https://temp-email-api.example.com` |

> [!NOTE]
> Die Webhook-Funktionalität erfordert die Parsung von E-Mails, die CPU im kostenlosen Tarif ist begrenzt – dies kann zu langen Timeoutzeiten bei der E-Mail-Parsung führen.
>
> Wenn Sie stärkere E-Mail-Parsing-Fähigkeiten wünschen
>
> Siehe [Konfigurieren des Workers, um WASM für die E-Mail-Parsing verwenden zu lassen](/de/guide/feature/mail_parser_wasm_worker)

## Benutzerbezogene Variablen {#user-related-variables}

| Variablenname                         | Typ      | Erforderlich | Beschreibung                                                                                          | Standardwert / Wenn nicht gesetzt | Beispiel   |
| ------------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `USER_DEFAULT_ROLE` | Text | Kein | Standardrolle bei der Registrierung mit E-Mail-Verifizierung oder der ersten Anmeldung über OAuth2. Nie auf `ADMIN_USER_ROLE` setzen. | Leer; keine Rolle zugewiesen | `vip` |
| `ADMIN_USER_ROLE`                     | Text      | Kein       | Benutzer, deren Rolle `ADMIN_USER_ROLE` entspricht, können den Admin-Console zugänglich machen.                               | Leer – keine Rolle gewährt Admin-Zugriff | `admin` |
| `USER_ROLES`                          | JSON      | Kein       | Benutzerrolle-Liste mit individuellen Eigenschaften; `role` ist ein benutzerdefinierter Name, während `vip` und `admin` nur Beispiele sind.             | `[]`                 | Siehe unten |
| `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` | Text/JSON | Kein       | Deaktivieren der Erstellung von anonymen Benutzer-Postfächer; wenn aktiviert, können Benutzer Adressen nur nach Anmeldung erstellen   | `false`              | `true`    |
| `NO_LIMIT_SEND_ROLE`                  | Text      | Kein       | Rollen, die unbegrenzte E-Mails senden können, mehrere Rollen getrennt durch Kommas                             | Leer; alle Rollen führen Balance-Prüfungen durch | `vip,admin` |

> [!NOTE] USER_ROLES Benutzerrolenkonfiguration
>
> - Rolennamen werden vom Depliator definiert; `vip` und `admin` in den Beispielen sind keine eingebauten Rollen. `USER_DEFAULT_ROLE`, `ADMIN_USER_ROLE` und `NO_LIMIT_SEND_ROLE` beziehen sich auf diese Konfigurationen mit demselben Rolennamen.
> - Wenn `domains` leer ist, wird `DEFAULT_DOMAINS` verwendet; wenn `DEFAULT_DOMAINS` ebenfalls leer ist, weicht es auf `DOMAINS` aus.
> - Wenn der Präfix null ist, wird der Standardpräfix verwendet; wenn der Präfix eine leere Zeichenfolge ist, wird kein Präfix verwendet.
>
> Bei der Implementierung über die Benutzeroberfläche konfigurieren Sie `USER_ROLES` in folgendem Format: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`
>
> Bei der Implementierung über die CLI verweisen Sie auf `worker/wrangler.toml.template` und konfigurieren `USER_ROLES` in folgendem Format: `[{ domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "vip", prefix = "vip" }, { domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "admin", prefix = "" }]`

## Web-Bezogene Variablen {#web-related-variables}

| Variablenname              | Typ        | Erforderlich | Beschreibung                                                              | Standardwert / Wenn nicht gesetzt | Beispiel               |
| -------------------------- | ----------- | -------- | ------------------------------------------------------------------------ | -------------------- | --------------------- |
| `DEFAULT_LANG`             | Text        | Kein       | Standardsprache für die Worker-Fehlermeldungen, unterstützt `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`                | Allgemeine APIs weichen auf `en` um; Telegram weicht auf `zh` um. | `zh` |
| `TITLE`                    | Text        | Kein       | Benutzerdefinierte Frontend-Seiten-Titel für Webseiten, unterstützt HTML                        | In内置e Lokalisierte Titel | `Custom Title`    |
| `ANNOUNCEMENT`             | Text        | Kein       | Anzeige für eine benutzerdefinierte Frontend-Seite, unterstützt HTML                         | Leer; versteckt        | `Custom Announcement` |
| `ALWAYS_SHOW_ANNOUNCEMENT` | Text/JSON   | Kein       | Sollten immer eine Ankündigung angezeigt werden, auch wenn sie unverändert bleibt?               | `false`              | `true`                |
| `COPYRIGHT`                | Text        | Kein       | Benutzerdefinierter Footer-Text für den Frontend, unterstützt HTML                               | `Dream Hunter`       | `Custom Copyright`    |
| `ADMIN_CONTACT`            | Text        | Kein       | Admin-Kontaktinformationen – kann jede beliebige Zeichenfolge sein                             | Leer; versteckt        | `xxx@gmail.com`       |
| `DISABLE_SHOW_GITHUB`      | Text/JSON   | Kein       | Global den GitHub-Link verbergen                                            | `false`; sichtbar     | `true`                |
| `DISABLE_SHOW_GITHUB_FOR_USER` | Text/JSON | Kein     | Verbergen Sie den GitHub-Link für normale Benutzer, während er für Admin-Benutzer sichtbar bleibt | `false`; sichtbar | `true` |
| `STATUS_URL`               | Text        | Kein       | URL der Statusüberwachungsseite – zeigt den Statusmenüknopf, wenn konfiguriert     | Leer; versteckt        | `https://status.example.com` |
| `CF_TURNSTILE_SITE_KEY`    | Text/Geheimnis | Kein       | Turnstile-CAPTCHA-Konfiguration (für die Erstellung neuer Adressen, Registrierungscodes usw.) | Leer; verwandte Überprüfungen deaktiviert | `xxx` |
| `CF_TURNSTILE_SECRET_KEY`  | Text/Geheimnis | Kein       | Turnstile-CAPTCHA-Konfiguration (für die Erstellung neuer Adressen, Registrierungscodes usw.) | Leer; verwandte Überprüfungen deaktiviert | `xxx` |
| `ENABLE_GLOBAL_TURNSTILE_CHECK` | Text/JSON | Kein   | Erhöhen Sie den globalen Turnstile-CAPTCHA für alle Anmeldungsformulare (Anmeldung für Administrator, Anmeldung für Benutzer, Anmeldung mit Adresspasswort), erfordert Turnstile-Schlüssel. | `false` | `true` |

## Telegram-Bot-Bezogene Variablen {#telegram-bot-related-variables}

| Variablenname        | Typ      | Erforderlich | Beschreibung                                                                 | Standardwert / Wenn nicht gesetzt | Beispiel |
| -------------------- | --------- | -------- | --------------------------------------------------------------------------- | -------------------- | ------- |
| `TELEGRAM_WEBHOOK_SECRET` | Secret | Nein | Authentifiziert Telegram-Webhook-Zustellungen. Für ältere Installationen kann der Wert leer bleiben, indem das Secret nicht gesetzt wird. [Telegram](./feature/telegram.md#webhook-authentication) | — | — |
| `TG_MAX_ADDRESS`     | Zahl    | Kein       | Maximaler Anzahl der Postfächer, die an den Telegram-Bot gebunden werden können           | `5`                  | `5`     |
| `TG_BOT_INFO`        | Text      | Kein       | Vordefinierte Bot-Informationen können die Webhook-Latenzzeit reduzieren                              | Leer; abgefragt bei Ausführung | `{}` |
| `TG_ALLOW_USER_LANG` | Text/JSON | Kein       | Erlaubt Benutzern den Wechsel der Sprache über den `/lang` Befehl                          | `false`              | `true`  |
| `ENABLE_TG_PUSH_ATTACHMENT` | Text/JSON | Kein | Erhöhen Sie die Möglichkeit, E-Mail-Anhänge per Telegram-Push zu senden – mit einer Obergrenze von 50 MB pro Datei. | `false` | `true` |

> [!NOTE]
> Die Telegram-Funktionalität erfordert die Parsierung von E-Mails, der kostenlose CPU-Plan ist begrenzt – dies kann zu langen Timeoutzeiten bei der E-Mail-Parsierung führen.
>
> Wenn Sie stärkere E-Mail-Parsing-Fähigkeiten wünschen
>
> Siehe [Konfigurieren des Workers, um WASM für die E-Mail-Parsing verwenden zu lassen](/de/guide/feature/mail_parser_wasm_worker)

## Variablen für die E-Mail-Weiterleitung {#email-forwarding-related-variables}

Admin- oder `SUBDOMAIN_FORWARD_ADDRESS_LIST`-Regeln, die Adressen unter den in `DOMAINS` aufgelisteten Domains zielgenau verwenden, nutzen die gleiche Verarbeitung für Speicherung, Extraktion und Benachrichtigungen, aber geben keine Weiterleitung oder automatische Antwort mehr aus. Unbekannte Adressen folgen der bestehenden Einstellung „Empfänger-Ablehnung“. Die Originale werden standardmäßig aufbewahrt; aktivieren Sie die Option „Original löschen nach Versand“ in einer Regel, um das aktuelle Original nach erfolgreichem Versand am Ende der Postversandabwicklung zu löschen. `FORWARD_ADDRESS_LIST` versendet nur an externe Adressen über Cloudflare und verwendet keine interne Postfachversandverfahren. Keine Datenbankmigration ist erforderlich.

| Variablenname                     | Typ | Erforderlich | Beschreibung                                                                              | Standardwert / Wenn nicht gesetzt | Beispiel   |
| --------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------- | -------------------- | --------- |
| `SUBDOMAIN_FORWARD_ADDRESS_LIST`  | JSON | Kein       | Subdomain/Regel-Fernleitungskonfiguration, unterstützt Filterung nach Domain und Quell-Regex  | `[]`; deaktiviert       | Siehe unten |

> [!NOTE] SUBDOMAIN_FORWARD_ADDRESS_LIST Konfiguration
>
> v1.2.0 fügte die Felder `sourcePatterns` und `sourceMatchMode` hinzu, um nach dem Sender-Adresse-Regex zu filtern:
>
> - `domains`: Liste der Zieldomains – wenn leer, passen alle Domains.
> - `forward`: Weiterleitungsadresse
> - `deleteOriginal`: Löscht das Original am Ende der Postverarbeitung, sobald diese Regel erfolgreich ist (optional, Standardwert `false`; selbstübermittelte Nachrichten und Fehler löschen es nicht; Links zu den ursprünglichen Posten und Anhängen funktionieren nach der Löschung nicht mehr)
> - `sourcePatterns`: Liste der Regex für Quelladressen (optional)
> - `sourceMatchMode`: Matchmodus, `any` (jeden passenden Wert finden, Standardwert) oder `all` (alle passenden Werte finden)
> - `recipientPatterns`, `recipientMatchMode`: Optionale Empfänger-Regex-Liste und `any` (Standard) / `all`-Matching-Modus, mit dem gleichen Verhalten wie Absenderfilter
>
> Domain-, Absender- und Empfänger-Filter müssen alle übereinstimmen; leere Filter werden ignoriert. Die Regex-Matchung ist gegenüber der vollen Adresse nicht an Groß-/Kleinschreibung gebunden, sondern nur an die MIME-Header. Zum Beispiel leitet `{"domains":["example.com"],"forward":"admin@example.com","recipientPatterns":["^[^@]*admin[^@]*@"]}` die Empfänger, die den Begriff `admin` enthalten, zur internen Admin-Postfach. Deaktivieren „Blockieren der Empfang von E-Mails von unbekannten Adressen“, wenn der ursprüngliche Empfänger keine registrierte Postfachadresse ist. Das bestehende Verhalten bei Ablehnung, Weiterleitung und Löschung bleibt unverändert; keine Datenbankmigration ist erforderlich.
>
> Weiterleitungsmuster sind auf 200 Zeichen begrenzt. Prüfen Sie reguläre Ausdrücke auf aufwendiges Backtracking. Die Längenbegrenzung allein verhindert kein ReDoS.
>
> ```toml
> SUBDOMAIN_FORWARD_ADDRESS_LIST = """
> [
>     {"domains":[""],"forward":"xxx1@xxx.com"},
>     {"domains":["subdomain-1.domain.com","subdomain-2.domain.com"],"forward":"xxx2@xxx.com"},
>     {"domains":["example.com"],"forward":"admin@xxx.com","sourcePatterns":[".*@github.com",".*@gitlab.com"],"sourceMatchMode":"any"}
> ]
> """
> ```

## Andere Variablen {#other-variables}

| Variablenname           | Typ      | Erforderlich | Beschreibung                                                                                                                                                                                                                                                   | Standardwert / Wenn nicht gesetzt | Beispiel   |
| ----------------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `ENABLE_ANOTHER_WORKER` | Text/JSON | Kein       | Ob andere Worker E-Mails verarbeiten dürfen                                                                                                                                                                                                             | `false`              | `true`    |
| `ANOTHER_WORKER_LIST`   | JSON      | Kein       | - Konfiguration für andere Worker, um E-Mails zu verarbeiten; mehrere Worker können konfiguriert werden <br/> - Filterung nach Schlüsselwörtern und Aufruf des Methoden des gebundenen Arbeiters (der Standardmethodennamen ist `rpcEmail`)<br/> - `keywords` ist erforderlich; andernfalls wird der Worker nicht aktiviert | `[]` | Siehe unten |

> [!NOTE]
> `ANOTHER_WORKER_LIST` Konfigurationsbeispiel
>
> ```toml
> #ANOTHER_WORKER_LIST ="""
> #[
> #    {
> #        "binding":"AUTH_INBOX",
> #        "method":"rpcEmail",
> #        "keywords":[
> #            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
> #            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
> #        ]
> #    }
> #]
> #
> ```
