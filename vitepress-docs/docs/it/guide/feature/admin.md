# Console di amministrazione {#admin-console}

> [!NOTE]
> È necessario configurare `ADMIN_PASSWORDS` o `ADMIN_USER_ROLE` per accedere alla console di amministrazione
> Configurazione del ruolo dell'amministratore: se il ruolo dell'utente è uguale a ADMIN_USER_ROLE, è possibile accedere alla console di amministrazione

Dopo aver implementato l'applicazione frontend, fare clic sul logo superiore sinistro 5 volte o visitare il percorso `/admin` per entrare nella console Admin.

È necessario configurare `ADMIN_PASSWORDS` nel backend o garantire che il ruolo utente corrente è `ADMIN_USER_ROLE` , altrimenti l'accesso alla console sarà negato.

## Creazione e Login di Mailbox Batch Link Esportazione {#batch-mailbox-creation-and-login-link-export}

In **Admin Console → Mailbox Management → Crea indirizzo e-mail**, cambiare la modalità di creazione dal default **Creazione unica** a **Creazione di batch**. Selezionare il dominio, il prefisso e il subdominio casuale/custom opzionale, quindi inserire un conteggio batch da **Da 1 a 100** (default 10) e clicca **Crea batch**Ogni casella di posta riceve un nome casuale generato dal browser. La modalità singola mostra il campo di nome; la modalità batch mostra il campo di conteggio. Entrambe le modalità condividono le impostazioni di dominio.

Se una richiesta fallisce, la creazione si ferma senza riprovare e conserva successi confermati. Una richiesta interrotta può già aver creato una casella di posta con un risultato sconosciuto; controllare la mailbox prima di iniziare un altro lotto.

Fare clic su **Esportazione CSV** per aprire la finestra di dialogo esportazione, scegliere un formato, quindi fare clic **Scarica CSV** per scaricare UTF-8 CSV contenente solo `address` e `login_url`. Ogni link apre la casella di posta creata su questo frontend. Le righe di successo si accumulano tra i lotti e rimangono quando si passano le modalità di creazione, fino a quando **Risultati chiari** è cliccato o si lascia la vista; sono tenuti solo in memoria. Modalità di commutazione, impostazioni condivise, esportazione e chiaro non sono disponibili durante la creazione.

- **CSV per foglio di calcolo elettronico** (`mailbox-login-links.csv`): per Excel o Google Sheets. Una cella che inizia con `=`, `+`, `-`, `@`, ritorno della scheda o del carrello (ad esempio un indirizzo da tale `PREFIX`) è scritto con un leader `'` così fogli di calcolo mantenere come testo. Programmi di lettura di questo file vedere il `'` come parte del valore.
- **CSV senza perdite** (`mailbox-login-links-raw.csv`): per script e programmi. Standard CSV citando solo, quindi un parser CSV restituisce gli indirizzi originali e link di login invariati. Non aprirlo in un foglio di calcolo se un indirizzo inizia con uno dei caratteri sopra elencati.

Chiunque abbia un link di login può accedere a quella casella di posta. Trattare il CSV come credenziali di posta e condividerlo in privato. Le distribuzioni private richiedono ancora le credenziali di accesso al sito esistenti; queste non sono incluse nell'esportazione.

## Admin Passwords vs Account utente {#admin-passwords-vs-user-accounts}

`ADMIN_PASSWORDS` è la password per la console Admin. Non è un account utente del sito
e non corrisponde a nessuna casella di posta. L'accesso con una password di amministratore garantisce l'accesso a
la console, ma che il login stesso non può ricevere la posta.

Gli account utente del sito sono memorizzati nella tabella `users` e utilizzano il flusso di login dell'utente.
ricevere la posta dipende dal fatto che essi hanno creato o vincolato una casella di posta.
la cui e-mail di account è `admin@example.com` non concede automaticamente le autorizzazioni di amministratore.

Se si desidera un account utente per accedere alla console Admin, configurare `ADMIN_USER_ROLE` e assegnare
stesso ruolo a quell'utente nella gestione degli utenti.

![admin](/feature/admin.png)

## Statistiche {#statistics}

La pagina Statistica mostra i totali di tutto il sito per la posta ricevuta, le caselle di posta, gli utenti, e la posta inviata, più caselle di posta attive e gli utenti negli ultimi 7 e 30 giorni. L'attività si basa sull'ultima volta di aggiornamento di ogni record.

Usa il selettore delle date per vedere l’andamento della posta ricevuta e inviata, delle caselle create e delle registrazioni. I grafici contano solo i record conservati, raggruppati per data UTC. Puoi scegliere un intervallo di massimo 30 giorni.

## Lista Mailbox Sorting {#mailbox-list-sorting}

**Admin Console → Mailbox Management → Mailboxs** supporta l'ordinamento della colonna. Fare clic su un intestazione della colonna per attivare l'ordine ascendente/decrescente per:

- ID
- Indirizzo email
- Creato a
- Aggiornato At
- Contatore di posta
- Invia il conto

Quando si cerca di indirizzi e-mail, la paginazione si resetta automaticamente alla pagina 1.

## Blocco dei mittenti {#received-email-sender-blocklist}

Apri **Gestione delle caselle di posta → Impostazioni postali globali** e cerca **Blocca parole chiave per ricevere e-mail**.

Inserisci l’indirizzo del mittente o una sua parte, ad esempio `@example.com`. Il Worker cerca il testo nel mittente della busta SMTP e in tutti gli indirizzi dell’intestazione `From`. Distingue maiuscole e minuscole e ignora i nomi visualizzati. Per impostazione predefinita rifiuta i messaggi corrispondenti prima di analizzarne o salvarne il contenuto.

Le parole chiave per bloccare i nomi delle caselle vengono verificate separatamente alla creazione di un indirizzo.

Per salvare una lista non vuota dalla console di amministrazione serve un binding `KV`. In sua assenza, l’API restituisce HTTP 400. Senza KV, specifica le parole chiave separate da virgole nella variabile [`BLACK_LIST`](../worker-vars#email-reception-related-variables) del Worker. Si applicano le stesse regole.

Aggiorna tutti i Worker che condividono questo database D1 e tutte le interfacce collegate. Per conservare i messaggi che corrispondono a una delle due liste, aggiorna D1 a `v0.0.15` nella console di amministrazione in **Impostazione rapida → Database → Banca dati di migrazione**. Dopo la migrazione, `GET /admin/account_settings` restituisce `junkFolderAvailable: true`.

I database precedenti alla versione `v0.0.4` senza la colonna `metadata` continuano a ricevere la posta in arrivo. Fino alla migrazione, l’inoltro conserva il messaggio originale perché il Worker non può identificarlo con certezza per eliminarlo.

Se un database esistente non ha `db_version`, segui la [guida all’aggiornamento di D1](../ui/d1#update-database-schema). Verifica lo schema, applica le patch mancanti in ordine di rilascio e poi esegui `POST /admin/db_migration`. Non inizializzare un database aggiornato solo in parte.

Se hai eseguito manualmente `db/2026-12-24-mail-junk.sql` sulla versione `v0.0.14`, fai comunque clic su **Banca dati di migrazione** per registrare la nuova versione. Il file SQL aggiorna solo lo schema.

In **Impostazioni postali globali** attiva **Sposta i messaggi bloccati in Spam** (`emailRuleSettings.moveBlockedToJunk`) e fai clic su **Salva** in alto nella pagina.

Se si accettano indirizzi sconosciuti, solo gli amministratori possono leggere lo spam ricevuto prima della registrazione.

Per cancellare le parole chiave dei mittenti, recupera le impostazioni con `GET /admin/account_settings`. Mantieni gli altri valori, integra `{"fromBlockList": [], "clearFromBlockList": true}` nelle impostazioni complete e inviale con `POST /admin/account_settings`. Un array vuoto da solo conserva le parole chiave.

Ometti `emailRuleSettings.moveBlockedToJunk` se non è cambiato. Questo protegge solo il valore attuale di questa opzione. Coordina le altre modifiche con gli amministratori per evitare di sovrascriverle con valori precedenti. Se `verifiedAddressList` contiene valori e il binding `SEND_MAIL` è stato rimosso, ripristinalo prima di salvare per evitare un errore HTTP 400.

Restano attivi i controlli configurati sui destinatari sconosciuti e sull’autenticazione del mittente. I messaggi in **Spam** non attivano inoltri, risposte automatiche, estrazione tramite IA o notifiche. La cartella è disponibile nella vista completa della casella di posta, nel centro utenti e nella console di amministrazione. La pulizia pianificata include sia la posta in arrivo sia lo spam.

::: warning Ripristino di una versione senza la cartella Spam
I vecchi Worker possono mostrare lo spam nella posta in arrivo, inviarlo durante un test del webhook o eliminarlo quando si svuota la posta in arrivo di un indirizzo. Le vecchie interfacce possono aprire automaticamente l’anteprima e caricare immagini remote.

Disattiva l’opzione, fai clic su **Salva** e attendi il completamento delle consegne in corso. Mantieni attive le nuove versioni mentre esegui il backup di tutti i messaggi di spam e li rimuovi da D1, inclusi i relativi frammenti in `raw_mail_chunks`. Ripristina la versione precedente solo dopo aver verificato che non rimangano dati di questi messaggi.
:::

## Se il tuo sito web è solo per l'accesso privato, puoi disabilitare questo controllo {#if-your-website-is-for-private-access-only-you-can-disable-this-check}

`DISABLE_ADMIN_PASSWORD_CHECK = true`

Configurare i controlli di accesso indipendenti per tutte le rotte di Admin prima di abilitare questa impostazione.Esclude il controllo password di Admin, in modo che chiunque possa raggiungere tali percorsi, compresi gli utenti con accesso attraverso la password del sito, possa eseguire le operazioni di Admin.

## Lista nera IP / Whitelist {#ip-blacklist-whitelist}

Configurare il controllo di accesso in Admin Console → **Impostazioni della lista nera IP**. Si applica a: creare indirizzo, inviare la posta, inviare posta esterna API, registrazione utente e verifica endpoint di codice.

### Whitelist IP (modalità complessa) {#ip-whitelist-strict-mode}

Quando abilitato, **solo solo** Gli IP whitelist possono accedere a endpoint protetti; tutti gli altri ricevono 403.

- Inserzioni in pianura: corrispondenza esatta (nessuna sottostringa), ad esempio `1.2.3.4`
- Entrate Regex: utilizzare modelli ancorati, ad esempio `^192\.168\.1\.\d+$`
- Controlli della lista nera di skip IPs
- Se la whitelist è abilitata ma l'elenco è vuoto, il server ignora l'interruttore (fail-open per evitare il blocco)

### Elenco IP {#ip-blacklist}

Quando abilitato, gli IP corrispondenti ricevono 403. Supporta la corrispondenza del testo sottostring o regex.

### ASN Organizzazione Blacklist {#asn-organization-blacklist}

Blocca per nome ISP/provider, caso insensibile. Supporta testo o corrispondenza regex.

### Sfogliatrice Impronte Nero {#browser-fingerprint-blacklist}

Bloccare le richieste dell'intestazione `x-fingerprint` utilizzando l'accoppiamento sottostringa sensibile al caso o un'espressione regolare.

### Limite di richiesta giornaliera {#daily-request-limit}

Il contatore giornaliero per-IP richiede un binding `KV`, che si resetta a mezzanotte UTC e restituisce 429 quando il conteggio registrato raggiunge il limite configurato (1–1,000,000).
