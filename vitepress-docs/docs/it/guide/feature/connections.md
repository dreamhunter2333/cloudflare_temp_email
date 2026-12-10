# Collegamenti e integrazioni {#connections-and-integrations}

## Webhooks e filtri dei messaggi {#webhooks-and-message-filters}

- Aprire **Mailbox → Webhook Impostazioni Impostazioni impostazioni**.
- Scegliere una preimpostazione o specificare una destinazione, metodo HTTP e modello del corpo.
- Utilizzare il filtro visivo o JSON per abbinare i messaggi selezionati, controllare il filtro contro un messaggio, quindi testare la notifica prima di salvare.
- Gli amministratori possono anche configurare un webhook globale o una lista di indirizzi consentiti.

[Campi, operatori e modelli](./webhook)

[![Webhook editor con preset e filtro visivo](/screenshots/webhook-en.webp)](/screenshots/webhook-en.webp)

## Telegram {#telegram}

- In **Admin → Telegram Bot**, collegare il bot e configurare i suoi obiettivi di notifica.
- Gli utenti possono legare una casella di posta, leggere i messaggi in arrivo in Telegram e aprire la Mini App quando configurata.

[Configurazione Bot, comandi e Mini App](./telegram)

[![Telegram connessione bot e impostazioni di notifica](/screenshots/telegram-en.webp)](/screenshots/telegram-en.webp)

## Client postali, gli agenti API e AI {#mail-clients-the-api-and-ai-agents}

| Connessione | Come usarlo |
| --- | --- |
| SMTP e IMAP | Distribuisci il proxy, configura il suo host, porte e TLS, quindi aggiungi la casella di posta al tuo client di posta. SMTP invia messaggi e IMAP Li legge. [Impostazione del proxy](./config-smtp-proxy) |
| Mailbox API | [Creare un indirizzo](./new-address-api), usare le sue credenziali a [leggere la mail](./mail-api) o [Invia mail](./send-mail-api)Allora... [rimuovere l'indirizzo](./delete-address) quando è finito. |
| Agente dell'AI | In **Impostazioni della casella di posta**, aprire il pannello delle credenziali. API URL di base e le credenziali della casella di posta per l'abilità in bundle per leggere i messaggi parsed o inviare una risposta. [Configurazione dell'agente](./agent-email) |

Le istruzioni dell'agente AI nella finestra di dialogo delle credenziali vengono visualizzate quando `ENABLE_AGENT_EMAIL_INFO` è abilitato.

[![Impostazioni dell'agente dell'AI con le credenziali della casella di posta del campione](/screenshots/agent-en.webp)](/screenshots/agent-en.webp)

![IMAP e SMTP Impostazioni account in un client di posta](/feature/imap.png)

## Routing, parsing e estensioni {#routing-parsing-and-extensions}

- Impostazione [Cloudflare Email Routing](../email-routing) fornire messaggi in arrivo al Worker. Gli operatori possono configurare una destinazione di inoltro globale o regole corrispondenti a dominio, mittente e destinatario nel [Worker impostazioni](../worker-vars).
- La ruggine/WASM processi di parser MIME Per le integrazioni che necessitano di un parser separato, seguire il [Parser Worker configurazione](./mail_parser_wasm_worker).
- Un ulteriore Worker può elaborare i messaggi attraverso un servizio RPC binding dopo il passaggio webhook. [Worker Estensione](./another-worker-enhanced)
- Le impostazioni di distribuzione Frontend includono Google Ads e le opzioni di analisi. [Configurazione annunci Google](./google-ads) · [Variabili frontali](../frontend-vars)

[![Regole di inoltro per domini, mittenti e destinatari](/screenshots/forwarding-en.webp)](/screenshots/forwarding-en.webp)
