---
layout: home

hero:
  name: "Dokumentation für temporäre E-Mails"
  tagline: "Mit Cloudflare temporäre E-Mails unter der eigenen Domain senden und empfangen."
  actions:
    - theme: brand
      text: "Demo öffnen"
      link: https://mail.awsl.uk/
    - theme: alt
      text: "Per CLI bereitstellen"
      link: /de/guide/cli/pre-requisite
    - theme: alt
      text: "Im Dashboard bereitstellen"
      link: /de/guide/ui/d1
    - theme: alt
      text: "Mit GitHub Actions bereitstellen"
      link: /de/guide/actions/pre-requisite
    - theme: alt
      text: "Funktionsübersicht"
      link: /de/guide/features/overview

features:
  - title: "E-Mails lesen und senden"
    details: "Nachrichten neben der Liste lesen, Anhänge ansehen und Text oder HTML über Web, API oder SMTP mit DKIM-Unterstützung versenden."
    link: /de/guide/features/mailbox
  - title: "E-Mail-Adressen"
    details: "Erstellen Sie eine Adresse auf Ihrer Domain und öffnen Sie ihr Postfach mit einem Passwort oder Zugangstoken. Verwalten Sie Nachrichten in den Einstellungen."
    link: /de/guide/features/addresses
  - title: "Benutzerkonten"
    details: "Registrieren Sie sich per E-Mail oder melden Sie sich über OAuth2 oder mit einem Passkey an. Verknüpfen Sie mehrere Postfächer und wechseln Sie zwischen ihnen."
    link: /de/guide/features/accounts
  - title: "Nachrichtenanalyse und KI"
    details: "Rust/WASM verarbeitet MIME-Nachrichten und Anhänge. Codes und Links extrahieren sowie Nachrichten beim Lesen zusammenfassen oder übersetzen."
    link: /de/guide/features/ai-extract
  - title: "Weiterleitung und Benachrichtigungen"
    details: "Automatische Antworten, Weiterleitungen und gefilterte Webhooks einrichten. Postfächer mit Telegram verbinden oder die Mini App öffnen."
    link: /de/guide/features/connections
  - title: "Mailprogramme, APIs und Agenten"
    details: "Mailprogramme über IMAP und SMTP anbinden und Postfächer mit der API oder dem mitgelieferten KI-Agenten-Skill bedienen."
    link: /de/guide/features/agent-email
  - title: "Verwaltung und Zugriff"
    details: "Eine private Instanz mit Zugangspasswort betreiben und Benutzer, Rollen, Einlösecodes, Anfragelimits, Statistiken und Bereinigung verwalten."
    link: /de/guide/features/operations
  - title: "Bereitstellung und Speicher bei Cloudflare"
    details: "Mit eigener Domain und dem kostenlosen Cloudflare-Tarif auf Workers, Pages, D1 und Email Routing bereitstellen. Anhänge können in S3 oder R2 gespeichert werden."
    link: /de/guide/quick-start
---
