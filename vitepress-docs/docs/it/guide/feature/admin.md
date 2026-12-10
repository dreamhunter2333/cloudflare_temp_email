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

## Ricevitore di posta elettronica blocklist {#received-email-sender-blocklist}

Aprire **Gestione Mailbox → Impostazioni postali globali** e trovare **Blocca parole chiave per ricevere e-mail**.

La Worker controlla ogni parola chiave come sottostringa sensibile al caso del mittente della busta SMTP e ogni indirizzo e-mail parsed dall'intestazione `From`. I nomi dei display vengono ignorati.

**Indirizzo Block Parole chiave per gli utenti (Admin può saltare)** si applica separatamente ai nomi degli indirizzi durante la creazione di caselle di posta.

Salvare un mittente non vuoto nella console Admin richiede un `KV` senza di essa, il API restituisce HTTP 400. Per una distribuzione senza KV, impostare il Worker ambiente variabile [`BLACK_LIST`](../worker-vars#email-reception-related-variables) a un elenco di parole chiave separato da virgola, che utilizza le stesse regole di corrispondenza.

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
