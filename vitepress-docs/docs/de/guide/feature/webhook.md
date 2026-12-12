# Webhooks einrichten {#configure-webhook}

> [!NOTE]
> Wenn Sie den Webhook verwenden möchten, verbinden Sie bitte zuerst `KV` und konfigurieren Sie die `worker`-Variablen `ENABLE_WEBHOOK = true`.
>
> Wenn Sie möchten, dass der Webhook bessere E-Mail-Parsing-Fähigkeiten hat, besuchen Sie [Configure den Worker, um WASM für die E-Mail-Parsing zu verwenden](./mail_parser_wasm_worker).

## Einschränkungen für Webhook-URLs

Webhook-URLs müssen öffentliche `http`/`https`-Adressen ohne eingebettete Zugangsdaten sein. Localhost, private, Link-Local- (einschließlich Cloud-Metadaten) und andere IP-Adressen für besondere Zwecke werden beim Aktivieren, Testen und Zustellen abgelehnt. Weiterleitungen werden nicht gefolgt: Ersetzen Sie eine bestehende URL, die auf eine Weiterleitung angewiesen ist, durch das endgültige Ziel. Ein deaktivierter Webhook mit einer alten blockierten URL kann weiterhin gespeichert (ausgeschaltet) werden, aber das erneute Aktivieren wird abgelehnt, bis die URL korrigiert ist. Eine fehlgeschlagene Zustellung verhindert nicht den Versand anderer Webhooks für dieselbe E-Mail.

## Voraussetzungen {#prerequisites}

Sie müssen Ihre eigene `webhook service` einrichten oder eine `third-party platform` verwenden. Dieser Dienst muss in der Lage sein, `POST`-Anfragen zu empfangen und `json`-Daten zu analysieren.

Dieses Projekt verwendet [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher) als Beispiel für einen Webhook-Dienst.

- Sie können den von [msgpusher.com](https://msgpusher.com) bereitgestellten Service nutzen.
- Sie können das `message-pusher`-Dienstprogramm auch selbst hosten, siehe [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher)

## Admin: Globale Webhook konfigurieren {#admin-configure-global-webhook}

![Telegram](/feature/admin-mail-webhook.png)

## Admin: Erlauben Sie die Verwendung von Webhooks per E-Mail {#admin-allow-email-to-use-webhook}

![Telegram](/feature/admin-webhook-settings.png)

## Konfigurieren Sie den Webhook für eine bestimmte E-Mail {#configure-webhook-for-a-specific-email}

![Telegram](/feature/address-webhook.png)

## E-Mail-Filterungen {#mail-filters}

![Webhook-Filter-Editor](/feature/webhook-filter.webp)

Fügen Sie Bedingungen in den Einstellungen des Admin-Mail-Webhooks oder des Postfach-Webhooks hinzu. Jeder Webhook berechnet seinen eigenen Filter unabhängig. Ein Mismatch überspringt nur diesen Webhook; die E-Mail-Speicherung, die Schwarze Liste, die Weiterleitung und Telegram-Notifizierungen sind unbeeinträchtigt. Es sind keine neuen Umgebungsvariablen oder Datenbankmigrationen erforderlich.

Die Ausdrucksform wird zusammen mit `url`, `headers` und `body` in einer optionalen `filter`-Eigenschaft gespeichert, nicht innerhalb des Body-Templates. Fehlende oder `null` Filter bewahren das bestehende Verhalten: jede Nachricht wird gesendet. Die visuelle und die JSON-Editor nutzen dieselbe Struktur:

```json
{
  "filter": {
    "operator": "and",
    "children": [
      { "field": "from", "operator": "regex", "value": "@example\\.com>$", "options": { "flags": "i" } },
      {
        "operator": "and",
        "children": [
          {
            "operator": "or",
            "children": [
              { "field": "subject", "operator": "contains", "value": "ALERT" },
              { "field": "subject", "operator": "regex", "value": "^DOWN\\b", "options": { "flags": "i" } }
            ]
          },
          {
            "operator": "not",
            "children": [{ "field": "text", "operator": "contains", "value": "maintenance" }]
          }
        ]
      }
    ]
  }
}
```

Im JSON-Editor der Seite geben Sie nur die Ausdrucksformel innerhalb von `filter` ein, ohne den äußeren `filter`-Umhüllungstext.

Die Wurzel und alle Kinder teilen denselben Selector für den Regeltyp: Bedingung, UND, ODER, NICHT. AND/OR hat genau zwei Felder, und NOT hat einfach nur eines; Kinder können in Nesting verwendet werden. Logische Knoten beginnen mit leeren Spalten, und unvollständige Regeln können nicht gespeichert werden. Das Löschen eines Kindes leert seinen Platz; das Löschen des Wurzelelements deaktiviert die Filterung. Die Umstellung auf AND/OR behält die Kinder bei; die Umstellung auf einen anderen Typ startet einen neuen Knoten.

Die Deaktivierung des Webhookes bewahrt den letzten gespeicherten Filter – oder keinen Filter, falls keiner vorhanden war. Das Umstellen entfernt keine JSON- oder visuellen Entwürfe auf der aktuellen Seite; die Deaktivierung wird wieder aktiviert, um den Entwurf zu korrigieren und zu speichern.

### Felder und Operatoren {#fields-and-operators}

| Feld | Bedeutung |
| --- | --- |
| `from` | Gesendeter, der ausgewertet wurde, identisch mit `${from}` im Körper, z. B. `GitHub <notifications@github.com>`; verwenden Sie „contains“, um einen Namen oder eine E-Mail-Adresse zu finden |
| `to` | Eigene Lieferadresse, nicht der Absender-Header |
| `subject` | Verarbeiteter Subjekt |
| `text` / `html` | Geschnittenes Einfachtext-/HTML; fehlendes Inhalt ist eine leere Zeile. Sucht nicht nach rohem MIME- oder Anhanginhalt |
| `header.List-ID`, usw. | Alle Werte eines benannten Heads; die Headsnamen sind case-unabhängig. Typen für benutzerdefinierte Felder im Feldauswahlmodus eingeben |

- `and` / `or` erfordern genau zwei Kinder; `not` erfordert genau einen. Die Kinder können versteckt sein, und der Wurzelknoten kann auch eine einzelne Feldbedingung sein. Die Kinder dürfen nicht `null` sein; verwenden Sie die Versteckung, um drei oder mehr Bedingungen zu kombinieren.
- `regex` verwendet den nativem JavaScript `RegExp`; standardmäßig ist die Unterscheidung zwischen Groß- und Kleinschreibung aktiv. Optional `options.flags`: `i` (kein Unterschied bei Groß-/Kleinschreibung), `m` (mehrzeilige Anker), `s` (Punkte erkennen neue Zeilen). JavaScript-Lookahead- und Rückreferenzen werden unterstützt; der Backend kompiliert und validiert Ausdrücke beim Speichern. Benutzer-Skripte werden niemals ausgeführt.
- Die native Regex-Technik garantiert keinen linearen Ausführungszeitverlauf; die Regellänge und die Knotenbeschränkungen beseitigen die Risiken von Rückverfolgungen nicht. Verwenden Sie einfache Ausdrücke und vermeiden Sie eingebettete Wiederholungen oder andere kostspielige Muster, die den Worker-CPU-aufwand er
- Für wiederholte Header gilt: Jeder passende Wert erfüllt die Bedingung; die Verwendung von `not` erfordert, dass alle Werte nicht passen. Fehlende Header sind leere Listen und passen zu keinem Wert. Die Filterung ersetzt keine Senderauthentifizierung und ersetzt auch nicht SPF/DKIM/DMARC.
- Einschränkungen: 8 Ebenen, 100 Knoten, 100 Zeichen pro Feldname, 500 Zeichen pro Wert. Die Frontendseite prüft nur die von dem Editor unterstützte Struktur, Felder und Optionen-Keys; sie kompiliert keine Regex-Regeln. Das Backend überprüft die Regex-Syntax und die Flaggen beim Speichern oder Überprüfen der Regeln. Fehler werden auf der Seite angezeigt, ohne die gespeicherten Einstellungen zu überschreiben. Die bestehende Test-Aktion wird von Filterdrafts nicht beeinflusst.
- Fehler bei der Parsierung/Evaluation überspringen den Webhook und melden einen Fehler; `not` kann Fehler nicht in Treffer umwandeln. Konfigurationen ohne Filter behalten den alten Pfad. Bestehende Body-Variablen und die Darstellung bleiben unverändert.

Die Entfernung der Anhänge führt eine Neuerstellung der E-Mail durch, wobei der bestehende Fluss beibehalten wird. Anschließend werden alle ursprünglichen From-Header in ihrer ursprünglichen Reihenfolge wiederhergestellt, anstatt der SMTP-U Wenn die ursprüngliche Nachricht keinen Absender-Header hat, wird die generierte Zeile entfernt. Fehlendes oder ungültiges Aus verhindert nicht das Entfernen von Anhängen, und die Zustellungsfilterung und die Überprüfung von gespeicherten E-Mails verwenden die gleichen `from` und `header.From`. Andere Header, Themen und Inhalt-Encoding behalten ihre bestehende Verarbeitung bei, ohne eine byte-für-byte-Äquivalenz vor und nach der Entfernung zu garantieren; `to` bedeutet immer die tatsächliche Zustelladresse.

### Textoperatoren und Groß-/Kleinschreibung {#text-operators-and-case-sensitivity}

Wählen Sie das passende Verhalten direkt aus dem Operator-Selector des Filters aus; es gibt keine separaten Checkbox für Fallunterscheidung:

| Fallunabhängig (Standard) | Fälligkeitssensitiv | Bedeutung |
| --- | --- | --- |
| Gleichbedeutend mit `equals` | Gleich (Anfangsbuchstaben-sensitiv) `equalsCaseSensitive` | Ganzen Feld abgleichen |
| Enthält `contains` | Enthält (Anfangs- und Endbuchstaben beachten) `containsCaseSensitive` | Finden Sie den Text überall im Feld |
| Beginnt mit `startsWith` | Beginnt mit `startsWithCaseSensitive` (Anfangsbuchstaben betont) | Passen den Anfang des Feldes an |
| Endet mit `endsWith` | Endet mit `endsWithCaseSensitive` (Anfangsbuchstaben betont) | Passen das Ende des Feldes an |

Zum Beispiel stimmt ein Subjekt von `DOWN service` mit dem Wert `down` mit **Enthält** überein, nicht jedoch mit **Enthält (fallsensibel)**. Die Änderung des Werts auf `DOWN` kommt beiden entsprechend. Verwenden Sie **Nur überprüfen → Spezifizieren ID → Nur überprüfen** im Filterbereich, um die Überprüfung ohne Versand einer Webhook-Anfrage durchzuführen.

JSON und der Selektor verwenden dieselben Operatoren, ohne eine zusätzliche Fallunterscheidung. Fügen Sie diese **Enthält (Fallunterscheidung)**-Bedingung direkt in den JSON-Editor ein:

```json
{ "field": "subject", "operator": "containsCaseSensitive", "value": "DOWN" }
```

Textoperatoren akzeptieren keine `options`. Leere Werte sind erlaubt; zum Beispiel passt **Gleichwertig** mit einer leeren Zeichenkette zu einem leeren Körper. Reguläre Ausdrücke verwenden `options.flags`; geben Sie `i` ein, um Groß-/Kleinschreibung zu ignorieren.

### Testen und Wiederverwendung {#testing-and-reuse}

**Check only** öffnet ein spezielles Dialogfeld im Filterbereich, mit zufälliger E-Mail- oder angegebenem ID-auswahl. Es bewertet den aktuellen Entwurf ohne Webhook-Übertragung. Eine echte E-Mail ist erforderlich, und die Postfachbesitzprüfung gilt für die ausgewählten IDs.

Der ursprüngliche **Test**-Button und das Dialogfeld behalten ihre Funktion: Sie können unabhängig E-Mails auswählen und den konfigurierten Webhook **ohne Anwendung von Filtern** senden – auch wenn der Filter nicht passt oder sein Entwurf ungültig ist. Verwenden Sie es, um die Verbindung und die Darstellung des Körpers zu testen. Die beiden Aktionen haben unabhängige Auswahl- und Ladenzustände für E-Mails. Die tatsächlich eingehenden E-Mails verwenden weiterhin den gespeicherten Filter, um die Zustellung zu bestimmen.

Die dedizierten POST-Anfragen `/api/webhook/check_filter` und `/admin/mail_webhook/check_filter` akzeptieren nur `{ "filter": expression, "mail_id": optionalMailId }` und geben `{ "success": true, "matched": true/false }` zurück. Keine URL, Header oder Inhalt sind erforderlich; keine Anfrage wird gesendet und keine Anhängelinks werden erstellt. Die Weglassen von `filter` erfasst alle E-Mails. Ein echter E-Mail-Post ist erforderlich, und Postfachüberprüfungen können nur die E-Mails dieses Postfach lesen.

Fehler bei der JSON-Parsing in Einstellungen, Regelprüfungen und Versandtests nutzen den vorhandenen globalen Fehlerhandler und geben 500 zurück. Valides JSON mit einer ungültigen Anfrage-Struktur gibt 400 zurück. Saves und Checks lehnen auch ungültige Filter ab, ohne die gespeicherten Einstellungen zu ersetzen.

Die bestehenden `/api/webhook/test` und `/admin/mail_webhook/test` akzeptieren Einstellungen sowie optionalen `mail_id`, und behalten ihre ursprünglichen Abfragen sowie den Versandfluss bei, ohne `filter` zu lesen oder zu validieren. Erfolg gibt `{ "success": true }` zurück; Antworten auf Versandfehler bleiben unverändert. Es gibt keinen `check_only`-Parameter. Zufällige Tests ohne E-Mail behalten den ursprünglichen Beispieldaten; `${to}` in Admin-Tests bleibt `admin@test.com`.

Das generische Backend-Modul `worker/src/utils/filter.ts` enthält `compileFilter(expression, isFieldAllowed, operators)`, welches eine Ausdrucksformel in eine Funktion umwandelt, die Zeichenketten- und Zeichenketten-Array-Felder verarbeitet. Registrieren Sie einen Parameter-Compiler, um die Operatoren zu erweitern. Die E-Mail-spezifische Zuordnung und die Filterung der Zustellliste befinden sich neben den bestehenden Webhook-Verarbeitungsfunktionen in `common.ts`; die Handler befinden sich in den bestehenden Webhook-Settings-API-Dateien und werden direkt von den Routen referenziert. Das generische Frontend `FilterEditor.vue` akzeptiert `v-model`, `fields` und `operators` (einschließlich Definitionen des Option-Editors), ohne auf Webhook-APIs angewiesen zu sein. Der vorhandene `WebhookComponent.vue` konfiguriert Felder, Operatoren und das unabhängige Überprüfungsdialog direkt, ohne einen speziellen Filter-Wrapper für Webhooks. Die bestehende Delivery-Test-Funktion und das Dialog bleiben unverändert. Andere Funktionen können ihre eigene Konfiguration liefern, um den Editor erneut verwenden zu können.

## Webhook-Template-Beispiele {#webhook-template-examples}

### Telegram Bot Push {#telegram-bot-push}

Push-E-Mail-Notifizierungen durch direkte Anrufung der Telegram-Bot-API über Webhook. Geeignet für Szenarien, in denen Sie die vollständige Telegram-Bot-Integration nicht implementieren möchten oder ein benutzerdefiniertes Push-Format benötigen.

- **URL**: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage`
- **Methode**: `POST`
- **Headerzeilen**:

```json
{
    "Content-Type": "application/json"
}
```

- **Inhalt**:

```json
{
    "chat_id": "YOUR_CHAT_ID",
    "text": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

> [!TIP]
> Um Ihren `chat_id` zu erhalten: Senden Sie eine Nachricht an den Bot, besuchen Sie anschließend `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates` und suchen Sie nach dem `chat.id`-Feld in der Antwort.

### WeChat Work Bot Push {#wechat-work-bot-push}

- **URL**: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=YOUR_KEY`
- **Methode**: `POST`
- **Headerzeilen**:

```json
{
    "Content-Type": "application/json"
}
```

- **Inhalt**:

```json
{
    "msgtype": "text",
    "text": {
        "content": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
    }
}
```

### Discord Webhook Push {#discord-webhook-push}

- **URL**: `https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN`
- **Methode**: `POST`
- **Headerzeilen**:

```json
{
    "Content-Type": "application/json"
}
```

- **Inhalt**:

```json
{
    "content": "**New Email**\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

## Webhook-Datenformat {#webhook-data-format}

Fügen Sie die Anhängelinks direkt in den endgültigen Text ein:

- `${attachmentLinks}`: Einfache URLs für alle Anhänge, ein pro Zeile, ohne Filterung nach Dateityp.
- `${attachmentMarkdownLinks}`: Markdown-Links `[filename](URL)` für alle Anhänge, eine pro Zeile, ohne Filterung des Dateityps.

Zum Beispiel `{"content":"Attachments:\n${attachmentMarkdownLinks}"}`. Erweiterte Listen sind leer, ohne Anhänge oder einen Backend-URL. Die Darstellung des Links wird von der Empfängerplattform bestimmt. Die Webhook-Testknöpfe unterstützen auch diese Variablen durch die Anhänge des ausgewählten Test-E-Mails.

`${attachments}` liefert eine JSON-Array mit allen Anhängen, jeder mit `filename`, `mimeType` und `url`. Fügen Sie diesen Platzhalter direkt als JSON-Wert ein, **ohne Anführungszeichen**:

```json
{"attachments": ${attachments}}
```

`{"attachments":[{"filename":"a.png","mimeType":"image/png","url":"https://temp-email-api.example.com/open_api/a/123/0/..."}]}`. E-Mails ohne Anhang liefern `[]`. Die Anhänger-URLs verwenden BACKEND_URL und können direkt verwendet werden. Die Anhängenindex werden in die Signatur aufgenommen, sodass die Änderung eines Index keinen Zugang zu einem anderen Anhängen ermöglicht. Die Links sind vorübergehende Zugangskredite: verwenden Sie HTTPS und teilen Sie sie nicht öffentlich.

Um die URL zu erhalten, müssen Sie die `FRONTEND_URL` des Workers auf Ihre Frontend-Adresse einstellen, oder Sie können die URL selbst erzeugen, indem Sie `id` = `FRONTEND_URL + "?mail_id=" + id` verwenden.

```json
{
    "id": "${id}",
    "url": "${url}",
    "from": "${from}",
    "to": "${to}",
    "subject": "${subject}",
    "raw": "${raw}",
    "parsedText": "${parsedText}",
    "parsedHtml": "${parsedHtml}",
    "attachments": ${attachments},
    "aiExtractType": "${aiExtractType}",
    "aiExtractResult": "${aiExtractResult}",
    "aiExtractResultText": "${aiExtractResultText}"
}
```

Wenn die AI-E-Mail-Extraktion aktiviert ist, können Webhook-Formulare die Platzhalter `aiExtractType`, `aiExtractResult` und `aiExtractResultText` verwenden. Sie sind leere Zeichenketten, wenn kein Extraktionsergebnis verfügbar ist.

Klicken Sie auf **Test**, um eine zufällige E-Mail (Standard) auszuwählen oder eine E-Mail-ID anzugeben. Fehlende angegebene E-Mails liefern einen Fehler – ohne dass auf eine zufällige E-Mail umgeleitet wird. E-Mail-Tests können nur die E-Mails dieser Postfachs verwenden; Administratoren können jede E-Mail auswählen. Die bestehenden Endpunkte `/api/webhook/test` und `/admin/mail_webhook/test` akzeptieren im Anfragetext eine optionale positive Ganzzahl `mail_id`. Das Weglassen bewahrt die zufällige Auswahl. Die UI sendet dieses Feld nur zur Testsicherung, ohne es in die Webhook-Konfiguration zu speichern.

Jeder `url` erhält direkt Zugriff auf das Backend-Anhänge-Endpunkt. Es wird mit `JWT_SECRET` signiert und läuft nach 24 Stunden ab. Signaturen verwenden 52-Zeichen-lange, kleinbuchstabige Base32-Code, mit case-unabhängiger Signierungprüfung und ohne HMAC-SHA256-Trunkierung. Andere Dateien als PNG-, JPEG-, GIF- oder WebP-Bilder werden als Download bereitgestellt. Der Endpunkt kann keine Anhänge abrufen, nachdem die E-Mail gelöscht wurde oder wenn die Konfiguration sie vor dem Speichern entfernt hat.

Setzen Sie `BACKEND_URL = "https://temp-email-api.example.com"` im Worker auf seine öffentliche Basistochlänge (ein Endpunkt mit Trailing Slash wird unterstützt). Ein Frontend-Proxy ist nicht erforderlich. Die Anhänger-URLs sind leer, wenn nicht gesetzt; die Mail-Seitenlinks verwenden weiterhin `FRONTEND_URL`.

Wenn `ENABLE_WEBHOOK` deaktiviert ist, gibt es bei Downloaden von Anhängen eine 403-Antwort, selbst wenn die Signatur noch nicht abgelaufen ist. Anfragen erreichen nicht die Abfrage- oder Parsing-Schritte des E-Mail-Databases. Die Download von Anhängen erfordert keinen KV; das Speichern und Lesen der Webhook-Konfiguration erfordert jedoch weiterhin KV.
