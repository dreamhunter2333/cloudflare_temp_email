# Anbindungen und Integrationen {#connections-and-integrations}

## Webhooks und Nachrichtenfilter {#webhooks-and-message-filters}

- Öffnen Sie **Postfach → Webhook-Einstellungen**.
- Wählen Sie eine Voreinstellung oder geben Sie einen Zielort, eine HTTP-Methode und ein Vorlage für den Anfrageinhalt an.
- Verwenden Sie den visuellen oder JSON-Filter, um ausgewählte Nachrichten zu finden, überprüfen Sie den Filter auf eine Nachricht und testen Sie die Benachrichtigung vor dem Speichern.
- Administratoren können auch einen globalen Webhook oder eine Adresserlaubungsliste konfigurieren.

[Felder, Operatoren und Vorlagen](./webhook)

[![Webhook-Editor mit Voreinstellungen und visuellem Filter](/screenshots/webhook-de.webp)](/screenshots/webhook-de.webp)

## Telegram {#telegram}

- In **Admin → Telegram-Bot** verbinden Sie Ihren Bot und konfigurieren seine Benachrichtigungsziele.
- Benutzer können eine Postfachadresse anlegen, eingehende Nachrichten in Telegram lesen und die Mini App öffnen, sofern konfiguriert.

[Bot-Einstellungen, Befehle und Mini App](./telegram)

[![Verbindung zum Telegram-Bot und Einstellungen für Benachrichtigungen](/screenshots/telegram-de.webp)](/screenshots/telegram-de.webp)

## E-Mail-Clients, API und AI-Agenten {#mail-clients-the-api-and-ai-agents}

| Verbindung | So verwenden Sie es |
| --- | --- |
| SMTP und IMAP | Bereitstellen Sie den Proxy, konfigurieren Sie seinen Host, die Ports und TLS, und fügen Sie anschließend die Postfachverbindung zu Ihrem E-Mail-Client hinzu. SMTP sendet Nachrichten und IMAP liest sie. [Proxy-Einstellungen](./config-smtp-proxy) |
| Postfach-API | [Erstellen Sie eine Adresse](./new-address-api), verwenden Sie ihre Zugangsdaten, um [E-Mails zu lesen](./mail-api) oder [E-Mails zu senden](./send-mail-api), und entfernen Sie die Adresse anschließend [ab](./delete-address), wenn Sie fertig sind. |
| AI-Agent | In **Postfacheinstellungen** öffnen Sie das Credentials-Panel. Geben Sie die API-Base-URL und die Postfach-Credentials an die integrierte Funktion ein, um geladene Nachrichten zu lesen oder eine Antwort zu senden. [Agent-Einstellungen](./agent-email) |

Bei aktiviertem `ENABLE_AGENT_EMAIL_INFO` zeigt der Zugangsdaten-Dialog die Anleitung für KI-Agenten an.

[![KI-Agenten-Einstellungen mit Beispielzugangsdaten](/screenshots/agent-de.webp)](/screenshots/agent-de.webp)

![IMAP- und SMTP-Kontoeinstellungen in einem E-Mail-Client](/feature/imap.png)

## Routeierung, Parsing und Erweiterungen {#routing-parsing-and-extensions}

- Setzen Sie [Cloudflare Email Routing](../email-routing) ein, um eingehende Nachrichten an den Worker zu senden. Die Operator können eine globale Weiterleitungsadresse oder Regeln konfigurieren, die Domäne, Absender und Empfänger erfassen, in den [Worker-Einstellungen](../worker-vars).
- Der Rust/WASM-Parser verarbeitet MIME-Messages und Anhangsdateien. Für Integrationen, die einen separaten Parser benötigen, folgen Sie der [Parser-Worker-Einrichtung](./mail_parser_wasm_worker).
- Ein zusätzlicher Worker kann Nachrichten nach dem Webhook-Schritt über eine RPC-Dienstbindung verarbeiten. [Worker-Erweiterung](./another-worker-enhanced)
- Die Frontend-Deployment-Einstellungen umfassen Google Ads- und Analysenoptionen. [Google Ads-Einstellungen](./google-ads) · [Frontend-Variablen](../frontend-vars)

[![Weiterleitungsregeln für Domains, Absender und Empfänger](/screenshots/forwarding-de.webp)](/screenshots/forwarding-de.webp)
