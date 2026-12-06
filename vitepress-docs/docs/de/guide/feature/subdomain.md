# Postfächer auf Subdomains {#configure-subdomain-email}

::: warning Hinweis
Subdomain-E-Mails können möglicherweise keine E-Mails senden. Es wird empfohlen, E-Mails des Hauptdomains für die Sendung und Subdomain-E-Mails nur für die Empfang zu verwenden.

Das Mail-Kanal-Protokoll wird nicht mehr unterstützt. Die unten angegebene Referenz gilt ausschließlich für den Empfangsbereich.
:::

Referenz

- [Konfigurieren des Subdomain-E-Mail-Adresses](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/164#issuecomment-2082612710)

## Erstellen zufälliger zweitleveler Subdomain-Adressen {#create-random-second-level-subdomain-addresses}

Wenn die Mailrouting-Einstellungen für Ihr Basisdomain bereits konfiguriert sind, können Sie den Benutzern auch die Erstellung von Postfächern ermöglichen.
Adressen mit einem automatisch generierten zufälligen zweiten Ebene-Subdomain, z. B.:

- Basendomain: `abc.com`
- Erstellte Adresse: `name@x7k2p9q1.abc.com`

Das ist nützlich für die Mailbox-Isolation und zur Reduzierung wiederholter Anfragen an denselben Adresse.

Fügen Sie diese Arbeitsvariablen hinzu:

```toml
RANDOM_SUBDOMAIN_DOMAINS = ["abc.com"]
RANDOM_SUBDOMAIN_LENGTH = 8
```

- `RANDOM_SUBDOMAIN_DOMAINS`: Grunddomains, die zufällige oder manuell eingegebene Subdomains ermöglichen
- `RANDOM_SUBDOMAIN_LENGTH`: Länge des zufälligen Strings, Bereich `1-63`, Standardwert `8`

Die create-address-APIs generieren nur ein zufälliges Subdomain, wenn die Anfrage explizit so vorliegt
`enableRandomSubdomain: true`. Das Frontend sendet dieses Feld, wenn „enable random subdomain“ aktiviert ist.
Die Option ist aktiviert. Wenn Sie `/api/new_address` oder `/admin/new_address` selbst aufrufen, fügen Sie sie hinzu.
Anfragekörper:

```json
{
  "name": "test",
  "domain": "abc.com",
  "enableRandomSubdomain": true
}
```

`domain` muss der Basendomain sein, die in `RANDOM_SUBDOMAIN_DOMAINS` konfiguriert ist, wie z. B. `abc.com`.
Wenn Sie eine Adresse unter einem bestimmten Subdomain wie `team.abc.com` erstellen möchten, geben Sie nicht an
`enableRandomSubdomain: true`; verwenden Sie stattdessen den direkten Subdomain-Ablauf unten.

Für Basisdomains in `RANDOM_SUBDOMAIN_DOMAINS` bieten die Web- und Admin-Seiten **Normal Domain**,
Verwenden Sie **Random Subdomain** und **Use Custom Subdomain** als einfache Auswahlmöglichkeiten. Im Custom-Modus:
Eingeben Sie nur `team`; das Frontend kombiniert es als `team.abc.com`.

> [!NOTE]
> Diese Funktion fügt nur ein zufälliges zweite Ebene-Subdomain hinzu, wenn die Postfachverwaltung erstellt wird.
>
> Es gibt derzeit keinen Backend-Switch, der global zufällige Subdomains erzwingt; API-Aufrufe, die das tun
> Das Passieren von `enableRandomSubdomain: true` wird nicht automatisch randomisiert.

> [!IMPORTANT] Ein Wildcard-MX-DNS-Record ist erforderlich für zufällige Subdomains
> Der Arbeiter erzeugt nur Adressen wie `name@<random>.abc.com` – **ob die E-Mail tatsächlich
> Die Ankunft hängt vollständig davon ab, ob die DNS-/E-Mail-Routing-Einstellungen für `*.abc.com` konfiguriert sind**, und
> Cloudflare Email Routing verbreitet die Basis-Domain-Konfiguration **nicht** auf Subdomains.
> Siehe Cloudflares [E-Mail-Routing – Subdomains](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> Dokumentation.
>
> Es gibt zwei Möglichkeiten, `*.abc.com` verfügbar zu machen:
>
> 1. **DNS-only Wildcard MX (einfachster Workaround)** - Kopieren Sie in Ihrem DNS **alle vorhandenen MX
>    Eintrag auf `abc.com`** zur Hosting von `*`, wobei die **Priorität und der Zielwert jedes Eintrags** erhalten bleiben.
>    Das führt dazu, dass `*.abc.com` zu denselben MX-Zielen wie das Apex verweist, sodass die E-Mails weitergeleitet werden.
>    Derselbe Cloudflare-E-Mail-Routing-Zone wird von der apex-Catch-all-Regel erfasst, die darauf verweist
>    bei dem Arbeiter. Keine zusätzliche Aktion von Cloudflare ist erforderlich.
> 2. **Cloudflare-Dashboard „Add subdomain“** — Fügen Sie den spezifischen Subdomain hinzu in der Email-Routing-Verwaltung
>    Dashboard und Konfiguration der DNS- sowie Catch-all-Routing-Regel getrennt voneinander. Dies gilt nur für
>    Der spezielle Subdomain, den Sie hinzufügen, ist daher nicht geeignet für beliebige, zufällige Subdomains.
>
> Für zufällige Subdomain-E-Mailboxen ist die Option **(1)** der empfohlene Weg. Ohne sie…
> Die Funktion des zufälligen Subdomains scheint in der Benutzeroberfläche zu funktionieren, aber E-Mails aus dem Inbound-Netzwerk erreichen niemals den…
> Arbeiter.
>
> Referenzproblem: [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035)

## Lassen Sie die APIs andere Subdomains direkt spezifizieren {#let-apis-specify-other-subdomains-directly}

Wenn ein Basendomain nicht in `RANDOM_SUBDOMAIN_DOMAINS` liegt, müssen die API-Anwender jedoch weiterhin eine Erstellung durchführen.
Adressen wie `team.abc.com` direkt verwenden, aktivieren:

```toml
ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH = true
```

Wenn dies aktiviert ist, sofern `abc.com` in der erlaubten Basis-Domain-Liste steht, dann folgt:
Adressen können über `/api/new_address` oder `/admin/new_address` erstellt werden:

- `name@team.abc.com`
- `name@dev.team.abc.com`

> [!NOTE]
> Dieser Schalter entspannt nur die Validierung des API-Domains für create-address. Er ändert das Frontend nicht.
> Domain-Bereich oder erstellen Sie Cloudflare-seitige Subdomain-Mailrouten für Sie.
>
> Wenn das Admin-Panel bereits einmal eine Überrüstung gespeichert hat, können Sie diese zurück auf **Follow Environment Variable** umstellen, um die Überrüstung zu löschen und zum Fallbackverhalten des Umfelds zurückzukehren.
