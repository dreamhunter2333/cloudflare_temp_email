# Häufige Fragen {#faq}

> [!NOTE] Hinweis
> Falls Sie hier keine Lösung finden, suchen Sie bitte nach oder stellen Sie eine Anfrage in `Github Issues`, oder fragen Sie in der Telegram-Gruppe.

## Allgemein {#general}

| Problem                                                  | Lösung                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| E-Mails an autorisierte Versandadressen mit Cloudflare Workers senden | Verwenden Sie die API von CF zur Versandaufgabe – nur Adressen, die an CF gebunden sind, werden unterstützt, d.h. Adressen für das E-Mail-Fernleiten von CF. |
| Mehrere Domains binden                               | Jeder Domain muss eine E-Mail-Rücksendung an die Arbeitsstation konfigurieren.                                         |
| Das Subdomain kann E-Mails nicht empfangen                         | Subdomains müssen die E-Mail-Routing-Funktion **separat** auf Cloudflare aktiviert sein, mit eigenen DNS-Records und einer Catch-all-Regel. Die Aktivierung nur auf dem Hauptdomain schließt die Subdomains nicht ab. Siehe [E-Mail-Routing](/de/guide/email-routing) |
| Die Wiederverwendung einer vorher verwendeten Postfach zeigt, dass die Adresse bereits existiert | Die Adresse kann nach ihrem Ablauf oder nach dem Entbinden von einem anderen Benutzer neu erstellt oder gebunden worden sein, sodass ein normaler Benutzer sie nicht direkt zurückholen kann. Wenn Sie Zugriff auf die Admin-Rechte haben, finden Sie die Adresse in der Admin-Adressliste, erhalten die Adresszertifikate und binden sie anschließend erneut an den Zielbenutzer. |

## Probleme mit dem Worker {#worker-related}

| Problem                                                              | Lösung                                                                    |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Uncaught Error: No such module "path". imported from "worker.js"` | [Referenz](/de/guide/ui/worker)                                            |
| `No such module "node:stream". imported from "worker.js"`          | [Referenz](/de/guide/ui/worker)                                            |
| `Subdomain cannot send emails`                                     | [Referenz](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515) |
| `Failed to send verify code: No balance`                           | Setze unbegrenzte E-Mails im Admin-Konsole oder erhöhe den Quotenpunkt auf der Seite für Sendenberechtigungen |
| `GitHub OAuth unable to get email` / `[400]: Failed to get user email from OAuth2 provider` | Das GitHub-Template liest das `email`- Feld aus `https://api.github.com/user`. Wenn der GitHub-Konto seine öffentliche E-Mail nicht zeigt, ist dieses Feld `null`. Wählen Sie ein `Public email` im GitHub-Profil aus, oder ändern Sie `User Info URL` auf `https://api.github.com/user/emails`, `User Email Key` auf `$[?(@.primary==true)].email` und `Scope` auf `user:email`. |
| `Cannot read properties of undefined (reading 'map')` während der Seiteninitialisierung | Prüfen Sie zunächst, ob `/open_api/settings` gültige Daten zurückgibt. Bei einer direkten Worker-Implementierung bedeutet das in der Regel, dass die Worker-Variablen nicht richtig konfiguriert sind. Überprüfen Sie daher Variablen im JSON-Format wie `DOMAINS` und `ADMIN_PASSWORDS`. Falls dies bei einer Pages-Implementierung auftritt, weil die Anfragen an den falschen Backend-Address gehen, fahren Sie mit dem untenstehenden Abschnitt zur Fehlerbehebung für Pages fort. |
| Der Worker-Backend öffnet sich als `OK`, aber jede Frontend-Anfrage zeigt `Network Error`. | Öffnen Sie zunächst die Frontend-App in einer incognito-Tab, um einen gespeicherten alten Frontend-Bundle auszuschließen. Stellen Sie anschließend sicher, dass die Sicherheitsmodi von Cloudflare wie „即攻击“ (Under Attack), „Bot Fight“ oder „Managed Challenge“ nicht auf den API-Domain angewendet werden; diese Browser-Challenges blockieren XHR/API-Anfragen und zeigen sich als `Network Error`. |
| Mail plötzlich nicht mehr ankommt, löscht ein paar Mails macht es wieder funktioniert, und Worker Logs zeigen `D1_ERROR: Exceeded maximum DB size` | Die D1-Datenbank hat ihre Größe pro Datenbank erreicht und kann `raw_mails` nicht mehr schreiben. Alte Mails löschen, automatische Bereinigung in der Admin-Konsole aktivieren und sicherstellen, dass der Worker einen `Settings -> Trigger Events -> Cron Triggers`-Zeitplan hat; andernfalls werden die Einstellungen für die Admin-Bereinigung nicht automatisch ausgeführt. |

## Verwandte Seiten {#pages-related}

| Problem           | Lösung                                                  |
| --------------- | --------------------------------------------------------- |
| `Network Error` | Erstellen Sie eine anonyme Nutzung oder löschen Sie den Browser-Cache sowie den DNS-Cache; anschließend überprüfen Sie die fehlerhafte Anfrage-URL, den Statuscode und den Antwortkörper im Netzwerk-Panel der Browser-DevTools. |
| Die Seitendeployment zeigt den `map`-Fehler an, oder API-Anfragen wie `/admin/users` / `/admin/new_address` liefern `405 Method Not Allowed`. | Dies wird in der Regel durch eine falsche Adresse für Frontend- und Backend-Server verursacht. Überprüfen Sie `VITE_API_BASE` – die URL, die bei der Erstellung des Zips in der UI-Anleitung eingegeben wurde – oder `FRONTEND_ENV`: Bei getrennten Frontend-/Backend-Deploymenten, die direkt mit dem Worker arbeiten, sollte es die Root-URL der Backend-Worker-API sein, die mit `https://` beginnt und kein Ende `/` enthält; wenn Sie `PAGE_TOML` verwenden, um Backend-Anfragen über Page-Funktionen zu proxyn, kann `VITE_API_BASE` leer bleiben, um Anfragen mit gleicher Origin zu verwenden. Siehe [Frontend-Deployment auf Pages](/de/guide/ui/pages) |
| Die Seite aktualisieren oder direkt auf `/admin`, `/user` zugreifen führt zu 404 | Dieses Projekt ist eine Single-Page Application (SPA). Wenn Sie die Pages über die Benutzeroberfläche deployen, setzen Sie in den Erweiterten Optionen „Handhabung von „Nicht gefunden““ auf `Single-page application (SPA)`. Siehe [Pages Frontend Deployment](/de/guide/ui/pages) |
| Admin Login zeigt `Network Error` und die Anforderung ist `/open_api/admin_login` | Stellen Sie sicher, dass die Root-URL der Backend-API, die beim Erstellen der Frontend-Zip verwendet wurde, auf den Worker-Domain verweist und nicht auf den Pages-Domain; sie darf keine `/admin`, `/api` oder einen Endung `/` enthalten. Bestätigen Sie außerdem, dass die Antwort keine Cloudflare-Sicherheitschallenge-Seite ist. |

## E-Mail-Sendung {#email-sending-related}

| Problem           | Lösung                                                  |
| --------------- | --------------------------------------------------------- |
| Setze `DEFAULT_SEND_BALANCE`, aber es wird immer noch `No balance` angezeigt. | Erneuern Sie die Einstellungsseite oder versuchen Sie zunächst erneut eine Sendung. Wenn `DEFAULT_SEND_BALANCE > 0` ist, initialisiert das System nur automatisch die Standardquoten für Adressen, die **noch keine `address_sender`-Spalte haben**; bestehende Spalten – einschließlich der alten `balance = 0 && enabled = 0`-Spalten, der von Administratoren deaktivierten Spalten und der von Administratoren bearbeiteten Spalten – werden vom Betriebssystem nie verändert und müssen von einem Administrator manuell wiederhergestellt werden (aktivieren + Quoten setzen). Alternativ können Sie die Adresse in der „Liste der Adressen ohne Limit“ im Admin-Konsole hinzufügen oder `NO_LIMIT_SEND_ROLE` konfigurieren. |
| Fehler: `Please enable resend or smtp for this domain` | Sie müssen zuerst `RESEND_TOKEN` oder `SMTP_CONFIG` konfigurieren. Siehe [E-Mail-Senden konfigurieren](/de/guide/config-send-mail). |
| `SMTP_CONFIG` ist konfiguriert, aber die Sendung scheitert. | Stellen Sie sicher, dass der JSON-Schlüssel **Ihr eigener Versanddomain** ist (z. B. `your-domain.com`), nicht der Beispieldomain `awsl.uk`. Siehe [E-Mail-Versand konfigurieren](/de/guide/config-send-mail#send-emails-using-smtp) |

## Mitteilungsclientbezogene Inhalte {#mail-client-related}

| Problem           | Lösung                                                  |
| --------------- | --------------------------------------------------------- |
| Setzen Sie `ENABLE_ADDRESS_PASSWORD`, aber Foxmail/Outlook kann nicht angemeldet werden | `ENABLE_ADDRESS_PASSWORD` aktiviert nur die Web-API „Adress-Passwort-Anmeldung“. Es bietet **NICHT** einen standardmäßigen IMAP/SMTP-Dienst. Um Mailclients zu verwenden, müssen Sie den [SMTP/IMAP Proxy Service](/de/guide/feature/config-smtp-proxy) einrichten. |

## Telegram Bot {#telegram-bot}

| Problem                                                                      | Lösung                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Telgram Bot failed to get email: 400: Bad Request:BUTTON_URL_INVALID`    | Die URL der tg Mini-App ist falsch – es sollte die URL der Seiten sein.          |
| `Telegram bot bind error: bind adress count reach the limit`               | muss die Arbeitsvariablen `TG_MAX_ADDRESS` festlegen                   |

## Github Actions {#github-actions}

| Problem                                                      | Lösung                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Upstream Sync` meldet `workflow scope or permission to merge` | Dem Token fehlt die Berechtigung zum Synchronisieren von Workflow-Dateien. `UPSTREAM_SYNC_TOKEN` mit `Contents: Read and write` und `Workflows: Read and write` für Ihre Gabel; siehe [Auto-Update-Konfiguration](/de/guide/actions/auto-update). Alternativ kann verwendet werden `Sync fork` auf der Repository-Homepage zum manuellen Synchronisieren |
| Nach der Deployment durch Github Action zeigt CF immer die Vorhersage-Branch an | Gehen Sie zu den Einstellungen der CF-Pages, um sicherzustellen, dass die Frontend-Fork der GitHub Action-Frontend-Deploys Fork entspricht. |
| Verwenden Sie GitHub Actions für die automatische Aktualisierung, während Sie Backend-Anfragen über Page Functions weiterleiten. | Ermöglichen Sie die `Deploy Frontend with page function` Workflow und Konfiguration der `PAGE_TOML` Geheimnis. Kopie `pages/wrangler.toml` in `PAGE_TOML`, dann ändern `service` Dieser Workflow verwendet die gleichen Ursprungsanforderungen und benötigt keine `FRONTEND_ENV` |
