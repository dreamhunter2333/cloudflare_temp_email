# Alle Funktionen

[README](../readme/README.DE.md) · [Bebilderte Funktionsübersicht](https://temp-mail-docs.awsl.uk/de/guide/features/overview)

## E-Mail-Verarbeitung

- [x] Der schnelle Rust/WASM-Parser verarbeitet fast alle Nachrichten, auch solche, an denen Node.js-Parser scheitern.
- [x] Cloudflare Workers AI erkennt Bestätigungscodes, Anmeldelinks, Dienstlinks und weitere wichtige Angaben.
- [x] E-Mails mit dem Modell der Instanz oder einem im Browser konfigurierten Modell zusammenfassen und übersetzen, sofern die Funktion aktiviert ist. [KI für E-Mails einrichten](https://temp-mail-docs.awsl.uk/de/guide/feature/ai-extract#mail-processing)
- [x] Für ausgewählte Basisdomains können Postfächer auf zufälligen Subdomains angelegt werden.
- [x] Ausgehende Nachrichten unterstützen DKIM-Signaturen.
- [x] Versand über SMTP oder Resend.
- [x] Anhänge anzeigen und Bilder direkt im Postfach ansehen.
- [x] Anhänge in S3 speichern und löschen.
- [x] Spam erkennen und Zulassungs- oder Sperrlisten konfigurieren.
- [x] Nachrichten an eine globale Zieladresse weiterleiten.

## Benutzerkonten

- [x] Mit den Zugangsdaten erneut auf ein bereits verwendetes Postfach zugreifen.
- [x] Konten registrieren und Adressen verknüpfen. Die JWT-Zugangsdaten für verknüpfte Postfächer werden automatisch abgerufen, damit du zwischen ihnen wechseln kannst.
- [x] OAuth2-Anmeldung mit GitHub, Authentik oder weiteren Anbietern.
- [x] Passwortlose Anmeldung per Passkey.
- [x] Domains und Präfixe je nach Benutzerrolle festlegen.
- [x] Den kontoweiten Posteingang nach Adresse und Stichwort filtern.

## Verwaltung

- [x] Den Dienst über die Administrationskonsole verwalten.
- [x] Postfächer ohne Präfix in der Konsole anlegen.
- [x] Verknüpfte Adressen jedes Benutzers in der Admin-Konsole einsehen.
- [x] Bereinigung nach unterschiedlichen Kriterien planen.
- [x] Eigene Postfachnamen zulassen und eine Sperrliste in der Admin-Konsole verwalten.
- [x] Eine private Instanz mit einem Zugangspasswort schützen.

## Sprachen und Oberfläche

- [x] Die Oberfläche unterstützt sechs Sprachen: Englisch, vereinfachtes Chinesisch, Japanisch, Spanisch, brasilianisches Portugiesisch und Deutsch.
- [x] Die Worker-API liefert Meldungen auf Englisch und vereinfachtem Chinesisch. Für andere Sprachen verwendet sie Englisch.
- [x] Responsive Oberfläche für Mobilgeräte und Desktop.
- [x] Integration mit Google Ads.
- [x] Shadow DOM kapselt die Stile der Nachrichten.
- [x] Automatische Anmeldung per JWT in der URL.

## Integrationen und Erweiterungen

- [x] Telegram-Bot, Push-Benachrichtigungen und Telegram Mini App.
- [x] Über den Proxy können Mailprogramme per SMTP senden und per IMAP lesen.
- [x] Benachrichtigungen und Dienstanbindungen per Webhook.
- [x] Verifizierung mit Cloudflare Turnstile.
- [x] Anfragelimits zum Schutz vor Missbrauch.
- [x] Mit [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md) können KI-Agenten E-Mails lesen und senden. Mehr dazu unter [Agent-Dokumentation](https://temp-mail-docs.awsl.uk/de/guide/feature/agent-email).
- [x] [CloudMail](https://github.com/Lur1N77777/CloudMail) ist ein Android-Client der Community auf Basis von Expo und React Native. Er nutzt die kompatible API zur Verwaltung von Adressen sowie empfangenen, gesendeten und nicht zugeordneten Nachrichten. Er bietet eine Kopierfunktion für Codes, ein OLED-Design und lokale Gruppen.
