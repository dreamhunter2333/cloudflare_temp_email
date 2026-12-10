---
layout: home

hero:
  name: "Documentazione della posta temporanea"
  tagline: "Invia e ricevi email temporanee sul tuo dominio con Cloudflare."
  actions:
    - theme: brand
      text: "Prova la demo"
      link: https://mail.awsl.uk/
    - theme: alt
      text: "Distribuisci da riga di comando"
      link: /it/guide/cli/pre-requisite
    - theme: alt
      text: "Distribuisci dalla dashboard"
      link: /it/guide/ui/d1
    - theme: alt
      text: "Distribuisci con GitHub Actions"
      link: /it/guide/actions/pre-requisite
    - theme: alt
      text: "Guida alle funzionalità"
      link: /it/guide/features/overview

features:
  - title: "Leggere e inviare posta"
    details: "Leggere i messaggi fianco a fianco, visualizzare gli allegati e inviare il testo normale o HTML attraverso il web, API o SMTP . DKIM è supportato."
    link: /it/guide/features/mailbox
  - title: "Indirizzo mailbox"
    details: "Creare un indirizzo sul tuo dominio, riaprirlo con una password o credenziali e gestire la casella di posta nelle sue impostazioni."
    link: /it/guide/features/addresses
  - title: "Conti utente"
    details: "Registrati con e-mail o accedi con OAuth2 o un passkey. Collega più caselle di posta e passa tra loro."
    link: /it/guide/features/accounts
  - title: "Parsing posta e AI"
    details: "Rust/ WASM parses messaggi e allegati MIME. Estrarre i codici e i link, riassumere un messaggio o tradurlo durante la lettura."
    link: /it/guide/features/ai-extract
  - title: "Inoltro e notifiche"
    details: "Impostare auto-risposte, regole di inoltro e webhooks filtrati. Collegare una casella di posta a Telegram o aprire la sua Mini App."
    link: /it/guide/features/connections
  - title: "Client, API e agenti di posta"
    details: "Collegare i client desktop tramite IMAP e SMTP , automatizzare una casella di posta tramite API o utilizzare l'abilità dell'agente AI in bundle."
    link: /it/guide/features/agent-email
  - title: "Amministrazione e accesso"
    details: "Gestisci utenti, ruoli, codici di riscatto, limiti di tasso, statistiche e lavori di pulizia."
    link: /it/guide/features/operations
  - title: "Distribuzione e archiviazione Cloudflare"
    details: "Ripartizione Cloudflare’s free tier with your domain, Workers, Pages, D1 e Email Routing. Opzionalmente memorizzare gli allegati in S3 o R2."
    link: /it/guide/quick-start
---
