# Passaggio dell'amministratore {#admin-walkthrough}

Aprire la console di amministrazione `/admin` utilizzando una password di amministratore o un account con il ruolo di amministratore. [Accesso e autorizzazioni all'amministrazione](./admin)

## Mailbox, utenti e ruoli {#mailboxes-users-and-roles}

- In **Gestione delle caselle di posta**, query o sort address, ispezionare i loro conti di posta, creare indirizzi in batch e gestire caselle di posta esistenti.
- Utilizzare **Email** sezione per ispezionare ricevuta, indirizzo sconosciuto e posta inviata.
- Utilizzare le impostazioni di accesso del mittente per concedere o limitare l'invio.

[Gestione Mailbox ed esportazione batch](./admin) · [Invio della configurazione](../config-send-mail)

[![Elenco delle caselle di posta di amministratore con le operazioni di per-indirizzo](/screenshots/addresses-en.webp)](/screenshots/addresses-en.webp)

- In **Utente**, ispezionare gli indirizzi di un account, assegnare il suo ruolo o gestire l'accesso.
- Per-role limita il controllo di quanti indirizzi un utente può legare.
- Le impostazioni Worker possono anche limitare domini e prefissi per ruolo.

[Amministrazione utente](./admin-user-management) · [Worker variabili](../worker-vars)

[![Elenco degli account nella console di amministrazione](/screenshots/users-en.webp)](/screenshots/users-en.webp)

[![Limiti di indirizzo per due ruoli di esempio](/screenshots/roles-en.webp)](/screenshots/roles-en.webp)

Utilizzare **OAuth2** impostazioni **Utente** per registrare un fornitore e configurare il suo callback.

[OAuth2 guida](./user-oauth2)

[![OAuth2 impostazioni del fornitore](/screenshots/oauth-en.webp)](/screenshots/oauth-en.webp)

## Controlli di abuso e AI {#abuse-controls-and-ai}

- L'amministrazione Mailbox include restrizioni IP e ASN, blocco impronte digitali, limiti di richiesta e accesso al mittente.
- Gli operatori possono anche configurare le password del sito, Turnstile, le regole dello spam e l'inoltro.

[Controlli di accesso all'amministratore](./admin) · [Worker configurazione](../worker-vars) · [Ricevitore di posta elettronica blocklist](./admin#received-email-sender-blocklist)

[![Impostazioni IP e limite di richiesta](/screenshots/access-en.webp)](/screenshots/access-en.webp)

La lista dei permessi governa l'estrazione di Workers AI e i riassunti e le traduzioni del modello del sito. L'estrazione del codice locale rimane disponibile al di fuori della lista dei permessi, compreso come un fallback in modalità AI.

[Configurazione AI](./ai-extract)

[![Identificazione dell'indirizzo di estrazione dell'AI](/screenshots/ai-en.webp)](/screenshots/ai-en.webp)

## Codici di redenzione {#redemption-codes}

- Scegliere un tipo di beneficio, generare codici in lotti, quindi cercare, disabilitare o esportare i codici come necessario.
- Gli utenti possono cercare un codice prima di reclamarlo.

[Guida al codice di redenzione](./redeem-code)

[![Tipologie di codice di redenzione e azioni batch](/screenshots/redeem-en.webp)](/screenshots/redeem-en.webp)

## Database, statistiche e pulizia {#database-statistics-and-cleanup}

- **Impostazione rapida → Database** mostra le versioni di schema in esecuzione e attesa.
- Utilizzare questa pagina per inizializzare o migrare il database quando necessario.
- Selezionare il piano D1 per confrontare l'utilizzo con la sua capacità.
- Le caratteristiche opzionali come la scadenza dell'indirizzo o la posta grezza può richiedere una migrazione dello schema.

[D1 configurazione](../ui/d1) · [Worker caratteristiche bandiere](../worker-vars)

[![Versioni dello schema e D1 capacità di stoccaggio](/screenshots/database-en.webp)](/screenshots/database-en.webp)

- **Statistiche** visualizza i totali di posta, indirizzo e account più le tendenze quotidiane.
- Selezionare un intervallo di tempo per ispezionare le modifiche nella posta in arrivo, posta in uscita, registrazioni e nuovi indirizzi.

[Dati statistici](./admin#statistics)

[![Statistiche dell'amministrazione con tendenze quotidiane dai dati del campione](/screenshots/statistics-en.webp)](/screenshots/statistics-en.webp)

- In **Manutenzione**, selezionare una categoria di pulizia e soglia di età.
- Verificare prima di eseguire la pulizia o abilitare l'attività pianificata.
- La pulizia programmata richiede un trigger cron Worker.
- Le politiche coprono vecchie mail, caselle di posta inattive o non in arrivo e indirizzi scaduti.

[Configurazione Cron](../worker-vars)

[![Controlli di manutenzione per pulizia programmata o manuale](/screenshots/cleanup-en.webp)](/screenshots/cleanup-en.webp)
