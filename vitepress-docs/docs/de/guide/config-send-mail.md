
# E-Mail-Versand einrichten {#configure-email-sending}

Die Empfang von E-Mails erfordert kein Sendungskanal. Um E-Mails aus diesem Projekt zu senden, konfigurieren Sie mindestens eine der folgenden Methoden. Die Methoden können zusammen verwendet werden; das System wählt für jede Anfrage einen Kanal unter Berücksichtigung der Priorität im nächsten Abschnitt.

| Methode | Am besten geeignet | Erforderliche Konfiguration | Eigenschaften |
|--------|----------|------------------------|-----------------|
| Cloudflare `send_email` Bindung | Ausführungen, die bereits den Cloudflare Email Service verwenden und weniger Drittanbieterabhängigkeiten benötigen | `SEND_MAIL` Bindung und ein Absenderdomänen-Objekt, das dem Email Service hinzugefügt wurde; ein nicht-leerer `SEND_MAIL_DOMAINS` beschränkt die Absenderdomänen nur für den Fallback-Kanal | Integration mit Direct Worker; die Versendung an beliebige Empfänger erfordert Workers Paid |
| API erneut senden | Schnell ein verwaltetes Versanddienstleistung übernehmen | `RESEND_TOKEN` oder ein domain-spezifisches `RESEND_TOKEN_<DOMAIN>`, sowie ein sendendes Domänen-Identifikator, das bei Resend verifiziert wurde | Einfache Einrichtung; Quoten und Beschränkungen hängen vom Resend-Plan ab |
| SMTP | Bestehende SMTP-Dienste oder selbst verwaltete Versandinfrastruktur | `SMTP_CONFIG` | Am meisten anpassbar; Sie verwalten den Dienst, die Zugangsdaten und die Verbindung |

::: tip Empfohlen
Verwenden Sie die Cloudflare `send_email`-Bindung als Standard-Sendkanal. Auf Workers Paid binden Sie `SEND_MAIL` und verbinden Sie den Absenderdomänen mit dem Email Service – anschließend können die zugelassenen Absenderdomänen direkt an jede externe Adresse senden. Mit nur E-Mail-Routing können Sie nur kostenlos an verifizierte Adressen im Konto senden.

Workers Paid beinhaltet 3.000 Nachrichten pro Monat, anschließend 0,35 $ pro 1.000 Nachrichten.
:::

## Kanalpriorität senden {#send-channel-priority}

Jeder `/api/send_mail`-Anfrage passt die Kanäle in dieser Reihenfolge ab; **der erste Anfrage-Bezug sendet**:

| Bestellung | Bedingung | Kanal | Gesamtbetrag abziehen |
|-------|-----------|---------|----------------|
| 1 | `SEND_MAIL` bindet **UND** den Empfänger in `verifiedAddressList` | Cloudflare-Bindung (Compat-Modus) | Nein bei direktem Erfolg |
| 2 | `RESEND_TOKEN` oder `RESEND_TOKEN_<DOMAIN>` setzen | API erneut senden | Ja |
| 3 | `SMTP_CONFIG` enthält einen Eintrag für den aktuellen Domainnamen | worker-mailer SMTP | Ja |
| 4 | `SEND_MAIL` ist gebunden und der Absenderdomänenliste von `SEND_MAIL_DOMAINS` entspricht, oder die Liste ist nicht gesetzt/leer (keines der oben genannten) | **Cloudflare-Bindung (empfohlen als primäre Lösung)** | Ja |
| — | Keines der oben Genannten | Fehler auslösen | — |

> [!NOTE]
> Hinterlegen Sie im Worker-Secret `SEND_MAIL_FALLBACK_PROVIDERS` eine geordnete JSON-Liste, etwa `[{"provider":"resend","resendToken":"re_..."},{"provider":"smtp","smtpConfig":{"example.com":{"host":"smtp.example.com","port":465,"secure":true,"authType":["plain","login"],"credentials":{"username":"...","password":"..."}}}}]`. Jeder Eintrag verwendet ein eigenes Resend-Token oder SMTP-Einstellungen je Absenderdomain im Format von `SMTP_CONFIG`. Bei jedem Sendefehler wird der nächste Eintrag versucht, bis der Versand gelingt. Eine Zeitüberschreitung nach der Annahme kann zu doppelter Zustellung führen. Bei erfolgreichem Ersatzversand gelten die üblichen Guthabenregeln.
>
> Mit `"domains":["example.com"]` gilt ein Resend-Ersatzeintrag nur für exakt passende Absenderdomains. Groß- und Kleinschreibung sowie Leerzeichen am Anfang und Ende werden ignoriert. Ohne `domains` gilt der Eintrag für alle Domains. Bei `[]` wird er übersprungen.
>
> Behalten Sie in den Benutzereinstellungen der Administration den primären Absender bei und fügen Sie die Ersatzadressen unter **Ersatzabsender für Bestätigungsmails** in der gewünschten Reihenfolge hinzu. Jede Adresse muss eine eingerichtete Absenderdomain verwenden. Jeder Versuch nutzt denselben Bestätigungscode. Wer den Ordner „Gesendet“ des verwendeten Postfachs einsehen kann, kann den Code lesen. Bestätigungsmails des Systems zählen zum globalen Versandlimit, ohne das Guthaben der Absenderadresse zu belasten.

## Verwendung der Cloudflare `send_email`-Bindung (Empfohlen) {#using-the-cloudflare-send-email-binding-recommended}

Nur verfügbar bei der Implementierung über die CLI. Fügen Sie dies in `wrangler.toml` hinzu:

```toml
# Send emails via the Cloudflare send_email binding
send_email = [
   { name = "SEND_MAIL" },
]
```

> [!warning] Wichtig
> Der Bindungsname muss `SEND_MAIL` sein – unterschiedlich von Cloudflares offiziellen `SEND_EMAIL`-Beispiel.

Nach den folgenden Schritten können Sie direkt an eine beliebige externe Adresse senden:

1. Einführung des Absenderdomains in den Email Service im Cloudflare Dashboard – die Versendung an beliebige Empfänger erfordert Workers Pay.
2. Fügen Sie die oben gezeigte `send_email`-Bindung in `wrangler.toml` hinzu.
3. Worker ausführen

Es ist standardmäßig keine zusätzliche Umgebungsvariable erforderlich. Um den Fallback-Kanal einzuschränken, setzen Sie `SEND_MAIL_DOMAINS` auf einen gültigen JSON-Array wie `["example.com"]`. Eine nicht-leere Array erlaubt nur die aufgelisteten Sender-Domains; wenn sie nicht gesetzt oder leer bleibt, werden alle Domains zugelassen. Ein ungültiger JSON-Wert wird als leere Liste verarbeitet und erlaubt daher auch alle Domains – verwenden Sie daher kein einfaches Wert wie `example.com`.

## E-Mails versenden mit Resend {#send-emails-using-resend}

Registrieren Sie sich unter `https://resend.com/domains` und fügen Sie DNS-Einträge gemäß den Anweisungen hinzu.

> [!WARNING] DNS-Record-Proxy-Zustand bei Cloudflare
> Wiederversenden der Domainverifizierungs-CNAME-Records **muss auf DNS-only** (grauer Himmel) eingestellt sein
> Das Cloudflare-DNS-Dashboard. Proxy- (orangefarbener Himmel)-Einträge werden verhindern, dass Resend…
> Abschluss der Überprüfung – ein einzelner fehlgeschlagener Versuch kann mehrere Stunden dauern.
> Der Wiederholungsversuch ist verfügbar. Siehe [#515](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515).

Wenn der DNS-Anbieter den Zonennamen automatisch anhängt, gib den Namen relativ zur Zone ein. Für `a.b.example.com` in der Zone `b.example.com` genügt `a`. Nach dem Anlegen eines MX-Eintrags lässt sich der veröffentlichte Name prüfen:

```bash
nslookup -qt="mx" a.b.example.com 1.1.1.1
```

Erstellen Sie eine `api key` auf der `API KEYS`-Seite.

Führen Sie dann den folgenden Befehl aus, um `RESEND_TOKEN` zu den Geheimnissen hinzuzufügen:

> [!NOTE]
> Falls Sie das problematisch finden, können Sie es auch direkt in Plain Text unter `[vars]` in `wrangler.toml` einfügen – aber das wird nicht empfohlen.

Wenn Sie über die Benutzeroberfläche bereitgestellt werden, können Sie diese unter `Variables and Secrets` in der Cloudflare-Benutzeroberfläche hinzufügen.

```bash
# Switch to worker directory
cd worker
wrangler secret put RESEND_TOKEN
```

Wenn Sie mehrere Domänen mit unterschiedlichen `api keys` haben, können Sie mehrere Geheimnisse in `wrangler.toml` hinzufügen, z. B. `RESEND_TOKEN_` + `<UPPERCASE DOMAIN WITH . REPLACED BY _>`:

```bash
wrangler secret put RESEND_TOKEN_XXX_COM
wrangler secret put RESEND_TOKEN_DREAMHUNTER2333_XYZ
```

## E-Mails über SMTP senden {#send-emails-using-smtp}

Die Formatierung von `SMTP_CONFIG` ist wie folgt. **Der Schlüssel muss Ihr eigener Sendungsdomänenname sein**, und der Wert ist die SMTP-Konfiguration.

Für Details zum SMTP-Konfigurationsformat siehe [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

> [!warning] Wichtig
> Der JSON-Schlüssel (z. B. `your-domain.com` im untenstehenden Beispiel) muss durch **Ihren eigenen Domainnamen** ersetzt werden – dem Domainnamen, der in Ihrer `DOMAINS`-Variablen konfiguriert ist.
> Das ist einer der häufigsten Konfigurationsfehler. Kopieren Sie das Beispiel-Domain nicht direkt.

```json
{
    "your-domain.com": {
        "host": "smtp.example.com",
        "port": 465,
        "secure": true,
        "authType": [
            "plain",
            "login"
        ],
        "credentials": {
            "username": "your-smtp-username",
            "password": "your-smtp-password"
        }
    }
}
```

** Feldreferenz:**

| Feld | Beschreibung |
|-------|-------------|
| Schlüssel (z. B. `your-domain.com`) | Ihr Versanddomänen-Name muss mit dem in `DOMAINS` konfigurierten Domänen-Name übereinstimmen. |
| `host` | SMTP-Server-Adresse, z. B. `smtp.mailgun.org`, `smtp.gmail.com` oder Ihr selbsthostiertes SMTP-Server |
| `port` | SMTP-Port, typischerweise `465` (SSL) oder `587` (STARTTLS) |
| `secure` | Ob SSL/TLS verwendet werden soll. `true` setzen für Port 465, `false` für Port 587. |
| `authType` | Authentifizierungsmethode, typischerweise `["plain", "login"]` |
| `credentials.username` | SMTP-Server-Anmeldung - Benutzername |
| `credentials.password` | SMTP-Server-Anmeldungspasswort |

Wenn Sie **mehrere Domains** mit verschiedenen SMTP-Diensten verwenden, fügen Sie mehrere Schlüssel in derselben JSON hinzu:

```json
{
    "domain-a.com": {
        "host": "smtp.mailgun.org",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@domain-a.com", "password": "xxx" }
    },
    "domain-b.com": {
        "host": "smtp.gmail.com",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@gmail.com", "password": "app-password" }
    }
}
```

Führen Sie dann den folgenden Befehl aus, um `SMTP_CONFIG` zu den Geheimnissen hinzuzufügen:

> [!NOTE]
> Falls Sie das problematisch finden, können Sie es auch direkt in Plain Text unter `[vars]` in `wrangler.toml` einfügen – aber das wird nicht empfohlen.

Wenn Sie über die Benutzeroberfläche bereitgestellt werden, können Sie diese unter `Variables and Secrets` in der Cloudflare-Benutzeroberfläche hinzufügen.

```bash
# Switch to worker directory
cd worker
wrangler secret put SMTP_CONFIG
```

## Benutzerkonten, Postfächer, E-Mail-Adressen und Versandberechtigungen {#user-accounts-mailboxes-email-addresses-and-send-permission}

Diese Konzepte sind miteinander verbunden, aber sie bezeichnen unterschiedliche Objekte:

| Konzept | Beschreibung |
|---------|-------------|
| Benutzerkonto | Loggen Sie in den Benutzerzentrum ein und können mehrere Postfächer verknüpfen und verwalten. Die Account-E-Mail ist nicht automatisch eine Sendungs- oder Empfangsadresse. |
| Postfach | Das für den Benutzer sichtbare Objekt, das eine Posteingangschreibe, gesendete E-Mails, die Möglichkeit zur Versendung sowie Postfacheinstellungen enthält |
| E-Mail-Adresse | Der konkrete Wert, der eine Postfachadresse identifiziert, wie z. B. `name@example.com`. Das aktuelle Postfach wird durch sein Adress-JWT authentifiziert. |
| Senden von Berechtigungen und Balancen | Die Berechtigungen und Guthabenverzeichnisse in `address_sender` werden **pro E-Mail-Adresse** unabhängig verwaltet; Benutzerrollen, die mit `NO_LIMIT_SEND_ROLE` konfiguriert sind, können die Guthabenprüfungen überwinden. |

Mehrere E-Mail-Adressen, die mit demselben Benutzerkonto verbunden sind, teilen daher keine Senderechte oder Guthaben. Um eine Berechtigung für eine Adresse zu beantragen:

1. Wechseln auf die Postfach, in die die E-Mails gesendet werden müssen
2. Öffnen Sie die **E-Mail senden**-Seite
3. Klicken Sie auf **Zugang anfordern**

Die Anfrage betrifft nur die Adresse, die zu diesem Zeitpunkt ausgewählt wurde. Nach dem Wechsel zu einer anderen Adresse prüfen Sie den eigenen Saldo dieser Adresse und erteilen Sie bei Bedarf eine separate Genehmigung. Eine E-Mail-Adresse kann auch eine Versandberechtigung besitzen, ohne an ein Benutzerkonto gebunden zu sein.

## Senden von Balancierer-Mechanismus {#send-balance-mechanism}

Eine E-Mail-Adresse benötigt ihren eigenen Sendungsbestand, um E-Mails zu versenden. Der Bestandmechanismus funktioniert wie folgt:

D1 `v0.0.14` · `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE = true` · `DEFAULT_SEND_BALANCE = 5`

Mit diesen Einstellungen erhalten verknüpfte Postfächer einmalig 5 Guthabenpunkte, sofern noch kein Eintrag zur Sendeberechtigung vorliegt. Auch offene Anträge verhindern die Gutschrift. Automatische Zuteilungen gelten als geprüft, manuelle Anträge als ausstehend. Beim Löschen eines Postfachs bleibt ein vorhandener Eintrag als widerrufen erhalten. Der Versand wird gesperrt und das Guthaben auf null gesetzt. Nach Neuanlage kann mit null Guthaben erneut eine Prüfung beantragt werden. Nur wenn ein Administrator den Eintrag löscht, entsteht erneut Anspruch auf das Startguthaben.

1. **Automatische Initialisierung des Standardquotums**: Wenn `DEFAULT_SEND_BALANCE > 0` ist, initialisiert das System automatisch das Standardquotum, sobald der Benutzer die Sendepage öffnet oder zum ersten Mal die send-mail API aufruft.
2. **Manuelles Anforderungsformular**: Wenn `DEFAULT_SEND_BALANCE = 0` ist, wechseln Sie im Frontend zur Ziel-E-Mail-Adresse und klicken Sie auf **Request Access**, um ein offenes Senden-Anmeldungsverzeichnis für die aktuelle Adresse zu erstellen.
3. **Unbegrenztes Senden**: Die folgenden Methoden können die Kontostandsprüfungen umgehen:
   - Fügen Sie die Adresse zur „No Limit Send Address List“ im Admin-Konsole hinzu
   - Konfigurieren Sie die Umgebungsvariable `NO_LIMIT_SEND_ROLE`, um Rollen anzugeben, die ohne Einschränkungen senden können.

> [!NOTE]
> Ein Code erhöht das Sendeguthaben. Berechtigte Postfächer ohne Eintrag erhalten zuerst das Startguthaben. Wurde ein Eintrag beim Löschen widerrufen, wird nach Neuanlage nur das eingelöste Guthaben freigeschaltet. Eine administrative Sperre kann nur ein Administrator aufheben.
>
> Eine erfolgreiche Direktzustellung im Kompatibilitätsmodus zählt zum Sendelimit, verbraucht aber kein Guthaben. Bei Absendern mit Guthabenprüfung wird für erfolgreiche Sendungen über die Stufen 2 bis 4 oder einen Ersatzkanal Guthaben abgezogen.
>
> Die Sendenbeschränkungen gelten für **alle** Sendekanäle, einschließlich der Admin-Sendendestinationen.
>
> Die täglichen und monatlichen Zeitfenster werden in **UTC** berechnet.
>
> Die aktuelle Limit-Implementierung ist eine **weiche Sperre**. Sie eignet sich für den routinemäßigen Quotenkontrolle, sollte aber bei Datenbankfehlern oder hoher Konkurrenz nicht als strenge, harte Kostenstoppsperre betrachtet werden.

## E-Mails an autorisierte Versandadressen bei Cloudflare senden {#send-emails-to-authenticated-forwarding-addresses-on-cloudflare}

Typischer Anwendungsfall: nicht-onboardierte Domains oder Workers-Free-Tier-Benutzer.

In diesem Kompatibilitätsmodus wird die E-Mail nur über die Bindung `SEND_MAIL` gesendet, wenn der Empfänger in der Admin-`Verified Address List` ist.
