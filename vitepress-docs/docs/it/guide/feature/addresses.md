# Indirizzo mailbox {#mailbox-addresses}

## Creare e riaprire una casella di posta {#create-and-reopen-a-mailbox}

- Al punto di entrata della casella di posta, scegliere un dominio consentito e generare o inserire un nome.
- A seconda della politica del sito si può anche scegliere un subdominio o un tempo di scadenza.
- Salvare le credenziali o impostare una password della casella di posta per riaprire l'indirizzo.
- Gli amministratori possono creare indirizzi singolarmente o in batch.

[Metodi di accesso](../login) · [Sottodomini](./subdomain) · [Creazione di indirizzi API](./new-address-api)

Una password della casella di posta è disponibile quando `ENABLE_ADDRESS_PASSWORD` è abilitato. In modalità solo per password, il token di sessione scade dopo 30 giorni a meno che non rinnovato. Salvare la password della casella di posta in modo da poter accedere nuovamente quando il token scade.

[![Accedi a una singola casella di posta o crea un indirizzo](/screenshots/mailbox-login-en.webp)](/screenshots/mailbox-login-en.webp)

[![Creazione di indirizzi nella console di amministrazione](/screenshots/create-en.webp)](/screenshots/create-en.webp)

## Impostazioni della casella di posta {#mailbox-settings}

- Aprire **Impostazioni della casella di posta** per visualizzare le credenziali disponibili, modificare la password della casella di posta, cancellare la posta ricevuta o inviata, o cancellare l'indirizzo se consentito.
- Cancellare la posta e cancellare un indirizzo influisce sui dati memorizzati.

[Mailbox API e rinnovo della sessione](./mail-api) · [Cancellazione dell'indirizzo](./delete-address)

[![credenziali Mailbox, password e azioni di pulizia](/screenshots/mailbox-settings-en.webp)](/screenshots/mailbox-settings-en.webp)
