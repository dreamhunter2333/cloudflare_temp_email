---
layout: home

hero:
  name: "Temporary Email Documentation"
  tagline: "Send and receive temporary email on your own domain with Cloudflare."
  actions:
    - theme: brand
      text: "Try the demo"
      link: https://mail.awsl.uk/
    - theme: alt
      text: "Deploy with the CLI"
      link: /en/guide/cli/pre-requisite
    - theme: alt
      text: "Deploy in the dashboard"
      link: /en/guide/ui/d1
    - theme: alt
      text: "Deploy with GitHub Actions"
      link: /en/guide/actions/pre-requisite
    - theme: alt
      text: "Feature guide"
      link: /en/guide/features/overview

features:
  - title: "Read and send mail"
    details: "Read messages side by side, preview attachments and send plain text or HTML through the web, API or SMTP. DKIM is supported."
    link: /en/guide/features/mailbox
  - title: "Mailbox addresses"
    details: "Create an address on your domain, reopen it with a password or credential, and manage the mailbox in its settings."
    link: /en/guide/features/addresses
  - title: "User accounts"
    details: "Register with email or sign in with OAuth2 or a passkey. Link multiple mailboxes and switch between them."
    link: /en/guide/features/accounts
  - title: "Mail parsing and AI"
    details: "Rust/WASM parses MIME messages and attachments. Extract codes and links, summarize a message or translate it while reading."
    link: /en/guide/features/ai-extract
  - title: "Forwarding and notifications"
    details: "Set up auto-replies, forwarding rules and filtered webhooks. Bind a mailbox to Telegram or open its Mini App."
    link: /en/guide/features/connections
  - title: "Mail clients, APIs and agents"
    details: "Connect desktop clients through IMAP and SMTP, automate a mailbox through the API or use the bundled AI agent skill."
    link: /en/guide/features/agent-email
  - title: "Administration and access"
    details: "Run a private site with an access password. Manage users, roles, redemption codes, rate limits, statistics and cleanup jobs."
    link: /en/guide/features/operations
  - title: "Cloudflare deployment and storage"
    details: "Deploy on Cloudflare’s free tier with your domain, Workers, Pages, D1 and Email Routing. Optionally store attachments in S3 or R2."
    link: /en/guide/quick-start
---
