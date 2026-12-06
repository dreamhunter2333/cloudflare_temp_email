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
      text: "Funktionsübersicht"
      link: /de/guide/feature/overview
    - theme: alt
      text: "Per CLI bereitstellen"
      link: /de/guide/cli/pre-requisite
    - theme: alt
      text: "Im Dashboard bereitstellen"
      link: /de/guide/ui/d1
    - theme: alt
      text: "Mit GitHub Actions bereitstellen"
      link: /de/guide/actions/pre-requisite

features:
  - title: "E-Mails lesen und senden"
    details: "Nachrichten neben der Liste lesen, Anhänge ansehen und Text oder HTML über Web, API oder SMTP mit DKIM-Unterstützung versenden."
    link: /de/guide/feature/mailbox
  - title: "Adressen und Konten"
    details: "Eigene Domains, Postfachpasswörter, Passkeys und OAuth2 nutzen. Mehrere Adressen mit einem Konto verknüpfen und zwischen ihnen wechseln."
    link: /de/guide/feature/accounts
  - title: "Nachrichtenanalyse und KI"
    details: "Rust/WASM verarbeitet MIME-Nachrichten und Anhänge. Codes und Links extrahieren sowie Nachrichten beim Lesen zusammenfassen oder übersetzen."
    link: /de/guide/feature/ai-extract
  - title: "Weiterleitung und Benachrichtigungen"
    details: "Automatische Antworten, Weiterleitungen und gefilterte Webhooks einrichten. Postfächer mit Telegram verbinden oder die Mini App öffnen."
    link: /de/guide/feature/connections
  - title: "Mailprogramme, APIs und Agenten"
    details: "Mailprogramme über IMAP und SMTP anbinden und Postfächer mit der API oder dem mitgelieferten KI-Agenten-Skill bedienen."
    link: /de/guide/feature/agent-email
  - title: "Verwaltung und Zugriff"
    details: "Eine private Instanz mit Zugangspasswort betreiben und Benutzer, Rollen, Einlösecodes, Anfragelimits, Statistiken und Bereinigung verwalten."
    link: /de/guide/feature/operations
  - title: "Bereitstellung und Speicher bei Cloudflare"
    details: "Mit eigener Domain und dem kostenlosen Cloudflare-Tarif auf Workers, Pages, D1 und Email Routing bereitstellen. Anhänge können in S3 oder R2 gespeichert werden."
    link: /de/guide/quick-start
---
