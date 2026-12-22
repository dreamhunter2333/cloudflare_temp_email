# KI-gestützte E-Mail-Erkennung {#ai-email-recognition}

> [!NOTE]
> Diese Funktion wird seit Version v1.1.0 unterstützt.
>
> Diese Funktion ist von dem [Alle-Projekt](https://github.com/bestruirui/Alle/blob/62e74629ded0c7966c12d4e1c54f0bcc2e54f12c/src/lib/email/extract.ts#L54) inspiriert.

## Neue Funktionen {#features}

Die E-Mail-Recognition-Funktion analysiert automatisch den Inhalt eingehender E-Mails und extrahiert wichtige Informationen. Sie unterstützt zwei gegenseitig ausschließende Modi:

| Modus | Extraktionen | Datenschutz | Erforderlich |
| ---- | -------- | ------- | -------- |
| `local` (Standard) | **Verifizierungscodes** (auth_code) nur | Innere Regeln laufen im Worker; der E-Mail-Inhalt wird **niemals an ein KI-Modell gesendet**. | Nichts, kostenlos |
| `ai` | Verifizierungscodes, Authentifizierungslinks, Dienstleistungslinks, Abonnementlinks, weitere Links | Der E-Mail-Inhalt wird an das Workers AI-Modell in Ihrem Cloudflare-Konto gesendet | Workers AI Bindung |

Erkanntene Typen im `ai`-Modus:

- **Verifizierungscode** (auth_code) – OTP, Sicherheitscode, Bestätigungscode usw.
- **Authentifizierungslink** (auth_link) – Login-, Verifizierungs-, Aktivierungs- und Passwort-Reset-Links
- **Service Link** (service_link) – GitHub, GitLab, Deployment-Notifikationen und andere servicebezogene Links
- **Abonnement-Link** (subscription_link) – Abmeldung, Verwaltung von Abonnement-Links
- **Anderes Link** (other_link) – Andere wertvolle Links

Die Extraktionsergebnisse werden automatisch in das `metadata`- Feld im Database gespeichert. Das Frontend kann die extrahierten Verifizierungscodes oder Links direkt anzeigen, und die Telegram-Push- sowie Webhook-Platzhalter verwenden dieselben Ergebnisse.

## Konfigurationsvariablen {#configuration-variables}

| Variablenname              | Typ      | Beschreibung                                                                                                                      | Beispiel                          |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `ENABLE_AI_EMAIL_EXTRACT`  | Text/JSON | Ob die E-Mail-Recognition aktiviert werden soll (Master-Schalter, erforderlich in beiden Modi)                                                        | `true`                           |
| `AI_EXTRACT_MODE`          | Text      | Erkennungsmodus: `local` verwendet nur eingebaute Regeln, `ai` bevorzugt Workers AI. Wenn nicht gesetzt, ist der Standardwert `local`; jede andere Werteinheit löst einen Fehler aus und überspielt das Erkennen. | `local` |
| `AI_EXTRACT_MODEL`         | Text      | Nur im `ai`-Modus. Name des AI-Modells – wählen Sie aus [Modellen, die den JSON-Modus unterstützen](https://developers.cloudflare.com/workers-ai/features/json-mode/#supported-models). | `@cf/meta/llama-3.1-8b-instruct-fast` |

> [!WARNING] Upgrader von älteren Versionen
> Alte Versionen verwendeten automatisch die AI-Recognition, sobald eine Workers-AI-Bindung konfiguriert wurde. Jetzt werden bei nicht gesetztem `AI_EXTRACT_MODE` standardmäßig lokale Regeln verwendet. Um weiterhin die AI-Recognition zu nutzen, setzen Sie `AI_EXTRACT_MODE = "ai"` explizit ein.

Die beiden Modi verhalten sich wie folgt:

- Im `local`-Modus ruft die AI niemals auf, selbst wenn eine AI-Bindung für Workers konfiguriert ist
- Im `ai`-Modus wird ein Fehler protokolliert und die Erkennung dieser E-Mail ignoriert, wenn die AI-Bindung für die Workers fehlt oder die Modellanfrage fehlschlägt; es wechselt nicht zu den lokalen Regeln
- Im `ai`-Modus überspringt die Adressen-Allowlist nur den Workers-AI-Aufruf; lokale Regeln laufen weiterhin ab, um Verifizierungscodes zu extrahieren.

## Lokale Regelmodus (lokal) {#local-rule-mode-local}

- Auswählen nur die **Verifizierungscodes** (`auth_code`); die Links werden nicht extrahiert.
- Keine Abhängigkeiten, keine Kosten – läuft lokal im Worker; der E-Mail-Inhalt verlässt den Worker nie.
- Lies sowohl den **Thema** als auch den Körper, so dass Codes im Subjekt (z. B. `123456 is your verification code`) ebenfalls extrahiert werden
- Unterstützt gängige Formate in Chinesisch, Englisch, Japanisch und Koreanisch sowie Russisch, Spanisch, Portugiesisch, Französisch, Deutsch, Italienisch, Türkisch und Hebräisch, z. B.:
  - Keyword first: `验证码：123456`, `Apple ID代码为：724818`, `認証コードは 123456 です`, `인증번호 [123456]`, `Ваш код: 123456`
  - Code zuerst: `123456 是您的验证码`, `116352（动态验证码）`, `G-123456 is your Google verification code`, `123456 est votre code de sécurité`
  - Wörter zwischen Schlüsselwort und Code: `Your OTP for payment of Rs 5000 is 482913`
- Unterstützt Codes mit Trennzeichen, Leerzeichen, Nullbreite Zeichen oder vollbreite Zahlen (z. B. `123-456`, `8 4 9 2 0 1`, `K9X-4B2`, `１２３４５６`); Trennzeichen und Buchstabenpräfixe wie `G-` werden aus dem Ergebnis entfernt.
- Alphanumerische Codes müssen einen Zifferchen enthalten; Codes nur mit Buchstaben (z. B. `QGFDAE`) werden nicht erkannt, daher werden Wörter wie `EXPIRED` niemals als Codes verwendet.
- Automatisch lehnen Jahre sowie `YYYYMMDD`-Datumsangaben ab, Zahlen mit mehr als 8 Ziffern (z. B. Telefonnummern), Dezimalzahlen und Beträge, Zeiten, Ziffern in URLs und E-Mail-Adressen sowie Promo-/Tracking-/Bestellungs-/Referenz-/Gutscheincodes.
- Ohne eine explizite Schlüsselwörter werden Zahlen nur in einer Überprüfungs-E-Mail erkannt, wenn sie **einzeln auf einer Zeile** stehen oder direkt nach „use / enter / 输入“ stehen. Deshalb werden Nummern, Hotlines und Postleitzahlen nicht fälschlich als Codes angesehen.
- Das Thema (bis zu seinen ersten 1000 Zeichen) und der Inhalt werden zusammengeführt, und nur die ersten 20000 Zeichen des zusammengeführten Textes werden analysiert, wodurch die CPU-Zeit für große E-Mails vorhersehbar bleibt.

## AI-Modus (ai) {#ai-mode-ai}

Wir empfehlen `@cf/meta/llama-3.1-8b-instruct-fast` als Standardmodell, da es den JSON-Modus unterstützt, der von dieser Funktion verwendet wird. Cloudflare sagt außerdem, dass die `-fast`-Varianten weiterhin aktiv bleiben werden. Der günstigere `@cf/meta/llama-3.1-8b-instruct-fp8-fast` ist derzeit nicht als unterstütztes Modell im JSON-Modus aufgeführt, daher wird er für diese Funktion nicht empfohlen. Cloudflares neuer empfohlener Modell `@cf/zai-org/glm-4.7-flash` eignet sich für mehrsprachige Szenarien, aber bestätigen Sie den Unterstützung von strukturiertem JSON-Ausgabe vor dem Einsatz dieser Funktion in Ihrem Konto/Region. Das vorherige Standardmodell `@cf/meta/llama-3.1-8b-instruct` wurde von Cloudflare am 2026-05-30 deaktiviert und wird nicht mehr empfohlen.

### Inhaltlicher Länge-Grenze {#content-length-limit}

Um die Grenzen für AI-Modell-Token zu vermeiden, beträgt die maximale Länge des E-Mail-Inhalts für die Verarbeitung **4000 Zeichen**. Ein E-Mail-Inhalt, der diese Grenze überschreitet, wird vor der AI-Analyse gekürzt.

### Workers AI Bindung {#workers-ai-binding}

Konfigurieren Sie die AI-Bindung für Workers in `wrangler.toml`:

Legen Sie `AI_EXTRACT_MODE` im vorhandenen Abschnitt `[vars]` und die KI-Bindung im Abschnitt `[ai]` auf oberster Ebene fest.

```toml
[vars]
AI_EXTRACT_MODE = "ai"

[ai]
binding = "AI"
```

Oder fügen Sie dies in den Cloudflare Dashboard Worker-Einstellungen hinzu:
- **Variablenname**: `AI`
- **Typ**: Workers AI

## Adressen-Empfängerliste (optional) {#address-allowlist-optional}

Um Kosten und Ressourcenverbrauch zu kontrollieren, können Sie eine Adress-Erlaubnisliste auf der **AI-Extrakteinstellungen**-Seite der Admin-Konsole konfigurieren. Wenn aktiviert, können nur die passenden Postfachadressen den Workers AI-Verifizierungscode-Extrakt oder die [on-Demand-Zusammenfassungen und Übersetzungen](#mail-processing) des Portals nutzen – auch wenn der konfigurierte Anbieter OpenAI oder Claude ist. Die Regeln für den lokalen Verifizierungscode sind nicht eingeschränkt; im `ai`-Modus greifen Adressen außerhalb der Erlaubnisliste weiterhin auf die lokalen Regeln zurück.

### Konfiguration {#configuration}

- **Erlaubnisliste deaktiviert**: Die AI-Extraktion für Worker kann alle E-Mail-Adressen verarbeiten
- **Erlaubnisliste aktiviert**: Workers AI wird nur für Adressen in der Erlaubnisliste aufgerufen; Adressen außerhalb dieser Liste vermeiden den Einsatz von Workers AI und greifen stattdessen auf die lokale Verifizierungscode-Extraktion zurück.

### Erlaubnisliste Format {#allowlist-format}

Eine Adresse pro Zeile, mit Wildcard `*` zur Erfassung beliebiger Zeichen:

- **Exakt passend**: `user@example.com` – Passt nur zu diesem spezifischen E-Mail-Adresse
- **Domain Wildcard**: `*@example.com` - Entspricht allen E-Mails unter example.com Domain
- **Benutzer Wildcard**: `admin*@example.com` – Passen E-Mails ab dem „admin“ an
- **Wildcard Anywhere**: `*test*@example.com` – Passiert E-Mails, die den Begriff „test“ enthalten
- **Mehrere Wildcards**: `admin*@*.com` – Passen E-Mails ab dem „admin“ an, unabhängig vom .com-Domain

### Konfigurationsbeispiel {#configuration-example}

```text
user@example.com
*@mydomain.com
admin*@company.com
```

Diese Konfiguration ruft nur die Workers AI für:
- `user@example.com` (genaue Übereinstimmung)
- Alle E-Mails unter `@mydomain.com` (z. B. `test@mydomain.com`, `admin@mydomain.com`)
- Alle E-Mails, die mit `admin` beginnen und sich unter `@company.com` befinden (z. B. `admin@company.com`, `admin123@company.com`)

## On-Demand-Zusammenfassungen und Übersetzungen {#mail-processing}

Setzen Sie `ENABLE_MAIL_PROCESSING = true` und konfigurieren Sie einen gültigen `MAIL_PROCESSING_PROVIDER`, damit **Zusammenfassen** und **Übersetzen** in den E-Mail-Aktionen angezeigt werden. Zusammenfassungen können ignoriert werden. Die Übersetzung ersetzt den Subjekt- und Körperteil im Leser. Der Modell wird gebeten, das HTML-Layout und die Links beizubehalten, doch die Ergebnisse können variieren. Wählen Sie **Original anzeigen**, um zurückzukehren. Beide folgen standardmäßig der Benutzeroberflächensprache. Erweitern Sie am unteren Rand von **Mailbox Settings** den Bereich **Postfacheinstellungen**, um eine andere Übersetzungssprache auszuwählen; nur dieser Browser speichert die Einstellung. Das Öffnen einer Nachricht ruft das Modell nie auf. Die Ergebnisse werden nicht gespeichert, die ursprüngliche Nachricht bleibt unverändert, und eine Datenbankmigration ist nicht erforderlich.

| Anbieter | Wert | Einrichtung |
| --- | --- | --- |
| Workers AI | `workers-ai` | Binden Sie `AI` an den Worker. Das Standardmodell ist `@cf/meta/llama-3.1-8b-instruct-fast`. |
| OpenAI Chat Completions | `openai-chat` | Setzen Sie `MAIL_PROCESSING_MODEL` und das `MAIL_PROCESSING_API_KEY`-Geheimnis. |
| OpenAI Antworten | `openai-responses` | Setzen Sie `MAIL_PROCESSING_MODEL` und das `MAIL_PROCESSING_API_KEY`-Geheimnis. |
| Claude Nachrichten | `claude-messages` | Setzen Sie `MAIL_PROCESSING_MODEL` und das `MAIL_PROCESSING_API_KEY`-Geheimnis. |

`ENABLE_MAIL_PROCESSING` steuert nur den AI-Zusammenfassungs- und Übersetzungsdienst des Sites. Es ist deaktiviert und hat keinen Einfluss auf `ENABLE_AI_EMAIL_EXTRACT`. Für einen externen Anbieter können Sie optional `MAIL_PROCESSING_BASE_URL` auf einen HTTPS-API-Prefix setzen, wie z. B. `https://api.openai.com/v1`; der Worker fügt anschließend den protokollspezifischen Pfad hinzu.

Setzen Sie gegebenenfalls `MAIL_PROCESSING_SUMMARY_PROMPT` und `MAIL_PROCESSING_TRANSLATION_PROMPT` im Worker, um die Standardanweisungen für jede Aktion zu ersetzen. Die Aktion und die Zielsprache stammen weiterhin aus der Anfrage.

Standardmäßig liefert der Browser den Inhalt und den Text. Setzen Sie `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER = true`, damit der Worker das ursprüngliche Nachrichtensetup nach Überprüfung der Postfachbesitzrechte lesen und verarbeiten kann. Das Modell erhält nur den Inhalt, der für die Aktion benötigt wird, nicht die Rohnachricht oder separate Anhänge. HTML kann Links und Inline-Inhalt enthalten. Beide Modi verwenden `MAIL_PROCESSING_MAX_INPUT_LENGTH` (standardmäßig 24.000 Zeichen); die Kontext- und Ausgabengrenzen des Modells gelten weiterhin. Verwenden Sie die Adresserlaubungsliste und den Arbeitskräfte-Rate-Limiter bei öffentlichen Deploymenten; AI-Anfragen zählen nicht zum bestehenden gemeinsamen täglichen IP-Limit.

Das Modell der Instanz verwendet die vorhandene Adressfreigabeliste der KI-Extraktion. Bei aktiver Freigabeliste können es die passenden Postfächer nutzen, sonst alle. Das Modell und seine Anweisungen werden im Worker konfiguriert.

### Im Browser konfigurierte Modelle {#custom-mail-models}

Mit `ENABLE_CUSTOM_MAIL_PROCESSING = true` erscheint das Formular für eigene Modelle unter **Postfacheinstellungen → KI-Assistent für E-Mails**. Berechtigte Postfächer verwenden standardmäßig das Modell der Instanz. Ein gespeichertes eigenes Modell hat für Zusammenfassungen und Übersetzungen Vorrang. Nach dem Entfernen gilt wieder das Modell der Instanz. Die Option ist standardmäßig aus und funktioniert auch ohne ein Modell der Instanz. Kann der Worker den Zugriff auf ein konfiguriertes Modell der Instanz vorübergehend nicht prüfen, bleibt das eigene Modell bis zur nächsten erfolgreichen Prüfung gesperrt. Die Adressfreigabeliste und die automatische Extraktion von Bestätigungscodes bleiben erhalten.

Öffnen Sie die Modellkonfiguration, wählen Sie OpenAI Chat Completions, OpenAI Responses oder Claude Messages und geben Sie die HTTPS-Basis-URL der API, den Modellnamen und einen eigenen API-Schlüssel ein. Ergänzen Sie bei Bedarf den Versionspfad. Der Browser speichert das Profil für das jeweilige Postfach und hält den Schlüssel nur für die Sitzung des Tabs vor. Nutzen Sie einen vertrauenswürdigen Anbieter und vermeiden Sie langfristig gültige Hauptschlüssel.

Standardmäßig senden **Zusammenfassen** und **Übersetzen** den Betreff und den Nachrichtentext direkt aus dem Browser. Der Anbieter muss den Ursprung der Instanz und die Anfrageheader per CORS zulassen. Die HTML-Übersetzung verwendet die vorhandene Leseansicht und bittet das Modell, Links und Layout zu erhalten. Das Ergebnis hängt vom Modell ab.

Der Serverproxy setzt HTTPS voraus, aber kein zusätzliches Kompatibilitätsflag. Anfragen innerhalb derselben Cloudflare-Zone folgen dem bestehenden Routing des Workers und können direkt an den Ursprungsserver gehen.

Geben Sie einen öffentlichen HTTPS-Hostnamen ein. Der Proxy unterstützt keine IP-Literale oder lokalen Hostnamen. Der Browser prüft die URL und die Verfügbarkeit des Proxys über `GET /api/mails/custom-model?baseUrl=...`, bevor er Inhalt und API-Schlüssel an `POST /api/mails/:mail_id/custom-model` sendet. Der Worker prüft die URL und die Postfachberechtigung. Er folgt keinen Weiterleitungen und speichert, puffert oder protokolliert Inhalt und Schlüssel nicht. Ist der Proxy nicht verfügbar, deaktivieren Sie ihn und speichern Sie die Einstellung, um sich direkt zu verbinden. Die Anwendung wechselt nicht automatisch.

## KI-Prüfung ausgehender E-Mails {#send-review}

Der Worker stoppt bei Verdacht auf Phishing, Identitätsmissbrauch, Betrug oder Spam den Versand vor der Zustellung, ohne Ersatzkanal oder Guthabenabzug. Admin-Mails und Bestätigungscodes des Systems sind ausgenommen.

Der Anbieter erhält Anzeigenamen, Betreff und Inhalt. Auch ausgeblendeter HTML-Text, der nach dem Entfernen der Bilder übrig bleibt, wird geprüft. Text in SVG-Bildern wird mit den Bildern entfernt. Clef markiert Werte ab 0,8. Prüffehler, Zeitüberschreitung beim Modellaufruf (15 s), ein überschrittenes Anfragelimit oder mehr als 24.000 Zeichen im Eingabe-JSON verhindern ebenfalls den Versand.

Geprüft werden Nachrichten, die Nutzer über die Weboberfläche, die API oder den SMTP-Proxy versenden. Automatische Antworten sind ausgenommen. Vor der Längenprüfung entfernt der Worker HTML-Bilder und behält Linkziele bei. Bleiben weder Text noch Links übrig, wird die Nachricht abgelehnt. Freigegebene Nachrichten werden unverändert zugestellt. Vorübergehende Prüffehler ergeben HTTP 503 (SMTP 451).

[`AI_SEND_REVIEW_*`](../worker-vars) · `workers-ai` (`AI`) · `openai-chat` · `openai-responses` · `claude-messages`

Lassen Sie den Extraktionsmodus für eingehende E-Mails (`AI_EXTRACT_MODE`) unverändert. Fügen Sie diese Variablen im vorhandenen Abschnitt `[vars]` der Datei `wrangler.toml` hinzu.

```toml
ENABLE_AI_SEND_REVIEW = true
AI_SEND_REVIEW_PROVIDER = "workers-ai"
AI_SEND_REVIEW_MODEL = "@cf/cloudflare/clef-flash"
```

Verwenden Sie für Workers AI die vorhandene Bindung namens `AI`. Falls sie fehlt, fügen Sie den folgenden separaten Abschnitt `[ai]` auf oberster Ebene hinzu.

```toml
[ai]
binding = "AI"
```
