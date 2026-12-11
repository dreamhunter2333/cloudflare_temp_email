# Schnellstart {#quick-start}

## Mit einem KI-Agenten bereitstellen {#deploy-with-an-ai-agent}

Kopiere diesen Prompt in deinen KI-Agenten:

```text
Hilf mir, dreamhunter2333/cloudflare_temp_email anhand der offiziellen Anleitung bereitzustellen:
https://temp-mail-docs.awsl.uk/de/guide/quick-start
Kläre zuerst, welches Cloudflare-Konto und welche Mail-Domain ich verwenden will und ob es eine Neuinstallation oder ein Upgrade ist.
Zeige mir den Plan und die betroffenen Ressourcen. Warte auf meine Bestätigung, bevor du Änderungen vornimmst. Gib keine Geheimnisse im Chat oder in Git-Commits preis.
Prüfe nach der Bereitstellung Frontend und Backend und nenne mir ihre URLs.
```

## Bevor Sie beginnen {#before-you-begin}

> [!IMPORTANT] Erst muss ein Domänenname vorliegen
> Dieses Projekt verwendet Cloudflare Email Routing, um E-Mails zu empfangen, daher ist **ein Domainnamen eine harte Voraussetzung für die Implementierung**.
> Aktivieren Sie Cloudflare Email Routing und richten Sie die benötigten DNS-Einträge ein. Leiten Sie die E-Mails nach der Bereitstellung an den Worker weiter. Siehe [Email Routing](./email-routing) für Haupt- und Subdomains.
> Siehe [Cloudflare Email Routing](/de/guide/email-routing) für die vollständige Einrichtung.

Sie benötigen eine `good network environment` und eine `Cloudflare account`. Öffnen Sie die [Cloudflare Dashboard](https://dash.cloudflare.com/)

Wählen Sie eine der drei untenstehenden Deployment-Methoden aus:

- [Bereitstellen über die Befehlszeile](/de/guide/cli/pre-requisite)
- [Bereitstellen über Benutzerinterface](/de/guide/ui/d1)
- [Bereitstellen mit Github Actions](/de/guide/actions/pre-requisite)

### Sie können auch die detaillierten Tutorials der Community verwenden. {#you-can-also-refer-to-detailed-tutorials-provided-by-the-community}

- [【Tutorial】Einführungsguide für Anfänger: Wie man seinen eigenen Cloudflare- temporären E-Mail-Service (Domain-E-Mail) erstellen](https://linux.do/t/topic/316819/1)

## Upgrader Prozess {#upgrade-process}

Erstellen Sie die aktuelle Version, dann besuchen Sie die [Release-Seite](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) und die [CHANGELOG-Seite](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md), um die aktuelle Version zu finden.

> [!WARNING] Warnung
> Achten Sie auf `Breaking Changes`, die `database SQL execution` oder `configuration changes` erfordern.

Beachten Sie, dass `Breaking Changes` `database SQL execution` oder `configuration changes` erfordert, während andere Feature-Updates nach Bedarf konfiguriert werden können.

Weitere Informationen finden Sie in der untenstehenden Dokumentation, um den `worker` und `pages` über die vorherige Deployment-Version neu zu deployen – mit `CLI` oder `UI`.

Die Aktualisierung bedeutet nicht, den bereits im Cloudflare-Konsole laufenden alten Code zu bearbeiten. Es bedeutet vielmehr, die neuen Versionen über die bestehende Deployment-Infrastruktur für Worker und Pages neu zu deployen.

- Wenn Sie eine UI-Deployment verwenden, laden Sie die neueste Version von `worker.js` und `frontend.zip` herunter und übertragen sie anschließend erneut mit demselben Deployment-Methode.
- Wenn Sie GitHub Actions verwenden, synchronisieren Sie zuerst Ihren Fork und führen das entsprechende Workflow erneut aus.
- Wenn das Changelog Datenbankänderungen auflistet, führen Sie das Upgrade in `Admin -> Quick Setup -> Database` aus oder führen Sie das entsprechende SQL gemäß dem D1-Handbuch aus.
- Falls das Frontend nach der Aktualisierung immer noch einen alten Fehler anzeigt, testen Sie in einer incognito-Fenster oder löschen Sie den Browser-Cache, damit das Laden der alten Frontend-Assets aufhört.

### CLI-Deployment {#cli-deployment}

- [Update D1 über die Kommandozeile](/de/guide/cli/d1)
- [Worker per Kommandozeile bereitstellen](/de/guide/cli/worker)
- [Cloudflare Pages per Kommandozeile bereitstellen](/de/guide/cli/pages)

### UI-Deployment {#ui-deployment}

- [Update D1 über die Benutzeroberfläche](/de/guide/ui/d1)
- [Bereitstellen des Workers über die Benutzeroberfläche](/de/guide/ui/worker)
- [Bereitstellen von Seiten über die Benutzeroberfläche](/de/guide/ui/pages)

### Github Actions Deployment {#github-actions-deployment}

- [So konfigurieren Sie die automatische Aktualisierung mit Github Actions](/de/guide/actions/auto-update)
