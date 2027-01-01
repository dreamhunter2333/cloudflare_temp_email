<!-- markdownlint-disable-file MD004 MD024 MD033 MD034 MD036 -->
# Registro delle modifiche

<p align="center">
  <a href="../../CHANGELOG.md">English</a> |
  <a href="../../CHANGELOG.ZH-CN.md">简体中文</a> |
  <a href="CHANGELOG.JA.md">日本語</a> |
  <a href="CHANGELOG.ES.md">Español</a> |
  <a href="CHANGELOG.PT-BR.md">Português (Brasil)</a> |
  <a href="CHANGELOG.DE.md">Deutsch</a> |
  <a href="CHANGELOG.AR.md">العربية</a> |
  <a href="CHANGELOG.ZH-HANT.md">繁體中文</a> |
  <a href="CHANGELOG.FR.md">Français</a> |
  <a href="CHANGELOG.RU.md">Русский</a> |
  <a href="CHANGELOG.IT.md">Italiano</a>
</p>

## v1.16.0(main)

### Funzionalità

- feat: |UI| Unificazione della casella di posta e del centro utenti in un'unica pagina: rimozione del menu sinistro nell'intestazione, spostamento di Amministrazione e login/menu utente a destra (nascosto se il sistema utenti è disabilitato), barra degli indirizzi rinnovata con vista aggregata e schede moderne con supporto per tutte le posizioni.
- feat: |UI| Completa la migrazione e il restyling moderno di tutte le viste della Console di Amministrazione (Utenti, Impostazioni, OAuth2, Ruoli, Impostazioni globali, Codici riscatto, Config Worker, Telegram, Webhook, Estrazione IA, Blacklist IP, Database, Manutenzione, Creazione/Blocco, Composizione, Statistiche e menu mobile) con componenti proprietari senza tag Naive UI.
- feat: |Interfaccia| Apri Aspetto dalla barra superiore o dal menu mobile. Il pulsante del tema alterna le modalità automatica, chiara e scura. Sul desktop, il pulsante mostra la modalità selezionata.
- feat: |Interfaccia| Modernizzato il layout della Console di Amministrazione con barra laterale raggruppata su desktop e menu mobile, rinnovando Statistiche, Caselle, Creazione/Creazione in blocco, Email/Inviate/Scrivi e Controllo accesso mittenti con schede, dialoghi e barre di ricerca adattati al tema.
- feat: |UI| Modernizzazione delle pagine del Centro utente (Gestione indirizzi, Posta/Inviati/Composizione utente, Impostazioni e dialoghi Passkey, Associa indirizzo e callback OAuth2) con card, dialoghi e barre di ricerca coerenti con il tema.
- feat: |UI| Modernizzazione delle pagine della casella principale (Composizione email, Impostazioni casella, Web Push, Risposta automatica, Allegati S3, Indirizzi locali e Modalità semplice) con card, dialoghi e controlli coerenti con il tema.
- feat: |UI| Modernizzazione dei componenti principali di posta (Posta in arrivo, Inviati, riepilogo, lettore e selettore indirizzi) con barre degli strumenti, pannelli divisi e finestre di dialogo coerenti con il tema.
- feat: |UI| Rinnova le viste di ingresso (Accesso, Barra indirizzi, Riscatto e Info) con card adattate al tema, spaziatura più pulita e modali responsive.
- feat: |UI| Rinnova la barra superiore, il piè di pagina e la struttura con intestazione fissa, cambio rapido del tema e drawer a schermo intero su mobile con selettore tema a tre stati.
- feat: |UI| Aggiunge le tre modalità tema (Automatico, Chiaro, Scuro) e 5 temi predefiniti chiari e scuri nelle impostazioni Aspetto.
- feat: |Email| Consenti di limitare ogni canale Resend di riserva a specifici domini del mittente.
- feat: |Email| Limita il saldo iniziale alle caselle collegate e mostra lo stato delle richieste. Eliminando la casella si conserva la richiesta e si disattiva l’invio.
- feat: |Email| Salva e riutilizza modelli di email personalizzati in questo browser per ciascuna casella di posta (#790).
- feat: |Web Push| Ricevi notifiche per le nuove email anche a pagina chiusa.
- feat: |Email| Aggiunge un controllo IA facoltativo per bloccare gli invii abusivi. Le email di verifica del sistema rientrano nel limite globale senza scalare il saldo dell’indirizzo mittente.
- feat: |Email| Aggiunge un canale di riserva facoltativo tramite Resend o SMTP e un menu a discesa a selezione multipla per i mittenti di verifica di riserva. Invia le email di verifica nella lingua dell’utente.
- feat: |i18n| Aggiungere il vietnamita (`vi`) all’interfaccia, ai messaggi del Worker, a Telegram e ai riepiloghi e alle traduzioni delle email con IA.
- feat: |Frontend| Aggiungere il frontend miuix_frontend.
- feat: |Amministrazione| Imposta la lunghezza del nome casuale e un prefisso personalizzato nella creazione singola o in blocco delle caselle.
- feat: |Webhook| Migliorare il modello Bark per usare POST `/push` con `device_key` nel corpo JSON invece che nell'URL; il contenuto della mail non è più incluso per impostazione predefinita e le configurazioni Webhook salvate restano invariate.
- feat: |i18n| Aggiungere cinese tradizionale, francese, russo e italiano all’interfaccia, al Worker, a Telegram e alla documentazione.
- feat: |i18n| Aggiungi errori Worker localizzati, selezione della lingua Telegram e documentazione araba
- feat: |Fronte| Aggiungi un linguaggio di interfaccia arabo ( `ar` ) con un layout di destra a sinistra, caratteri arabi-capable e una traduzione completa; l'arabo è disponibile anche come destinazione di traduzione per posta

### Correzioni di bug

- fix: |Frontend| Nascondere le pubblicità laterali sotto i 1200 px e mostrare gli avvisi scorrevoli sui tablet, fino a sei righe.
- fix: |Frontend| Nascondere gli annunci laterali nel pannello di amministrazione quando la finestra è larga meno di 1440 px per lasciare più spazio alle tabelle.
- fix: |Frontend| I risultati e la paginazione dei permessi di invio seguono l’ultima ricerca confermata. Su dispositivi mobili il menu delle azioni si apre al primo tocco.
- fix: |Frontend| Allineare l’icona e il pulsante di chiusura dell’avviso alla prima riga di testo.
- fix: |Frontend| Mantiene visibili gli stati dei permessi di invio e azzera il totale se la ricerca non restituisce risultati.
- fix: |Frontend| Mostrare le autorizzazioni di invio revocate con un badge grigio nel pannello di amministrazione.
- fix: |Frontend| Il titolo e il pulsante per comprimere la barra laterale restano visibili durante lo scorrimento del menu di amministrazione su desktop.
- fix: |Frontend| Se lo spazio nella barra superiore su desktop è limitato, nascondere prima le etichette di stato e lingua e per ultime quelle della navigazione principale.
- fix: |Frontend| Il messaggio selezionato non copre più la barra di navigazione durante lo scorrimento.
- fix: |Frontend| Adattare i controlli a scelta singola allo spazio disponibile ed evitare che il filtro della posta vada a capo troppo presto e che la barra laterale si sposti al cambio di menu nel pannello di amministrazione.
- fix: |Frontend| Rendere interamente visibile il pulsante Applica nel selettore di date delle statistiche di amministrazione sugli schermi bassi.
- fix: |Frontend| Evitare che le prime lingue dell’elenco vengano tagliate nel menu su dispositivi mobili.
- fix: |Frontend| Sui dispositivi mobili, aprire i messaggi ricevuti e inviati subito sotto la barra superiore del sito.
- fix: |Frontend| Evitare che il badge della console di amministrazione venga tagliato sugli schermi stretti.
- fix: |Frontend| Tradurre i nomi dei temi, sostituire la scheda Informazioni duplicata con la pagina di supporto e reindirizzare `/admin` a `/admin-portal` per evitare conflitti con le API.
- fix: |Frontend| Evitare che i numeri di pagina vengano tagliati al ridimensionamento e invertire le frecce di navigazione nei layout da destra a sinistra.
- fix: |Frontend| Consentire lo scorrimento della pagina sui grafici delle statistiche di amministrazione mantenendo lo zoom con Ctrl + rotellina.
- fix: |Frontend| Fissare le frecce di paginazione su una sola riga, usare tutta la larghezza sotto l’icona degli avvisi e rimuovere il pulsante mobile per tornare in alto.
- fix: |Email| Gli elementi vuoti e gli spazi intorno alle virgole in `BLACK_LIST` vengono ignorati. Una virgola finale non blocca più tutta la posta in arrivo.
- fix: |Frontend| Mostrare i dettagli e le azioni delle passkey senza scorrimento orizzontale sugli schermi stretti.
- fix: |Frontend| Su schermi stretti, mostrare i titoli lunghi delle finestre di dialogo su più righe senza troncarli.
- fix: |Frontend| Segnalare le cartelle vuote e mostrare per intero la scheda delle impostazioni della casella anche su schermi da 320 px. Rimuovere le caselle eliminate dall’elenco locale.
- fix: |Frontend| Mostrare il nome della casella e il dominio sulla stessa riga se c’è spazio, centrare Turnstile e spostare il pulsante di aggiornamento in alto a destra.
- fix: |Frontend| Tornare al modulo di accesso quando non è più possibile creare una casella e mantenere la selezione da tastiera al passaggio del mouse sulle opzioni disabilitate.
- fix: |Frontend| Mantenere l’URL di destinazione quando si riprova a caricare una pagina dopo un errore di caricamento differito.
- fix: |Frontend| Ritentare il caricamento del foglio di stile principale fino a tre volte senza ricaricare la pagina.
- fix: |Frontend| Mostrare per intero i nomi delle modalità e dei temi predefiniti nella pagina Aspetto sugli schermi stretti.
- fix: |Frontend| Allineare il testo dell’annuncio nella pagina Informazioni in base alla direzione di lettura.
- fix: |API| Restituire HTTP 400 se il corpo della richiesta contiene JSON non valido.
- fix: |i18n| Mostra il cinese semplificato al primo posto e l’inglese al secondo nei menu delle lingue senza modificare il rilevamento della lingua del browser.
- fix: |Telegram| Quando un utente blocca o sblocca il bot, il cambio di stato viene confermato senza inviare messaggi, evitando errori e nuovi tentativi di consegna del webhook.
- fix: |Inoltro di posta| Se una destinazione di `FORWARD_ADDRESS_LIST` non riesce (ad esempio perché non è verificata), l’inoltro prosegue verso gli altri indirizzi.
- fix: |Frontend| Il menu delle lingue resta accessibile quando è visibile un avviso del sito.
- fix: |Frontend| Gli avvisi del sito con l’icona del megafono grigio appaiono in basso se la finestra è più stretta di 768 px e in alto a destra da 768 px in su.
- fix: |Frontend| I testi dei link e gli URL lunghi estratti dall’IA vanno a capo nella vista mobile dei messaggi.
- fix: |Frontend| Se un modulo del frontend non si carica dopo la distribuzione, il caricamento viene ritentato dopo 1, 3 e 8 secondi dal primo errore, al massimo tre volte al minuto.
- fix: |Frontend| Cloudflare Pages restituisce HTTP 404 per i file mancanti in `/assets/`.
- fix: |Amministrazione| Evita richieste duplicate quando si cambia tipo o si cercano codici di riscatto dalla seconda pagina in poi.
- fix: |Email| Registra il motivo per cui `/user_api/verify_code` rifiuta una richiesta con HTTP 400.
- fix: |Email| Registra il motivo per cui `/api/new_address` rifiuta una richiesta con HTTP 400.
- fix: |Email| Se il caricamento dei crediti di invio non riesce, è ancora possibile eliminare i modelli locali e riprovare in entrambe le interfacce.
- fix: |Email| Caricamento separato dei crediti di invio per mantenere accessibile la posta in arrivo prima della migrazione dello stato di approvazione.
- fix: |Web Push| La mancata revoca delle notifiche non impedisce più di uscire dalla casella. La mini app di Telegram nasconde le impostazioni Web Push e mantiene gli abbonamenti del browser quando si scollega una casella.
- fix: |Frontend| All’apertura della pagina di invio non vengono più riutilizzate le credenziali scadute dell’account. La sessione della casella di posta resta attiva.
- fix: |Frontend| Aggiornare Turnstile se la creazione della casella di posta non riesce e attendere un nuovo token prima di riprovare.
- fix: |IMAP Proxy| Inviare durante STARTTLS l'intera catena di certificati di `imap_tls_cert` e non solo il certificato foglia, così i client non falliscono più con "unable to get local issuer certificate" quando si usa un PEM fullchain.
- fix: |Autenticazione| Applicare il limite di richieste per IP configurato agli accessi con password alle caselle di posta e agli account utente e confrontare le password in tempo costante. Il confronto a tempo costante si applica anche alle password di amministrazione e di accesso al sito.
- fix: |Frontend| Rimuovere gli spazi e gli a capo iniziali e finali dal token prima di accedere alla casella di posta.
- fix: |Mailbox| Le caselle autorizzate possono usare un modello personalizzato al posto del modello predefinito del sito.
- fix: |Mailbox| Per usare il proxy con modelli personalizzati basta attivare `ENABLE_CUSTOM_MAIL_PROCESSING`, senza modificare le regole di instradamento del Worker.
- fix: |Webhook| Bloccare SSRF tramite URL webhook configurati dall'utente: all'attivazione, al test e alla consegna sono accettati solo URL http/https pubblici senza credenziali incorporate, i reindirizzamenti non vengono più seguiti (sostituire gli URL che reindirizzano con la destinazione finale), un vecchio webhook disattivato può ancora essere spento e una consegna fallita non sopprime più le altre.
- fix: |Fronte| Tenere il menu di lingua sullo schermo nell'interfaccia araba sul desktop e sul mobile.
- fix: |Configurazione| Utilizzare l'impostazione predefinita per le impostazioni numeriche malformate o non-finite (come una stringa vuota, `12abc` , o `Infinity` ) preservando al contempo il valore intero delle stringhe numeriche esistenti come `1e3` .
- fix: |Telegram| Continuare a inviare le notifiche delle email su Telegram agli altri destinatari se l’invio a una chat non riesce.
- fix: |Webhook| Usare il corpo HTML come fallback quando l'e-mail non ha una parte di testo, così `${parsedText}` non è più vuoto per le e-mail solo HTML; mantenere gli URL dei link quando si converte l'HTML in testo.

### Miglioramenti

- perf: |Casella di posta| La casella principale e la modalità semplice non contano i messaggi per impostazione predefinita. Per usare il conteggio nella paginazione, attiva «Mostra il numero totale di pagine» in Aspetto.
- docs: |Docs| Aggiungere una panoramica e una guida alla distribuzione dell’interfaccia Miuix a tre riquadri.
- docs: |Docs| Aggiungere al README e alla guida rapida una richiesta da copiare per la distribuzione con un agente IA.

## v1.15.0

### Caratteristiche

- feat: |Mailbox| Abilitare i riassunti e le traduzioni dei modelli personalizzati con `ENABLE_CUSTOM_MAIL_PROCESSING` (fuori per impostazione predefinita), collegarsi direttamente per impostazione predefinita o optare per il proxy lato server ai endpoint del modello HTTPS pubblico.
- feat: |Mailbox| Opzionalmente leggere la posta memorizzata per i riassunti e le traduzioni (fuori per impostazione predefinita); entrambe le modalità condividono un limite di ingresso del modello configurabile che predefinisce i 24.000 caratteri.
- feat: |Mailbox| Aggiungi i riassunti on-demand e la traduzione in-place, incluso HTML I lettori possono tornare all'originale, mentre un riassunto sta caricando, e il passaggio tra desktop e lettori mobili ripristina l'originale. `ENABLE_MAIL_PROCESSING` (fuori per impostazione predefinita). Supporta Workers AI, OpenAI Chat Completions, OpenAI Responsese Claude Messages e utilizza l'elenco dei permessi di indirizzo AI esistente. La lingua di traduzione può essere selezionata in Impostazioni Mailbox (#1243, #1244).
- feat: |Mailbox| Aggiungi `ENABLE_ADDRESS_EXPIRY` funzione flag (default) `false`); quando abilitato, supporto opzionale `expiresAt` scadenza per la creazione di indirizzi tramite API (`/api/new_address`, `/admin/new_address`) e Web UI (defaults to never expiring), far rispettare la scadenza nei controlli condivisi della casella di posta auth e dell'utente single-address, e pulire gli indirizzi scaduti in lotti di cron legati; aggiornare lo schema del database a `v0.0.11` (migrare il database prima di abilitare; la cancellazione effettiva dipende dal programma di cron e dai progressi di pulizia; disabilitare l'applicazione delle pause e la pulizia senza cancellare le scadenze salvate; le implementazioni esistenti devono essere eseguite `Admin -> Quick Setup -> Database -> Migrate Database`, o `db/2026-11-18-address-expires-at.sql` se già `v0.0.10`)
- feat: |Deposito di posta| Aggiungi `ENABLE_RAW_MAIL_CHUNKS` (fuori per impostazione predefinita): quando abilitata, nuova posta il cui contenuto grezzo (o dati gzip) supera 1,000,000 byte viene memorizzato in pezzi in un nuovo `raw_mail_chunks` tavolo, quindi non manca più D1's 2MB limite di riga; la riga di posta e tutti i pezzi sono scritti in un lotto, riassemblato in ordine su lettura, e rimosso attraverso una chiave estera in cascata quando la posta, gli indirizzi o la posta scaduta vengono eliminati; posta più piccola, e nuova posta mentre la bandiera è spenta, mantiene il formato esistente e la posta in pezzi rimane leggibile dopo che la bandiera è spenta; schema di database `v0.0.12` è necessario solo per abilitare le scritture a pezzi (`Admin -> Quick Setup -> Database -> Migrate Database`, o `db/2026-11-23-raw-mail-chunks.sql` se già `v0.0.11`; fino ad allora la posta grande viene memorizzata come prima anche con la bandiera su)

### Correzioni di bug

- fix: |Amministrazioni| Attendere il ruolo dell'account prima di mostrare la finestra di dialogo della password di amministratore dopo un aggiornamento.
- fix: |Inviato| Sanitize HTML prima di rendere le anteprime di posta inviate sul desktop e sul mobile.
- fix: |Telegram| Supporto opzionale autenticazione webhook Telegram senza modificare l'URL webhook esistente. Preserve Bot API risponde restituita nella risposta webhook.
- fix: |CI| Concedere l'accesso del flusso di lavoro PR-Agent solo in lettura ai contenuti del repository.
- fix: |Fronte I18n| Escape literal `@` in en, zh, de, es, ja e pt-BR messaggi ( `forward@example.com` placeholder e OAuth2 email-format tip) come `{'@'}` , quindi vue-i18n non manca più di "in formato collegato non valido" quando queste stringhe rendering; un test ora rende ogni messaggio di ogni locale
- fix: |Invia la mail| `/admin/send_mail_by_binding` accetta gli allegati con `encoding: "base64"` e li decodifica a byte prima di consegnarli a `SEND_MAIL` , quindi i destinatari non ottengono più il testo base64 come il file; gli allegati non contrassegnati sono invariati
- fix: |Worker| Accedi alla causa sottostante quando la creazione dell'indirizzo restituisce un errore generico.
- fix: |Mailbox| Aumentare il timeout di richiesta condivisa e il limite di uscita del modello per i riassunti e le traduzioni di posta.
- fix: |Mailbox| Render messaggi in formato singolo nel loro formato originale, evitare uno sfondo bianco per la posta in chiaro in modalità dark e mostrare l'interruttore di formato solo quando entrambi i corpi sono presenti
- fix: |Mailbox| Traduci la colonna di scadenza della casella di posta nella lista di amministrazione e utenti in spagnolo, portoghese brasiliano, giapponese, e tedesco
- fix: |SMTP Proxy| Inviare `basic_password` come `x-custom-auth` quando si invia la posta, in modo che SMTP non manchi più con 401 quando il lavoratore imposta `PASSWORDS`
- fix: |Mailbox| Con l'impostazione predefinita `ADDRESS_REGEX`, minuscolo nomi degli indirizzi forniti manualmente (compreso API chiamate) prima di filtrare, quindi `Alice` crea `alice@...` invece di `lice@...`; doganale `ADDRESS_REGEX` le regole sono invariate

### Miglioramenti

- docs: |Docs| Comandi di distribuzione corretti, prerequisiti di credenziali e binding e esempi API in tutte le sei edizioni di documentazione.
- docs: |Docs| Riassumere l'architettura nel README, collegare ai dettagli completi in `docs/architecture/` , e mostrare gli screenshot inbox localizzati in modalità luce.
- docs: |Docs| Mantenere l'introduzione originale di README e spostare Star History in avanti. Mettere i pulsanti di distribuzione, demo e comunità sotto il commutatore di lingua e collegare direttamente ai tre metodi di distribuzione sotto Quick Start. Cloudflare arancione. Segnare la lingua README attiva e aggiungere alternative di testo per i badge di stato di servizio. Mantenere l'elenco completo delle funzionalità in documenti separati e mettere Resend DNS note nella guida di invio.
- docs: |Docs| Dare la guida e la funzionalità di navigazione barre laterali separate supportate dagli stessi articoli. Organizzare i passaggi illustrati in sezioni più brevi e indirizzi mailbox separati da account utente. GitHub la preparazione del rilascio e la pubblicazione alla stessa commit.
- docs: |Docs| Pubblica i riassunti di rilascio cinesi e inglesi come sezioni visibili organizzate per argomento. Fai scrivere l'annuncio Telegram e usa lo script per inviare il testo preparato.
- docs: |Docs| Proofread la documentazione giapponese, spagnola, portoghese brasiliano e tedesca, correggere i collegamenti locali e ripristinare gli esempi di distribuzione interessati.
- docs: |Docs| Pubblica README completi, rilascia le storie e le guide di distribuzione in sei lingue, con le schermate della casella di posta localizzate e le funzionalità illustrate.
- feat: |Parsing di posta| Esporre il formato del corpo originale come `bodyFormat` in entrambi i pacchetti WASM, escludendo gli allegati e preservando l'output del corpo esistente
- feat: |Mailbox| Visualizzare un tag di stato `Expired (Pending Deletion)` in Admin `Mailbox Management -> Mailboxes` e liste di casella di posta utente per caselle di posta scadute in attesa di pulizia programmata o manuale
- refactor: |Parsing di posta| Estrarre la parsing di posta in un modulo condiviso senza cambiare il comportamento di parsing o la selezione WASM
- refactor: |Indirizzo Scadenza| Estrarre i controlli di scadenza condivisi, rimuovere query duplicate e wrapper di failback, convalidare il formato e la zona di tempo di `expiresAt` (una data futura valida prima di 2100 UTC), omettere `expires_at` dalle risposte di creazione, e aggiungere la colonna di scadenza solo durante la versione di migrazione
- docs: |Impostazioni account| Distinguere l'indirizzo mailbox-creation bloccando da blocco di risposta e documento che i messaggi corrispondenti sono rifiutati piuttosto che spostati in cestino ( #983)
- docs: |Impostazioni account| Documentare il percorso del menu blocklist del mittente, il requisito KV per il salvataggio, e l'alternativa `BLACK_LIST`.

## v1.14.0

### Caratteristiche

- feat: |Inoltro di posta| Aggiungi i filtri regex dell'indirizzo del destinatario alle regole di inoltro, riutilizzando la consegna interna con qualsiasi/tutti gli abbinamenti
- feat: |Login Mailbox| Mantenere l'accesso in sessione con i dettagli di scadenza, nascondere i contenuti delle credenziali legacy e bloccare gli switch di cache legacy in modalità di sola password mantenendo la rimozione della cache
- feat: |Sessioni Mailbox| Estendere l'emissione rinnovabile di 30 giorni JWT alla creazione di casella di posta e l'accesso autorizzato di utente, amministratore e Telegram
- feat: |Sessioni Mailbox| Aggiornare solo la casella di posta attiva JWT sul rinnovo, mantenendo la cache di stringa esistente; i token storici scaduti richiedono il login; mostrare colonne di metodo di login o tag solo quando entrambi i tipi di token appaiono nell'elenco
- feat: |Amministrazioni| Passare tra creazione singola e batch, creare lotti fino a 100 caselle di posta casuali, ed esportare i loro link di auto-login come foglio di calcolo sicuro o senza perdita CSV
- feat: |Statistiche di Admin| Aggiungi una dashboard con mail, mailbox, user and send mail totals, 7- e 30-day mailbox e attività utente, e le tendenze in tutto il sito per data
- feat: |Inoltro di posta| Regole di inoltro del percorso internamente da dominio configurato con l'elaborazione, l'estrazione e le notifiche di ricezione indipendenti, nessun secondo inoltro e solo un auto-rippo; facoltativamente eliminare l'originale alla fine e mantenere l'inoltro globale solo con il suo comportamento esistente
- feat: |Sistema utente| Aggiungi `DISABLE_USER_SYSTEM` per bloccare le API degli utenti, disabilitare i token dell'amministratore utente e nascondere le interfacce utente
- feat: |Sessioni Mailbox| Emissione di 30 giorni JWTs al login password quando la modalità di sola password è efficace, convalidare l'accesso della casella di posta e rinnovare attraverso le impostazioni di seguito 7 giorni
- feat: |Login Mailbox| Aggiungi un interruttore di pagina di login che richiede password di casella di posta; preservare le credenziali esistenti, link di login, accesso API, e le vite JWT legacy
- feat: |Mailbox Credenziali| Mostra un codice QR del link di auto-login nella finestra di dialogo delle credenziali per l'apertura della casella di posta sul cellulare, con un promemoria che chiunque con il codice QR può accedere alla casella di posta (problema #1189)

### Correzioni di bug

- fix: |CI| Aumentare il timeout di lavoro di prova unità da 5 a 15 minuti per consentire il tempo di installazione di dipendenza
- fix: |Autenticazione del sito| Fail chiuso per le configurazioni di `PASSWORDS` malformate o non-string-array, preservando il comportamento di configurazione valido e vuoto
- fix: |CI| Attendere le risposte di salvataggio e di prova nei test UI Webhook per evitare le asserzioni sfacciate contro le richieste mancanti o stanti
- fix: |Aggiornamento automatico| Supporto di un `UPSTREAM_SYNC_TOKEN` opzionale per sincronizzare le modifiche del flusso di lavoro, mantenere il token predefinito quando non viene impostato e dichiarare il permesso di scrittura dei contenuti richiesto per la sincronizzazione
- fix: |Posta in arrivo| Mantenere il messaggio corrente e ripristinare la dimensione della pagina e della pagina quando l'impaginazione non riesce
- fix: |Posta in arrivo| Mostra il successo di aggiornamento semplice inbox solo dopo un fetch di successo
- fix: |Lettore di posta| Sanitize Shadow DOM anteprima e-mail quando le immagini remote sono permesse
- fix: |Controllo della salute| Ritornare `OK` da `/health_check` quando Worker ha un legame `ASSETS` invece della pagina frontend, quindi i monitor uptime possono usarlo
- fix: |Crea indirizzo| I nomi generati minuscoli prima di filtrare i caratteri, quindi la regola predefinita `[^a-z0-9]` non scende più la prima lettera di ogni parte del nome e lascia i nomi strangolati o troppo brevi
- fix: |Lettore di posta| Sandbox anteprime iframe regolari e a schermo intero per bloccare gli script nei corpi e-mail
- fix: |Pulizia programmata| Cattura errori per ogni attività di pulizia SQL integrata e personalizzata, guasti di registro e continuare con le attività successive
- fix: |Intestazione| Aggiungi spaziatura orizzontale all'intestazione del telefono
- fix: |Posta in arrivo| Mantenere le selezioni batch-delete fallito e mostrare il successo solo quando il lotto completa
- fix: |Elaborazione di posta| Utilizzare l'ID di riga appena memorizzato per gli aggiornamenti dei metadati e i link Telegram, evitando aggiornamenti o collegamenti di file non corretti quando Message-ID viene ripetuto o mancante
- fix: |Lettore di posta| Reimpostare i default delle applicazioni ereditate nella posta dell'Ombra e utilizzare i colori del sistema di default del browser per un documento normale, preservando i colori del mittente
- fix: |Telegram| Pulire il legame del destinatario di spinta corrente e la mappatura di spinta prima della cancellazione della casella di posta di amministrazione, liberare una slot e prevenire spinte stanti sulla ricreazione; KV fallimenti di pulizia preservare la casella di posta per la riprovazione, mentre i guasti di cancellazione del database possono lasciarlo incompleto
- fix: |CI| Fix WASM npm percorsi di pubblicazione in modo che le polpette locali non siano interpretate come repository GitHub
- fix: |CI| Utilizzare gli strumenti incorporati dell'immagine E2E per sonde di servizio in modo che la sua costruzione non abbia bisogno di specchi del pacchetto Ubuntu
- fix: |CI| Prevenire guasti intermittenti nel test di pulizia di recente-mail quando attraversa un secondo limite
- fix: |CI| Attendere che le impostazioni di inoltro rinfrescano dopo il salvataggio in modo che i test del browser non presentino intermittently le impostazioni stanti
- fix: |Mail Parser| Aggiornare le dipendenze del parser WASM e utilizzare i valori grezzi solo per le intestazioni strutturate, mantenendo le intestazioni di testo decodificate durante il fissaggio di filtri webhook `header.From` e la perdita del mittente dopo la rimozione dell'allegato
- fix: |Mail Parser| Supporto postal-mime v4 semantica di prima testa: maneggiare vuoto/missivo Da in fallback parsing e rigenerare MIME tipo/incodifica intestazioni quando si rimuove gli allegati per preservare i corpi di messaggio memorizzati
- fix: |Telegram| Conservare i token di binding interni permanenti separati, conservare i binding scaduti storici e rilasciare le credenziali della casella di posta sull'accesso, rifiutando i token interni alle API della casella di posta
- fix: |Worker| Elaborare la pulizia di indirizzi ignoti, senza limiti e con indirizzi vuoti in lotti rilegati per evitare timeout D1 su grandi backlog
- fix: |Utente| Collegare il pulsante di conferma del trasferimento della casella di posta allo stato di caricamento della richiesta esistente, fissando la variabile di carico non definita

### Miglioramenti

- perf: |CI| Riutilizzare le immagini E2E, programmare i test del browser in parallelo, ridurre i reload della pagina, le attese fisse e le azioni ripetute del browser, e velocizzare l'installazione dello strumento WASM
- docs: |Documentazione| Aggiungi una guida per i punti di accesso alla casella di posta, Centro utenti e Admin Console; elenca i parametri di stato e di comportamento predefiniti della variabile Worker; spiega i ruoli personalizzati; confronta i canali di invio e aggiorna i passaggi di compatibilità Node.js per data di compatibilità
- perf: |Database| Aggiornare lo schema a `v0.0.10` con un indice di copertura per la pulizia di posta sconosciuta e un indice composito basato sull'espressione per la pulizia di dominio; confrontare le versioni principali, minori e patch numericamente per evitare errori di versione a due cifre e downgrade di marcatore di versione
- docs: |Utente| Documento mailbox binding, ricupero delle credenziali di casella di posta, e API unbinding con requisiti di autenticazione dual e esempi di richiesta

- perf: |CI| Organizzare suite di test e eseguire un dedicato Webhook Gruppo UI insieme API, altri test del browser e SMTP/IMAP, con solo i servizi richiesti di ogni gruppo, unità separata/WASM test e un controllo aggregato

## v1.13.0

### Caratteristiche

- feat: |Webhook| Aggiungi filtri e-mail con nodi di stato/AND/OR/NOT, nidificazione, stringa e regex nativo, editing e controllo delle regole visivi/JSON; conserva tutti gli originali Dalle intestazioni mentre rimuove gli allegati quando From manca o non è valido (problema #1155 )
- feat: |Utente| Cerca caselle di posta rilegate per indirizzo email nella gestione degli indirizzi con la paginazione accurata (problema #1156 )
- feat: |Estratto di AI| Aggiungi `AI_EXTRACT_MODE` scegliere esplicitamente solo regole locali (`local`) o preferibilmente Workers AI (`ai`); i default alle regole locali quando non vengono impostati in modo che il contenuto della posta non venga mai inviato all'IA. **Aggiornare la nota**: distribuzioni che si basano su Workers AI legare per abilitare l'estrazione dell'IA automaticamente deve impostare `AI_EXTRACT_MODE = "ai"`

### Correzioni di bug

- fix: |Mail| Controllare il mittente di busta SMTP e ogni Dall'indirizzo e-mail contro le liste nere del mittente; la parsa si rivolge in modo indipendente in modo da guasti di parsing del corpo o multipli Da indirizzi non possono saltare in corrispondenza; preservare i controlli di busta sugli errori di parsing dell'indirizzo
- fix: |Estratto di AI| In modalità `ai`, una lista di indirizzi manca ora salta solo la chiamata Workers AI e torna all'estrazione del codice di verifica locale
- fix: |Telegram| Ritorna alla conversione HTML -to-text quando il corpo di testo normale è vuoto, impedendo i messaggi "parse fail" nelle notifiche Telegram

### Miglioramenti

- feat: |Estratto di AI| Migliorare le regole di codice di verifica locale: leggere anche l'oggetto della posta; codici di supporto prima delle parole chiave (ad esempio `116352（动态验证码）`, `ABC123 is your code` ), prefissi `G-123456`, raggruppati / distanziati / zero-width-split / full-width codici, e russo, spagnolo, portoghese, francese, tedesco, URL italiano, turco ed ebraico solo cifre
- feat: |Fronte| Unificare i riassunti di posta elettronica desktop e mobile con soggetti prominenti, identità di mittente complete e anteprime del corpo; utilizzare pulsanti di lettura di tema-conto e badge di allegato, aggiungere le azioni di tastiera-accessibile e una finestra di dialogo di coda di posta

## v1.12.0

### Caratteristiche

- feat: |Webhook| Supporto casuale o specificato ID e-mail nella finestra di dialogo di prova, con validazione del corpo della richiesta, controlli di proprietà della casella di posta, lingue UI esistenti e errori cinesi/inglese
- feat: |Webhook| Supporta URL di allegati firmati senza S3, URL semplice e liste di link Markdown, con firme caso-insensibili legate all'e-mail inserita e nomi di file di download originali; nega download di allegati quando Webhook è disabilitato (problema #1142 )
- feat: |Worker| Aggiungi `DISABLE_ADDRESS_UPDATED_AT` per disabilitare gli aggiornamenti di mantenimento dell'attività dell'indirizzo individuale e dell'utente e la pulizia manuale/scheduled inactive-address, riducendo D1 scrive
- feat: |Fronte| Aggiungi la variabile di configurazione `VITE_DEFAULT_LANG` e supporta le impostazioni di frontend sovrascriventi tramite la configurazione runtime in `index.html`
- feat: |Codici di redenzione| Aggiungi ruolo, invio-credito e redenzione di casella di posta personalizzata con gestione di Admin, protezione di concurrency e validazione della forma
- feat: |Mail| Aggiungi lo stato di lettura/di lettura facoltativo con il pulsante di lettura e lo stato di commutazione manuale
- feat: |Amministrazioni| Aggiungi i dettagli della capacità di archiviazione D1 alla pagina del database, con la selezione di piani Free and Workers Paid persistente e un confronto tra le dimensioni del database e il limite di capacità attuali
- feat: |Amministrazioni| Aggiungi una generazione casuale di email-name alla pagina di creazione dell'indirizzo (problema #1126 )
- feat: |Admin API| Aggiungi `ADMIN_API_IP_WHITELIST` per limitare tutti gli endpoint di amministratore tramite IP sorgente
- feat: |Utente| Aggiungere la composizione della posta, il filtraggio delle lettere in stile inbox tramite l'indirizzo ristretto e la finestra di dialogo dei destinatari dell'indirizzo condiviso al centro dell'utente, supportato dalle API JWT dell'utente per le impostazioni dell'indirizzo, le richieste di accesso, l'invio e la gestione delle chiamate inviate

### Correzioni di bug

- fix: |Posta di posta Auth| Fissare le credenziali della casella di posta stante mantenendo l'accesso API, non autorizzato Telegram unbinding, inefficace rilegatura e archiviazione delle credenziali in posta inviata esterna; distinguere gli errori di autenticazione per richiedere il login del sito e Admin correttamente; spostare gli endpoint del test E2E dal codice di produzione
- fix: |Fronte| Rimuovere gli attributi `data-onload` e `data-onerror` non supportati dallo script AdSense
- fix: |Amministrazioni| Evita di mostrare brevemente la finestra di dialogo della password di amministrazione prima di terminare le impostazioni di accesso
- fix: |Amministrazioni| Fissare le schede secondarie di tanto in tanto perdere il loro prodotto attivo, nascondere il contenuto, e lasciare l'indicatore offset dopo aver commutato le schede primarie
- fix: |Invia la mail| Utilizzare un indirizzo / nome coerente ordine del campo e allineare il contenuto vuoto curato dall'editor con il suo segnaposto
- fix: |Invia posta utente| Applicare l'invio illimitato basato sul ruolo alle API di indirizzi utente

### Miglioramenti

- fix: |Fronte| Unificare core mailbox, indirizzo e-mail, account utente e terminologia di Admin Console, e riempire le stringhe aggiuntive-locale mancanti per lo stato della posta e le immagini remote (problema #1129)
- feat: |Invia la mail| Migliorare la gerarchia delle informazioni e il layout reattivo dei compositori utente e amministratore, con una barra degli strumenti di forma dei contenuti, uno stato di bozza, area di azione di invio inferiore e un'anteprima isolata HTML

### Testing

- test: |E2E| Coprire la risposta a dimensione del database D1, l'isolamento config-key e la persistenza della selezione del piano di database attraverso i reload
- fix: |E2E| Copertina di redazione, commutazione di contenuti e anteprima HTML nel compositore di posta elettronica
- fix: |E2E| Copertina la proprietà dell'indirizzo, il decremento dell'equilibrio, la consegna, e le operazioni di chiamata dell'utente tramite l'utente JWT API , più l'esposizione delle credenziali del centro dell'utente, l'interruttore del mittente e il filtro dell'istantaneo tramite indirizzo

## v1.11.0

### Caratteristiche

- feat: |Fronte| Aggiungere la selezione della modalità normale, casuale e personalizzata sottodominio all'interno del campo casuale-subdominio (problema #1108)

### Correzioni di bug

- fix: |Fronte| Relabel impostazioni della casella di posta e azioni di cancellazione come operazioni di indirizzo e-mail, e chiarire che inviare il permesso e l'equilibrio sono gestiti in modo indipendente per l'indirizzo email corrente

### Miglioramenti

- docs: |Invia la mail| Documentare le differenze tra account utente, indirizzi e-mail e inviare il permesso, incluso come richiedere il permesso per l'indirizzo attualmente selezionato

- fix: |Worker| Le impostazioni dell'utente e l'accesso alla casella di posta non aggiornano più volte gli indirizzi attivi di recente, riducendo gli scritti di D1 (problema #1103 )

- feat: |Utente| Aggiungi paginazione lato server per gli indirizzi rilegati, con i totali queried solo sulla prima pagina; convalidare la proprietà dell'elenco di posta utente con un JOIN e eliminare la proprietà con `EXISTS` invece di caricare ogni indirizzo rilegato per i grandi utenti (problema #1103)

- feat: |Worker| E-mail di processo, posta invio e pulizia degli indirizzi basati sulla creazione/attività in lotti di 3000 per impostazione predefinita, configurabile tramite `CLEANUP_BATCH_SIZE` fino a 5000, riducendo le scansioni e le cancellazioni per run (problema #1103 )

### Testing

- fix: |E2E| Aggiungere la copertura di regressione assicurando che le impostazioni dell'utente non riscrivano i timestamp di attività dell'indirizzo recenti
- fix: |E2E| Coprire i limiti del lotto di pulizia, la continuazione delle operazioni successive, la conservazione dei dati recenti e la pulizia dei dati relativi agli indirizzi

## v1.10.0

### Caratteristiche

- feat: |Amministrazioni| Aggiungi `GET /admin/mails/:id` per gli amministratori per recuperare una singola mail tramite ID attraverso le caselle di posta, incluso il supporto di archiviazione gzip-compressed (problema #1096 )
- feat: |Frontend| Aggiunge l’opzione «Vista elenco a larghezza intera» nelle impostazioni di aspetto, disattivata per impostazione predefinita. Se attiva, mostra oggetto e anteprima del testo in un elenco a larghezza intera. Selezionando un messaggio si apre la vista a due colonne; selezionandolo di nuovo si torna all’elenco. Nella selezione multipla, il clic aggiorna lo stato di selezione e l’anteprima senza richiuderla. La larghezza del pannello sinistro segue l’impostazione della vista a due colonne.
- feat: |Frontend| Nelle impostazioni di aspetto puoi scegliere quante righe del corpo mostrare nell’anteprima dell’elenco a larghezza intera. Il valore predefinito è 2; imposta 0 per disattivarla.
- feat: |Fronte| Aggiungi una "Carica automaticamente immagini esterne nel corpo della posta" per attivare le impostazioni dell'apparizione. Quando disabilitato, il corpo della posta (inclusa la visualizzazione a schermo intero) viene eseguito attraverso DOMPurify e una politica di lista di autorizzazione: solo riferimenti che possono essere *comprovata* locale sono tenuti (`cid:`, `data:image/`, `blob:` e percorsi relativi allo stesso indirizzo), tutto il resto è bloccato. Elementi che si agganciano da soli o cambiano come gli URL relativi si risolvono — `base`, `meta`, `script`, `link`, `iframe`, `object`, `embed`, `noscript` — vengono rimossi in questa modalità, mentre `<style>` è tenuto con telecomando `url()`, `image-set()` e `@import` un banner sopra il corpo riporta quante risorse sono state bloccate e le carica per quella posta su richiesta; i default a su, preservando il comportamento precedente (problema #1073)

### Correzioni di bug

- fix: |Frontend| Preserve external navigation links on `<a>` and `<area>` elements when automatic remote-image loading is disabled, and block remote CSS resources hidden behind escaped function or at-rule names
- fix: |Fronte| Sanitize annunci HTML sia nella pagina About che nella notifica di avvio tramite un helper DOMPurify condiviso, impedendo tag eseguibili o attributi evento in `ANNOUNCEMENT` di causare XSS
- fix: |Worker| Allineare il controllo della posta indesiderata con gli standard di autenticazione: trattare SPF, DKIMe DMARC `none` più SPF/DKIM `neutral` come assente, e ignorare i risultati non registrati e le versioni di metodo non supportate; `JUNK_MAIL_FORCE_PASS_LIST` richiede ancora un supporto esplicito `pass`
- fix: |Amministrazioni| Quando si elimina un indirizzo dal pannello di amministrazione, cancella le sue mail, i registri del mittente, la casella di posta elettronica e le voci di risposta automatica prima di rimuovere la riga dell'indirizzo stesso; in precedenza la riga dell'indirizzo è stata cancellata prima, quindi le sottocasse basate sul nome non corrispondono a nulla e le mail sono state lasciate orfane nel database
- fix: |Estratto di AI| Rafforzare il prompt per mantenere i domini di collegamento originali dall'email, impedendo ai piccoli modelli di riscrivere i domini di verifica-link (problema #1072 )
- fix: |Estratto di AI| Convertire HTML -solo corpi di posta in testo leggibile compatto prima di inviarli a Workers AI , impedendo a modelli lunghi di spingere i codici di verifica oltre la finestra di tronca 4000 caratteri
- fix: |Fronte| Aggiungere l'imbottitura della pagina dell'intestazione mobile in modo che il pulsante del titolo e del menu non si sieda più troppo vicino al bordo dello schermo
- fix: |IMAP Proxy| Fisso IMAP `STORE` non marcare effettivamente la posta come letto: i messaggi non sono più hardcoded a `\Seen`e `SimpleMailbox` i cambiamenti di bandiera sono ora perseguiti a un file SQLite locale (nuovi `imap_flag_db_path` impostazione) quindi lo stato letto/non letto sopravvive ad un client disconnesso e ricollegamento (ad es. Thunderbird polling) invece di resettare su ogni nuova connessione (problema #1074)
- fix: |IMAP Proxy| Fisso `SEARCH UNSEEN` ritornando ogni messaggio: `SimpleMailbox.search()` ora valuta `SEEN`/`UNSEEN`/`FLAGGED`/`DELETED`/`ANSWERED`/`DRAFT` e le loro negazioni contro le bandiere perseverate, combinando più chiavi con AND; chiavi di ricerca non può valutare mantenere il comportamento precedente di abbinare tutto
- fix: |IMAP Proxy| Fissare le fetches mai marcando la posta come letto: `BODY[...]`, `RFC822` e `RFC822.TEXT` fetches ora set `\Seen` per RFC 3501, mentre `BODY.PEEK[...]`, `RFC822.HEADER` e metadati solo fetches (es. `FLAGS`) non

### Testing

- test: |Worker| Aggiungi test di regressione di junk_mail_policy (problema #1084): `none`/`neutral` risultati per SPF/DKIM/DMARC sono trattati come il metodo è assente, esplicito `fail` i risultati sono ancora respinti, e `JUNK_MAIL_FORCE_PASS_LIST` accetta solo un esplicito `pass`

### Miglioramenti

- docs: |READEM| Aggiungi un README Giapponese completo e collegamenti di navigazione giapponesi ai README cinesi e inglesi
- feat: |Fronte| Abbassare la larghezza dell'elenco di sinistra in due colonne vista casella di posta" minimo da 0.25 a 0 così il riquadro di lista di sinistra può completamente crollare per una vista di contenuto quasi-fullscreen, con un segno 0 aggiunto; si applica sia alla casella di posta in arrivo e casella di posta due-pane diviso, e chiarisce l'etichetta di impostazione Appearance così è chiaro il valore controlla la larghezza di lista di posta sinistra

## v1.9.0

### Caratteristiche

- feat: |Estratto di AI| Ripiegare su un estrattore di codice di verifica regex incorporato (inglese / cinese / giapponese / coreano, con rifiuto di data di anno e `YYYYMMDD`) quando non è configurato alcun legame Workers AI, così distribuzioni self-hosted senza codici di superficie Workers AI ancora in spinte Telegram e webhooks
- feat: |Telegram| Mostra i risultati dell'estrazione dell'IA nelle notifiche di nuova emissione Telegram e nelle viste di storia di `/mails`, inclusi i codici di verifica, i link di autenticazione, i link di servizio e i link di abbonamento
- feat: |Webhook| Supporta i segnaposto di estrazione dell'IA nei modelli webhook della posta, tra cui `aiExtractType`, `aiExtractResult` e `aiExtractResultText`
- feat: |Fronte| Aggiungi `DISABLE_SHOW_GITHUB_FOR_USER` per nascondere l'ingresso Header GitHub /versione da utenti normali mantenendolo visibile agli utenti di amministrazione (problema #1041)
- feat: |Fronte| Aggiornare la finestra di dialogo delle credenziali dell'indirizzo a "Address Credentials & Connection Methods" e riutilizzarlo per utenti normali e indirizzi creati da admin; supporto che mostra l'accesso dell'agente AI tramite `ENABLE_AGENT_EMAIL_INFO` e SMTP / IMAP impostazioni client tramite `SMTP_IMAP_PROXY_CONFIG`
- docs: |Sottodominio casuale| Clarify nel frontend "Use Random Subdomain" e il `subdomain` / `worker-vars` docs (zh & en) che ricevendo la posta su `name@<random>.abc.com` richiede una wildcard `*` MX record sotto il dominio base in DNSPerché? Cloudflare Email Routing non eredita la configurazione dell'apice sui sottodomini (problemi #1035)

### Correzioni di bug

- fix: |Amministrazioni| password di indirizzo Hash nel frontend prima di reimpostare le richieste di amministratore, e fare il backend accettare e memorizzare solo l'hash invece di testo normale
- fix: |Indirizzo| Smettere di restituire le password dell'indirizzo memorizzato cela dall'elenco degli indirizzi di amministratore e dall'elenco degli indirizzi degli utenti API per evitare di esporre i campi sensibili
- fix: |Indirizzo| Normalizzare lo spazio bianco e l'involucro per domini configurati, domini destinatari in entrata e prefissi attraverso `DOMAINS`, `DEFAULT_DOMAINS`, `USER_ROLES.domains`, sottodomini casuali, regole di inoltro, SMTPe `SEND_MAIL` dominio corrispondente, conservare vuoto-dominio catch-all regole di inoltro, e chiarire che vuoto `DEFAULT_DOMAINS` / domini di ruolo ricadono a `DOMAINS`, per evitare di creare, ricevere, inoltrare o inviare guasti causati da configurazioni miste o domini destinatari in entrata (problemi #926)
- fix: |Estratto di AI| Interruttore di default Workers AI modello per il riconoscimento e-mail AI al JSON Mode-compatibile, non deprecato `@cf/meta/llama-3.1-8b-instruct-fast`, e documento strutturato-output di guida di compatibilità per `@cf/zai-org/glm-4.7-flash` (numero) #1029)
- fix: |CI| Aggiornare le immagini GitHub Actions e e2e Docker a Node.js 24 per soddisfare i requisiti di runtime Wrangler 4.90.0
- fix: |Fronte| Evitare iOS Safari da auto-zooming della pagina quando si concentrano i controlli della forma mobile con piccole dimensioni del carattere

### Miglioramenti

## v1.8.0

### Caratteristiche

- feat: |Fronte| Aggiungi supporto frontend in sei lingue (`zh` / `en` / `es` / `pt-BR` / `ja` / `de`), mantenere `zh` come locale predefinito; percorsi locali-non prefissati (ad esempio `/` e `/user`) rendering in cinese per impostazione predefinita, mentre ancora la registrazione del linguaggio del browser come la preferenza memorizzata. Gli switch locali espliciti sono perseverati, e il percorso corrente, la stringa di query e l'URL locale canonico rimangono in sincronia durante il passaggio
- feat: |API| Aggiungi endpoint parsed-mail lato server `/api/parsed_mails` e `/api/parsed_mail/:id` quel ritorno `sender` / `subject` / `text` / `html` / `attachments` metadati direttamente (riutilizza `commonParseMail`), quindi gli agenti dell'AI non hanno più bisogno di un lato cliente MIME Parser
- feat: |Skill| Bundle un'abilità di sola lettura `cf-temp-mail-agent-mail` (`skills/cf-temp-mail-agent-mail/`) così agenti AI come OpenClaw / Codex / Cursor possono consumare una casella di posta con un indirizzo fornito dall'utente JWT + API URL di base — mail di elenco, codici di verifica del sondaggio, ecc. — la visualizzazione dei lati Turnstile sfida necessaria per creare una casella di posta. Installa via `npx degit dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail`
- docs: |Docs| Aggiungi "AI Agent Mailbox Use" doc (`guide/feature/agent-email`) che coprono `parsed_mail` API e un fallback locale-parse utilizzando `mail-parser-wasm` + `postal-mime` (mirrors the frontend) quando i endpoint parsed non sono disponibili
- docs: |Docs| Fare "un dominio è un prerequisito difficile" esplicito nella parte superiore di `quick-start`, `worker-vars`e `email-routing` (zh + en), scrivendo che Cloudflare Email Routing deve essere abilitato con email DNS record previsti prima dell'implementazione, la regola Catch-all deve essere vincolata dopo il Worker viene distribuito e i sottodomini non ereditano il Routing Email del dominio dei genitori, quindi gli utenti non iniziano più a distribuire senza un dominio utilizzabile e non riescono a ricevere la posta (problema #1004)
- docs: |Risoluzione dei problemi di distribuzione| Migliorare i documenti per i recenti UI-deployment e problemi di aggiornamento: documento `nodejs_compat`, la valigetta richiesta `DB` D1 legante, `/open_api/settings` verifica, backend API voce URL, Cloudflare sfide di sicurezza `Network Error`, D1 limiti di dimensione e pulizia Cron Trigger, GitHub Requisiti di posta elettronica pubblica di OAuth, la differenza tra password di amministratore e account utente, e la `enableRandomSubdomain` API flag; spostare il menu Aiuto/FAQ direttamente dopo Configurazione del core in modo da è più facile trovare
- docs: |Docs| Documento come gestire il caso "indirizzo già esistente" quando si ricrea una vecchia casella di posta, e chiarire il flusso di lavoro GitHub Actions per gli aggiornamenti automatici con le funzioni di pagina che inoltrano richieste di backend (problemi #947 #654 )
- docs: |OAuth2| Documento GitHub configurazione di login posta elettronica privata utilizzando `https://api.github.com/user/emails`, un campo e-mail JSONPath e l'ambito `user:email` per leggere l'email primaria (problema #655 )

### Correzioni di bug

- fix: |Fronte| Le larghezze modali di gestione dell'indirizzo e mantenere le tabelle degli indirizzi scorrevoli orizzontalmente all'interno del modale per evitare che le liste multi-indirizzo si allungano la finestra di dialogo
- fix: |Fronte| Fissare le impostazioni di frontend bootstrap lanciando un errore `undefined` quando `/open_api/settings` non restituisce un array `domains` normalizzando il campo a un array vuoto prima di mapparlo
- fix: |Fronte| Fissare ogni API chiamata crash client-side con `Invalid character in header content ["Authorization"]` quando le credenziali locali di gestione stanti (`jwt` / `auth` / `adminAuth` / `userJwt` / `access_token`) sono vuote, la stringa letterale `"undefined"`, o contenere una stray newline o altro carattere di controllo (problema #1000). Aggiunti `safeHeaderValue` / `safeBearerHeader` helper che convalidano ogni auth header contro RFC 7230 e omettono l'intestazione completamente quando non sicuro, in modo che il lavoratore restituisce un pulito 401 invece della richiesta di essere respinta da assio/undici
- fix: |Fronte| Fissare l'intestazione multilingue sul cellulare mantenendo solo il pulsante del menu nella barra superiore e muovendo le azioni di lingua/versione nel cassetto per evitare affollamento orizzontale o overflow

### Miglioramenti

- refactor: |Worker| Spalato `mails_api/index.ts` e `admin_api/index.ts` in modo che i file indice solo fili percorsi. `*_api.ts` file (`mails_crud.ts` / `new_address.ts` / `parsed_mail_api.ts` / `address_api.ts` / `address_sender_api.ts` / `sendbox_api.ts` / `statistics_api.ts` / `account_settings_api.ts`). Percorsi e comportamenti invariati

## v1.7.0

### Cambiamenti di rottura

- breaking: |Invia mail| `SEND_MAIL` semantics cambiato da un percorso di compatibilità verificata-indirizza ad un normale canale di invio di fallback. `SEND_MAIL` e non configura Resend/SMTP, destinatari al di fuori `verifiedAddressList` sarà ora anche inviato attraverso Cloudflare vincolante dopo l'aggiornamento, cambiando il comportamento di runtime e il routing dei costi

### Caratteristiche

- feat: |Invia mail| Raccomandazioni Cloudflare `send_email` binding come il canale di invio predefinito. Domini a bordo di Email Routing senza Resend/SMTP ora utilizzare automaticamente il binding per inviare ad indirizzi arbitrari (Workers Paid include 3.000 msgs/mese, $0.35/1000 oltre); esistente `verifiedAddressList` / Resend / SMTP le configurazioni rimangono completamente compatibili (#964)

### Correzioni di bug

- fix: |Invia la mail| Auto-initializzare il saldo di invio predefinito per gli indirizzi che non hanno `address_sender` filare ancora quando `DEFAULT_SEND_BALANCE > 0`, sulle prime impostazioni di invio leggere o inviare API call (in inglese)`ON CONFLICT DO NOTHING`). Le righe esistenti — tra cui quelle disabilitate da admin o inviate da admin — non sono mai sovrascritte dal percorso di runtime, quindi gli utenti non hanno più bisogno di chiedere prima di inviare il permesso (#925 #985)
- fix: |Mailbox utente| Risolvere un problema in cui il centro dell'utente ha ancora mostrato le azioni di cancellazione e potrebbe ancora eliminare la posta tramite `/user_api/mails/:id` quando `ENABLE_USER_DELETE_EMAIL` è stato disabilitato ( #978)
- fix: |Indirizzo| Prefissi configurati in minuscolo quando si creano indirizzi per evitare di generare nomi di casella di posta mista; i dati esistenti devono essere migrati manualmente dall'utente ( #930)

### Miglioramenti

## v1.6.0

### Caratteristiche

- feat: |Amministrazioni| Aggiungi **Whitelist IP (modalità limitata)** alle impostazioni della lista nera IP: quando abilitata, gli IP SOLO whitelist possono accedere alle API limitate alla velocità (indirizzo creato, inviare la posta, inviare la posta esterna, registrare l'utente, verificare il codice); tutti gli altri IP sono negati (#920)
- feat: |Indirizzo| Impostazione del supporto numero di indirizzi max a `0` per illimitato ( #968 )

### Correzioni di bug

- fix: |Amministrazioni| Fisso `D1_ERROR: LIKE or GLOB pattern too complex` su `/admin/address` e `/admin/users` quando si cerca per indirizzo e-mail completo (la lunghezza di richiesta spinge il modello LIKE oltre D1's limite di 50 byte). `instr()` per bypassare il cappuccio di lunghezza del modello LIKE (#956)

### Miglioramenti

- docs: |Inviare Mail API| Verificare le differenze di autenticazione tra `/api/send_mail` e `/external/api/send_mail` , aggiungere "Address JWT " spiegazione del concetto ( #922)
- docs: |Variabili Worker| Aggiungi istruzioni di generazione per `JWT_SECRET` ( `openssl rand -hex 32` ) ( #932 )
- docs: |CLI Deployment| Aggiungi spiegazione di utilizzo per la configurazione di dominio personalizzato `routes` ( #932)
- docs: |Admin API| Aggiungi campo `address_id` alla documentazione di risposta `/admin/new_address` ( #912)
- docs: |Amministrazioni| Aggiungi documentazione della funzione di selezione dell'elenco degli account ( #918)
- docs: |Pagine di distribuzione| Aggiungi le istruzioni della modalità SPA per evitare 404 quando si aggiorna o si accede direttamente ai sub-paths ( #813)
- docs: |Barra laterale| Ristrutturare la documentazione sidebar in "Core Configuration", "Notifications & Integrations", "Advanced Features", "Admin Console" gruppi
- docs: |FAQ| Espandi significativamente le FAQ con SPA 404, invia il saldo, SMTP_CONFIG, mail client login e altro ancora (#919, #925, #839, #715, #921, #609)
- docs: |Inviare email| Migliorare il riferimento del campo SMTP_CONFIG e gli esempi multi-dominio, aggiungere la documentazione del meccanismo di avanzamento
- docs: |Email Routing| Si noti che i sottodomini richiedono che l'Email Routing sia abilitata separatamente; che l'abilitazione solo sul dominio apex non copre i sottodomini ( #969)

## v1.5.0

### Caratteristiche

- feat: |Amministrazioni| L'elenco degli account di amministrazione ora supporta la selezione delle colonne (ID, nome, creato, aggiornato, numero di posta, numero di invio), la ricerca ripristina automaticamente l'impaginazione a pagina 1 ( #918)
- feat: |Admin API| L'endpoint `/admin/new_address` ora restituisce il campo `address_id`, evitando ulteriori query dopo la creazione dell'indirizzo ( #912)
- feat: |Crea indirizzo| Aggiungere l'interruttore `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` e un'opzione di accesso per il subdominio basato suffisso in API di create-address; quando abilitato, `foo.example.com` può corrispondere al dominio base `example.com`
- feat: |Autorizzante| Aggiungi supporto di corrispondenza regex per il filtro del mittente utilizzando la sintassi `/pattern/` (ad esempio `/@example\.com$/` ), compatibile all'indietro con l'abbinamento prefisso
- feat: |Turnstile| Aggiungi Turnstile CAPTCHA globale per tutti i moduli di login tramite `ENABLE_GLOBAL_TURNSTILE_CHECK` env var ( #767 )
- feat: |Telegram| Supporto per l'invio di allegati e-mail in Telegram push (50MB per limite di file), allegati multipli inviati tramite `sendMediaGroup` , controllati da `ENABLE_TG_PUSH_ATTACHMENT` env var ( #894 )
- feat: |Deposito di posta| Supporto per l'archiviazione e-mail compressa gzip tramite la variabile `ENABLE_MAIL_GZIP` ( #823)
  - Eseguire la migrazione del database prima di abilitarlo: `Admin -> Quick Setup -> Database -> Migrate Database` , o chiamare `POST /admin/db_migration`
  - Le nuove e-mail vengono memorizzate in `raw_blob` e le letture rimangono compatibili con `raw` / `raw_blob`; la compressione e la decompressione aggiungono overhead della CPU, quindi si raccomanda un piano Worker a pagamento

### Correzioni di bug

- fix: |Autorizzante| Risolvere l'auto-riparazione non attiva quando `source_prefix` è una stringa vuota ( #459), il valore vuoto ora corrisponde correttamente a tutti i mittenti
- fix: |OAuth2| Fissare OAuth2 errore di login callback su Android tramite browser e altri browser mobili a causa di sessioneStorage perdita durante il reindirizzamento, aggiungere localStorage fallback ( #900)
- fix: |IMAP| Risolvere il mojibake email di risposta nidificato, Gmail vuoto Content-Type intestazione parasing fallimento, mancante intestazione della data e problemi di formattazione della data locale-dipendente

### Testing

- test: |E2E| Aggiungi i test di corrispondenza del subdominio di creazione-indirizzo che coprono il comportamento esatto-match predefinito, l'accostamento di admin-enabled, e env=false hard-disable precedente
- test: |E2E| Aggiungi test di attivazione automatica E2E che coprono prefisso vuoto, corrispondenza prefisso, corrispondenza regex e stato disabilitato

### Docs

- docs: |Crea indirizzo| Aggiornare crea-address API , variabili di lavoro e docs subdomini per chiarire la differenza tra sottodomini esplicitamente specificati e sottodomini casuali
- docs: |API| Aggiungi chiarificazione tra Indirizzo JWT e utente JWT per evitare confusione; riorganizzare la struttura del menu di documentazione con la sezione dedicata API Endpoints ( #910)
- docs: |Telegram| Aggiungere la spinta per l'utente e la documentazione di spinta globale ( #769)
- docs: |Webhook| Aggiungi esempi di modelli webhook per Telegram Bot, WeChat Work, Discord e altre piattaforme di spinta comuni
- feat: |Webhook| Aggiungi Telegram Bot , WeChat Work, Modelli preimpostati Discord per affrontare le impostazioni webhook

### Miglioramenti

## v1.4.0

### Caratteristiche

- feat: |Registrazione utente| Aggiungere la validazione di e-mail regex per la registrazione dell'utente, gli amministratori possono configurare le regole di convalida del formato e-mail
- feat: |Fronte| Aggiungi il pulsante del menu Status configurabile tramite la variabile ambiente `STATUS_URL` per il collegamento della pagina di monitoraggio dello stato
- feat: |SMTP| Aggiungere il supporto STARTTLS per il server proxy SMTP tramite variabili di ambiente `smtp_tls_cert` e `smtp_tls_key`
- feat: |Webhook| Aggiungi i modelli preimpostati a discesa alla pagina delle impostazioni Webhook, supportando il riempimento con un clic per il pulsante di messaggio, la barra e ntfy

### Correzioni di bug

- fix: |Telegram| Fissare gli utenti di amministratore in grado di visualizzare le e-mail tramite Telegram MiniApp a causa di errore `Auth date expired`, supporta la password di amministratore auth per la visualizzazione delle e-mail
- fix: |Admin API| Fissare `/admin/account_settings` lanciando `Cannot read properties of undefined (reading 'put')` quando KV non è configurato e `fromBlockList` è vuoto
- fix: |Database| Fissare l'indice `idx_raw_mails_message_id` mancante in `DB_INIT_QUERIES` causando la scansione completa della tabella su `UPDATE raw_mails ... WHERE message_id = ?` , sincronizzare `schema.sql` con il codice init, aggiungere v0.0.6 migrazione
- fix: |Docs| Fissare la documentazione dell'utente API in modo errato utilizzando `x-admin-auth` , modificato per correggere `x-user-token`
- fix: |Fronte| Fissare il testo del contenuto di e-mail essendo illeggibile in tema scuro, migliorare gli stili di modalità scura per la posta di testo normale e il rendering DOM ombra
- docs: |Docs| Aggiungi la documentazione di Admin API per cancellare la posta, eliminare l'indirizzo, la casella di posta chiara e gli elementi inviati chiari
- fix: |Fronte| Risolvere la risposta a HTML e-mail perdendo il contenuto HTML originale, preferiscono il messaggio HTML su testo semplice
- fix: |Sicurezza| Fissare la vulnerabilità XSS in risposta / verso il contenuto di posta, sanitizzare HTML con DOMPurify whitelist e sfuggire al testo normale
- fix: |API| Correggere il typo nel percorso `requset_send_mail_access` API, rinominato `request_send_mail_access`

### Testing

- test: |E2E| Aggiungere l'ambiente di prova Dockerized E2E (Playwright + Mailpit ), eseguire con `cd e2e && npm test`
- test: |E2E| Copertura API controllo sanitario, ciclo di vita dell'indirizzo, SMTP invia, casella di posta UI, HTML risposta & Scarico XSS
- test: |Worker| Aggiungi il punto finale del test `/admin/test/seed_mail`

### Miglioramenti

- style: |Elenco dei messaggi| Migliorare il display a stato vuoto per casella di posta e inviata, mostrare diversi messaggi in base al numero di posta, aggiungere icone semantiche
- feat: |Amministrazioni| Aggiungi link di ricerca ip.im per IP sorgente nell'elenco degli indirizzi, clicca per visualizzare rapidamente le informazioni IP
- docs: |Docs| Risolvere l'errore del percorso di interruttore di lingua VitePress i18n, utilizzare la configurazione locale dual-prefix
- feat: |IMAP Proxy| Reattore IMAP server in moduli separati ( client HTTP, casella postale, messaggio), uso `deferToThread` per asincroni HTTP per evitare il blocco del reattore Twisted, utilizzare backend `id` come UID stabile, aggiungere supporto STARTTLS, cache messaggi LRU, gestione delle bandiere locali di sessione, supporto di comando SEARCH, JWT credenziali e indirizzo+password doppio metodi di login, e suite di test completa
- fix: |IMAP Proxy| Fissare il filtro `getHeaders()` e il crash `store()`
- fix: |Email Parser| Fissare `parse_email.py` utilizzando l'attributo privato `_payload` che causa errori di codifica, utilizzare `get_payload(decode=True)` per una corretta decodifica del corpo e-mail

## v1.3.0

### Caratteristiche

- feat: |OAuth2| Aggiungi il supporto di trasformazione del formato di posta elettronica per OAuth2, permettendo la conversione del formato di posta elettronica basato su regex da fornitori di login di terze parti (ad esempio, trasformare `user@domain` a `user@custom.domain` )
- feat: |OAuth2| Aggiungi supporto icona SVG per i provider OAuth2, gli amministratori possono configurare icone personalizzate per i pulsanti di login, icone preset per GitHub , Linux Do, modelli Authentik
- feat: |Invia la mail| Scheda sendmail automatica, scheda sendbox e pulsante di risposta quando la posta invio non è configurata

### Correzioni di bug

- fix: |Indirizzo utente| Fissare il numero di indirizzi di controllo di guasto quando la creazione anonima è disabilitata per gli utenti registrati, aggiungere la funzione pubblica `isAddressCountLimitReached` per unificare la logica limite di conteggio indirizzi

### Miglioramenti

- refactor: |Codice di rifattore| Estrarre il numero di indirizzi controlla come funzione pubblica per migliorare la riutilizzabilità del codice
- perf: |Prestazioni| Modificare l'aggiornamento dell'attività dell'indirizzo nelle richieste di GET all'esecuzione asincrona utilizzando `waitUntil`, risposta non bloccata

## v1.2.1

### Correzioni di bug

- fix: |Compiti programmati| Risolvere l'errore programmato di pulizia delle attività `e.get is not a function` , utilizzare la catena opzionale per l'accesso sicuro ai metodi di Context

### Miglioramenti

- style: |Estrazione dell'AI| Utilizzare il colore blu più morbido (#A8C7FA) per le informazioni sull'estrazione dell'IA in modalità oscura per ridurre la tensione degli occhi

## v1.2.0

### Cambiamenti di rottura

- |Database| Aggiungi campo `source_meta`, bisogno di eseguire `db/2025-12-27-source-meta.sql` per aggiornare il database o fare clic sul pulsante di aggiornamento del database sulla pagina di manutenzione dell'amministratore

### Caratteristiche

- feat: |Amministrazioni| Aggiungi pagina account admin, visualizza il metodo di login corrente e il supporto logout (solo password login)
- fix: |GitHub Actions| Fissa il nome dell'immagine del contenitore deve essere minuscolo
- feat: |Inoltro e-mail| Aggiungi l'inoltro dell'indirizzo sorgente regex, il filtro dall'indirizzo del mittente, completamente compatibile con il retro
- feat: |Indirizzo Fonte| Aggiungi funzionalità di tracciamento dell'indirizzo, fonte di creazione dell'indirizzo di registrazione (Web records IP, Telegram record ID utente, pannello di amministrazione contrassegnato)
- feat: |Filtro e-mail| Rimuovere il parametro di parola chiave backend, passare al filtraggio di frontend delle e-mail di pagina corrente, ottimizzare le prestazioni di query
- feat: |Fronte| Unificare l'indirizzo di commutazione in un componente a discesa, il supporto di commutazione in modalità semplice, aggiungere l'ingresso di gestione dell'indirizzo sulla homepage
- feat: |Database| Aggiungere l'indice per il campo `message_id` per ottimizzare le operazioni di aggiornamento e-mail, è necessario eseguire `db/2025-12-15-message-id-index.sql` per aggiornare il database
- feat: |Amministrazioni| Aggiungi funzionalità di pulizia SQL personalizzata alla pagina di manutenzione, supporto esecuzione programmata delle attività di dichiarazioni di pulizia personalizzate
- feat: |i18n| I messaggi di errore Backend API ora supportano pienamente l'internazionalizzazione cinese e inglese
- feat: |Telegram| Bot supporta il passaggio cinese/inglese, aggiungere il comando `/lang` per impostare la preferenza della lingua

## v1.1.0

- feat: |Estrazione dell'AI| Aggiungi funzione di riconoscimento e-mail AI, utilizzare Cloudflare Workers AI per estrarre automaticamente i codici di verifica, i link di autenticazione, i link di servizio e altre informazioni importanti dalle e-mail
  - Estrazione prioritaria di sostegno: codici di verifica > link di autenticazione > link di servizio > link di sottoscrizione > altri link
  - Admin può configurare l'indirizzo whitelist (supporti jolly, ad esempio `*@example.com` )
  - Risultati di estrazione dell'elenco e dei dettagli
  - È necessario configurare la variabile di ambiente `ENABLE_AI_EMAIL_EXTRACT` e il binding AI
  - È necessario eseguire SQL nel file `db/2025-12-06-metadata.sql` per aggiornare il database `D1` o fare clic sul pulsante di aggiornamento del database sulla pagina di manutenzione dell'amministratore
- feat: |Amministrazioni| Aggiungi funzionalità per gli indirizzi di pulizia con caselle di posta vuote di età superiore a n giorni sulla pagina di manutenzione
- correzione: Risolvere il problema della funzione password di autenticazione personalizzata (errore di nome della proprietà di fronte & /open_api interfaccia bloccata)

## v1.0.7

- feat: |Amministrazioni| Aggiungi la funzione di elenco IP per limitare l'accesso API ad alta frequenza
- feat: |Amministrazioni| Aggiungi la funzione di elenco nero dell'organizzazione ASN, supporta le richieste di filtraggio in base al nome dell'organizzazione ASN (supporta corrispondenza del testo e regex)
- feat: |Amministrazioni| Aggiungi la funzione di lista nera dell'impronta del browser, supporta le richieste di filtraggio in base alle impronte del browser (supporti esatte corrispondenti e regex)

## v1.0.6

- feat: |DB| Aggiornare lo schema db aggiungere l'indice
- feat: |Indirizzo password| Aggiungi la funzione di login password di indirizzo, abilitata tramite la configurazione `ENABLE_ADDRESS_PASSWORD`, bisogno di eseguire SQL nel file `db/2025-09-23-patch.sql` per aggiornare il database `D1`
- fix: |GitHub Actions| Fissare la configurazione della modalità debug, abilitare solo la modalità debug quando DEBUG_MODE è 'true'
- feat: |Amministrazioni| Pagina di gestione account aggiunge operazioni multi-select batch (batch delete, batch inbox chiaro, batch outbox chiaro)
- feat: |Amministrazioni| La pagina di manutenzione aggiunge funzionalità per pulire gli indirizzi utente non legati
- feat: Supporto configurando diversi limiti di quantità di indirizzi legati per diversi ruoli, configurabili nella pagina di amministrazione

## v1.0.5

- feat: Aggiungi la configurazione `DISABLE_CUSTOM_ADDRESS_NAME`: disabilita la funzione di nome dell'indirizzo email personalizzato
- feat: Aggiungi la configurazione `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST`: priorità il primo dominio quando si crea indirizzi
- feat: |U.| Aggiungi il pulsante per entrare in modalità minimalista su homepage
- feat: |Webhook| Aggiungi la funzione di commutazione whitelist, supporta il controllo flessibile dell'accesso

## v1.0.4

- feat: |U.| Ottimizza la homepage della modalità minimalista, aggiungi tutte le funzionalità della pagina delle e-mail (elimina/download/attachments/...), commutabile in `Appearance`
- feat: Impostazioni account Admin pagina aggiunge configurazione `Email Forwarding Rules`
- feat: Impostazioni account Admin pagina aggiunge configurazione `Reject Unknown Address Emails`
- feat: La pagina email aggiunge i pulsanti Precedente/Next

## v1.0.3

- fix: Risolvere il problema di distribuzione delle azioni github
- feat: telegram /new quando il dominio non specificato, utilizzare l'indirizzo casuale

## v1.0.2

- fix: Fix oauth2 problema di guasto di login

## v1.0.1

- feat: |U.| Aggiungi homepage modalità minimalista, commutabile in `Appearance`
- fix: Fix oauth2 login ruolo predefinito non prendendo effetto problema

## v1.0.0

- fix: |U.| Fissa la visualizzazione della casella di posta utente, quando l'indirizzo non selezionato, query parola chiave non funziona
- fix: Risolvere l'attività di pulizia automatica, tempo 0 non prendendo problema effetto
- feat: Cleanup caratteristica aggiunge pulizia degli indirizzi creati n giorni fa, pulizia degli indirizzi inattivi per n giorni
- fix: |IMAP Proxy| Fix IMAP Server proxy in grado di visualizzare nuovi e-mail problema

## v0.10.0

- feat: Supporto Visualizzazione della casella di posta utente, interfaccia `/user_api/mails`, supporto `address` e filtro `keyword`
- correzione: Fix Oauth2 login token retrieval, alcuni Oauth2 richiedono `redirect_uri` problema dei parametri
- feat: Quando l'utente accede alla pagina web, se `user token` scade entro 7 giorni, rinfresca automaticamente
- feat: Aggiungi funzionalità di inizializzazione db al portale di amministrazione
- feat: Aggiungi la variabile `ALWAYS_SHOW_ANNOUNCEMENT` per configurare se mostrare sempre annunci

## v0.9.1

- feat: |U.| Supporta annunci Google
- feat: |U.| Utilizzare ombra DOM per prevenire l'inquinamento dello stile
- feat: |U.| Supporto URL jwt parametro auto-login alla casella di posta, parametro jwt overrides browser jwt
- fix: |Cleanup| Fissare le email di pulizia quando il tempo di pulizia supera 30 giorni di errore bug
- feat: Admin pagina di gestione dell'utente: aggiungere la funzione di visualizzazione dell'indirizzo utente
- feat: | Attacchi S3| Aggiungi la funzione di cancellazione dell'allegato S3
- feat: | Admin API| Aggiungi utente e indirizzo di admin
- feat: | Oauth2 | Quando Oauth2 ottiene informazioni utente, supporta le espressioni `JSONPATH`

## v0.9.0

- feat: | Worker | Supporto multilingua
- feat: | Worker | La configurazione `NO_LIMIT_SEND_ROLE` supporta più ruoli, separati da virgola
- feat: | Azioni | Aggiungere `worker-with-wasm-mail-parser.zip` in costruzione per supportare l'implementazione dell'interfaccia utente con `wasm` lavoratore

## v0.8.7

- fix: |U.| Risolvere il problema della data di visualizzazione del dispositivo mobile
- feat: |Worker| Supporto per l'invio di e-mail via `SMTP`, usando [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

## v0.8.6

- feat: |U.| Annunci supporta il formato html
- feat: |U.| `COPYRIGHT` supporta il formato html
- feat: |Presidente. — Ha facoltà di parlare l'onorevole parlamentare.| Ottimizzare la documentazione di distribuzione, integrare `Github Actions Deployment Documentation`, aggiungere `Worker Variable Description`

## v0.8.5

- feat: |mail-parser-wasm-worker| Fissare l'avvertimento dei parametri `deprecated` quando si chiama la funzione `initSync`
- feat: rpc headers convert & typo ( #559)
- correzione: pagina di posta elettronica di telegramma utilizzare iframe show email ( #561)
- feat: |Worker| Aggiungi `REMOVE_ALL_ATTACHMENT` e `REMOVE_EXCEED_SIZE_ATTACHMENT` per rimuovere gli allegati e-mail, a causa delle e-mail di parsing alcune informazioni saranno perse, come le immagini.

## v0.8.4

- fix: |U.| Fissare il portale di amministrazione eliminare l'errore call api quando non si riceve un'email
- feat: |Telegram Bot| Aggiungi il comando delle credenziali di indirizzo non valide per la pulizia del robot di telegram
- feat: Aggiungi la configurazione del lavoratore `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` per disabilitare la creazione di e-mail di utente anonimo, consente solo agli utenti registrati di creare indirizzi email
- feat: Aggiungere la configurazione del lavoratore `ENABLE_ANOTHER_WORKER` e `ANOTHER_WORKER_LIST` , per chiamare altre interfacce rpc del lavoratore ( #547 )
- feat: |U.| Configurazione di aggiornamento automatica salvata al browser, intervallo di aggiornamento configurabile
- feat: Il rilevamento di spam aggiunge la configurazione di check-quando esiste la lista `JUNK_MAIL_CHECK_LIST`
- feat: | Worker | Aggiungere la classe `ParsedEmailContext` per il contenuto di e-mail parsed caching, ridurre i tempi di parsing
- feat: |Azione Github| L'implementazione Worker aggiunge la registrazione dell'output `DEBUG_MODE`, la configurazione `BACKEND_USE_MAIL_WASM_PARSER` per l'utilizzo di wasm per le e-mail di parse

## v0.8.3

- feat: |Azione Github| Aggiungere l'aggiornamento automatico e la funzionalità di distribuzione
- feat: |U.| Impostazioni utente amministratore, cancellazione di configurazione di supporto oauth2
- feat: Aggiungere il rilevamento spam must-pass list configurazione `JUNK_MAIL_FORCE_PASS_LIST`

## v0.8.2

- fix: |Presidente. — Ha facoltà di parlare l'onorevole parlamentare.| Risolvi alcuni errori di documentazione
- fix: |Azione Github| Problema di errore del ramo di distribuzione di frontend
- feat: Admin inviare la funzione di posta elettronica
- feat: Admin backend, pagina di configurazione dell'account aggiunge l'elenco di indirizzi e-mail di invio illimitato

## v0.8.1

- feat: |Presidente. — Ha facoltà di parlare l'onorevole parlamentare.| Aggiornare la documentazione di installazione UI
- feat: |U.| Nascondi ID account mailbox dagli utenti
- feat: |U.| Aggiungi il pulsante `Forward` alla pagina dettagliata dell'email

## v0.8.0

- feat: |U.| La generazione di indirizzi casuali non supera la lunghezza massima
- feat: |U.| Visualizzazione dell'ora e-mail nella zona del browser, può passare a visualizzare l'ora UTC nelle impostazioni
- feat: Supporto per il trasferimento di e-mail ad altri utenti

## v0.7.6

### Cambiamenti di rottura

Il lavoratore di distribuzione UI deve fare clic su Impostazioni -> Runtime, modificare Bandiere di compatibilità, aggiungere `nodejs_compat`

![tempo di lavoro](../../vitepress-docs/docs/public/ui_install/worker-runtime.png)

### Cambiamenti

- feat: Supporta le informazioni sul bot pre-impostazioni per ridurre la latenza del callback del telegramma ( #441)
- feat: Aggiungi telegram mini app costruire archivio
- feat: Aggiungi se abilitare la configurazione `ENABLE_CHECK_JUNK_MAIL`

## v0.7.5

- correzione: Fissare il controllo di convalida `name`

## v0.7.4

- feat: la pagina dell'elenco dell'interfaccia utente aggiunge la larghezza minima
- correzione: Fissare il controllo di convalida `name`
- fix: Risolvere la configurazione `DEFAULT_DOMAINS` vuoto non assumendo l'effetto

## v0.7.3

- feat: Worker aggiunge `ADDRESS_CHECK_REGEX` , nome dell'indirizzo regex, solo per il controllo, corrispondente passerà il controllo
- correzione: UI fix login scheda di accesso attiva icona disallineamento
- correzione: UI fix pagina admin aggiornamento popup password input problema
- feat: Supporto `OAuth2` login, può effettuare il login tramite `Github` `Authentik` e altre terze parti, vedi dettagli [OAuth2 Login di terze parti](https://temp-mail-docs.awsl.uk/en/guide/feature/user-oauth2.html)

## v0.7.2

### Cambiamenti di rottura

La struttura `webhook` aggiunge il campo `enabled`, le configurazioni esistenti devono essere riabilitate e salvate nella pagina.

### Cambiamenti

- fix: Worker aggiunge la configurazione `NO_LIMIT_SEND_ROLE`, problema di guasto di carico
- feat: Worker aggiunge `# ADDRESS_REGEX = "[^a-z.0-9]"` configurazione, regex per la sostituzione di simboli illegali, se non impostati, default a [^a-z0-9], uso con cautela, alcuni simboli possono causare problemi di ricezione
- feat: Worker ottimizza la logica webhook, supporta la configurazione di webhook globale, aggiunge l'esempio di integrazione `message pusher`

## v0.7.1

- correzione: Risolvere il problema di guasto del ruolo dell'utente
- feat: Le impostazioni dell'account Admin aggiungono la configurazione dell'indirizzo e-mail sorgente

## v0.7.0

### Cambiamenti di rottura

Modifiche DB: Aggiungere la tabella `passkey` dell'utente, bisogno di eseguire `db/2024-08-10-patch.sql` per aggiornare il database `D1`

### Cambiamenti

- Docs: Aggiornamento new-address-api.md ( #360)
- feat: Worker aggiunge la configurazione `ADMIN_USER_ROLE`, per la configurazione del ruolo dell'utente amministratore, gli utenti con questo ruolo possono accedere alla pagina di gestione dell'amministratore ( #363)
- feat: Worker aggiunge la configurazione `DISABLE_SHOW_GITHUB`, per configurare se mostrare il link github
- feat: Worker aggiunge la configurazione `NO_LIMIT_SEND_ROLE`, per la configurazione di ruoli che possono inviare email illimitate
- feat: L'utente aggiunge il metodo di login `passkey`, per il login dell'utente, nessuna password richiesta
- feat: Worker aggiunge la configurazione `DISABLE_ADMIN_PASSWORD_CHECK`, per configurare se disabilitare il controllo password della console di amministrazione, se il tuo sito è accessibile solo privatamente, puoi disabilitare il controllo

## v0.6.1

- pagine github azioni && fix cleanup emails days 0 non prendere effetto da @tqjason ( #355 )
- fix: il server proxy imap non supporta la password di @dreamhunter2333 ( #356)
- lavoratore aggiunge la configurazione `ANNOUNCEMENT`, per la configurazione delle informazioni di annuncio da @dreamhunter2333 ( #357 )
- fix: telegram bot crea nuovi default di indirizzo al primo dominio di @dreamhunter2333 ( #358 )

## v0.6.0

### Cambiamenti di rottura

Modifiche DB: Aggiungere la tabella del ruolo dell'utente, bisogno di eseguire `db/2024-07-14-patch.sql` per aggiornare il database `D1`

### Cambiamenti

Worker file di configurazione aggiunge `DEFAULT_DOMAINS`, `USER_ROLES`, `USER_DEFAULT_ROLE`, vedi documentazione [configurazione del lavoratore](https://temp-mail-docs.awsl.uk/en/guide/cli/worker.html)

- Rimuovere il codice correlato `apiV1` e le relative tabelle di database
- Aggiornare `admin/statistics` api, aggiungere le informazioni statistiche degli utenti
- Aggiornare le regole dell'indirizzo, consentire solo numeri minuscoli +, per gli indirizzi storici elaborazione `lowercase` verrà eseguita quando le e-mail di richiesta
- Aggiungi funzionalità di ruolo utente, `admin` può impostare ruoli utente (attualmente può configurare dominio e prefisso per ogni ruolo)
- Ottimizzazione di ricerca di pagina di amministrazione, inserire ricerca automatica chiave, inserimento di contenuti auto trim

## v0.5.4

- Fare clic su logo 5 volte per inserire la pagina di admin
- Fix 401 non può reindirizzare alla pagina di login (autenticazione di amministratore e sito)

## v0.5.3

- Fissare alcuni bug nel server proxy smtp imap
- Migliorare l'utente/admin cancellare la funzionalità inbox/outbox
- L'amministratore può eliminare i record di autorizzazione di invio
- Aggiungere la configurazione di alias e-mail cinese `DOMAIN_LABELS` [documentazione](https://temp-mail-docs.awsl.uk/en/guide/cli/worker.html)
- Rimuovere il codice relativo `mail channels`
- le azioni github aggiunge la variabile `FRONTEND_BRANCH` per specificare il ramo di distribuzione ( #324 )

## v0.5.1

- Aggiungi `mail-parser-wasm-worker` per il parsing email del lavoratore, [documentazione](https://temp-mail-docs.awsl.uk/en/guide/feature/mail_parser_wasm_worker.html)
- Aggiungere la configurazione di convalida della lunghezza dell'email dell'utente `MIN_ADDRESS_LEN` e `MAX_ADDRESS_LEN`
- Risolvere `pages function` non inoltrare `telegram` problema api

## v0.5.0

- UI: Aggiungi cache locale per la gestione degli indirizzi
- lavoratore: Aggiungi `FORWARD_ADDRESS_LIST` indirizzo di inoltro e-mail globale (equivalente a `catch all` )
- UI: Multi-lingua utilizza il routing per il commutazione
- Aggiungi gli allegati di salvataggio alla funzione S3
- UI: Aggiungi l'elenco delle e-mail ricevute `batch delete` e `batch download`

## v0.4.6

- Il file di configurazione Worker aggiunge `TITLE = "Custom Title"` , può personalizzare il titolo del sito web
- Fissare KV non rilegato in grado di eliminare il problema dell'indirizzo

## v0.4.5

- Carico pigro UI
- telegram bot aggiunge funzionalità di spinta globale dell'utente (utenti di amministrazione)
- Aggiungi supporto per l'invio di e-mail verificate da cloudflare
- Aggiungi utilizzando `resend` per inviare e-mail, `resend` fornisce http e smtp api, più facile da usare, documentazione: https://temp-mail-docs.awsl.uk/en/guide/config-send-mail.html

## v0.4.4

- Aggiungi telegram mini app
- telegramma bot aggiunge comandi `unbind`, `delete`
- Risolvere il problema del testo multilinea webhook

## v0.4.3

### Cambiamenti di rottura

Il file di configurazione `main = "src/worker.js"` è cambiato in `main = "src/worker.ts"`

### Cambiamenti

- Configurazione `telegram bot` whitelist
- `ENABLE_WEBHOOK` aggiungere webhook
- UI: la pagina di amministrazione utilizza schede a due livelli
- UI: può cambiare direttamente gli indirizzi sulla homepage dopo il login
- UI: outbox utilizza anche display a vista diviso (simile alla casella di posta in arrivo)
- `SMTP IMAP Proxy` aggiungere la visualizzazione in uscita

* feat: telegram bot TelegramSettings && webhook by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/244
* fix build by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/245
* feat: UI cambia di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/247
* feat: SMTP IMAP Proxy: aggiungere sendbox && UI: sendbox use split view by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/248

## v0.4.2

- Fissare alcuni bug nel server proxy smtp imap
- Risolvere gli errori di testo dell'interfaccia UI, l'interfaccia aggiunge il numero di versione
- Aggiungere la documentazione del robot del telegramma https://temp-mail-docs.awsl.uk/en/guide/feature/telegram.html

* correzione: imap server by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/227
* correzione: Manutenzione etichetta sbagliata da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/229
* feat: aggiungere la versione per frontend && backend di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/230
* feat: aggiungere le funzioni di pagina proxy per rendere la risposta più veloce da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/234
* feat: aggiungi alla pagina di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/235
* feat: rimuovere mailV1Alert && fix show mobileSideMargin da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/236
* feat: telegram bot di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/238
* fix: rimuovere l'indirizzo di pulizia a causa di molte tabelle devono essere pulite da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/240
* feat: docs: Telegram Bot di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/241
* fix: smtp_proxy: non può decodificare 8bit && tg bot nuovo indirizzo casuale da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/242
* correzione: smtp_proxy: aggiornamento raise imap4.NoSuchMailbox by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/243

### v0.4.1

- Nome utente limitato a max 30 caratteri
- Fissare `/external/api/send_mail` non bug di ritorno ( #222 )
- Aggiungi servizio `IMAP proxy`, supporta le email di visualizzazione `IMAP`
- L'interfaccia UI aggiunge il display del numero di versione

* feat: utilizzare la maniglia della funzione comuneListQuery quando query per pagina da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/220
* correzione: digitazioni di @lwd-temp in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221
* fix: nome max 30 && /external/api/send_mail non ritorno risultato da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/222
* correzione: smtp_proxy_server supporto decode from mail charset by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/223
* feat: aggiungi server proxy imap di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/225
* feat: UI show version by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/226

### Nuovi contributi

* @lwd-temp ha dato il loro primo contributo in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221

## v0.4.0

### Cambiamenti DB/cambiamenti di modifica

Tavoli associati all'utente aggiunti per memorizzare le informazioni dell'utente

- `db/2024-05-08-patch.sql`

### config modifiche

Abilita la verifica dell'email di registrazione dell'utente richiede `KV`

```toml
# kv config for send email verification code
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"
```

### modifiche della funzione

- Aggiungi la funzione di registrazione dell'utente, può legare gli indirizzi e-mail, ottenere automaticamente le credenziali JWT dopo il binding
- Aggiungi visualizzazione di testo predefinito per e-mail, testo e HTML pulsante di interruttore della modalità di visualizzazione e-mail
- Risolvere i nomi di email generati casualmente da `BUG` non validi #211
- La pagina email di `admin` supporta la ricerca di contenuti email #210
- Fissare bug dove le e-mail non sono state eliminate quando si eliminano gli indirizzi #213
- UI aggiunge configurazione della posizione della scheda globale, configurazione del margine laterale

* feat: aggiornamento docs da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/204
* feat: aggiungi Deploy al pulsante Cloudflare Workers di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/205
* feat: aggiungi Deploy a Cloudflare Workers docs di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/206
* feat: aggiungi UserLogin di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/209
* feat: admin search mailbox && fix generateName multi dot && user jwt exp in 30 giorni && UI globalTabplacement && useSideMargin by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/214
* feat: UI check openSettings in Login page by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/215
* feat: UI move AdminContact to common by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/217
* feat: docs by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/218

## v0.3.3

- Fissare l'errore di cancellazione di Admin
- UI: Rispondi pulsante e-mail, citazione testo originale email #186
- Aggiungi l'indirizzo e-mail invio
- Aggiungi la configurazione `CF Turnstile` CAPTCHA
- Aggiungi `/external/api/send_mail` invia email api, utilizza la verifica del corpo #194

## v0.3.2

## Cosa c'e' cambiato

- UI: Aggiungi il pulsante email di risposta
- Aggiungi funzionalità di pulizia programmata, configurabile in pagina di amministrazione (necessario per abilitare l'attività pianificata in file di configurazione)
- Fissare cancellare account nessun problema di risposta

* feat: UI: MailBox aggiungere il pulsante di risposta di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/187
* feat: aggiungere auto cron pulire da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/189
* correzione: cancellare account da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/190

## v0.3.1

### Cambiamenti DB

Aggiunto `settings` tavolo per memorizzare le informazioni di configurazione generale

- `db/2024-05-01-patch.sql`

### Cambiamenti

- `ENABLE_USER_CREATE_EMAIL` se consentire agli utenti di creare e-mail
- Consentire ad admin di creare e-mail senza prefisso
- Aggiungi `SMTP proxy server` , supporta SMTP inviando e-mail
- Fissa alcuni casi in cui i browser non possono caricare `wasm` utilizzare js per analizzare le e-mail
- Footer aggiunge `COPYRIGHT`
- UI consente agli utenti di cambiare la modalità di visualizzazione e-mail `v-html` / `iframe`
- Aggiungi la pagina di configurazione dell'account `admin`, configurazione del nome di registrazione dell'utente blacklist

* feat: support admin creare address && add ENABLE_USER_CREATE_EMAIL co... by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/175
* feat: aggiungi server proxy SMTP di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/177
* fix: cf ui var è stringa di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/178
* correzione: casella di posta UI 100vh a 80vh da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/179
* fix: smtp_proxy_server hostname && add docker image for linux/arm64 by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/180
* fix: alcuni browser non supportano wasm by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/182
* feat: aggiungi COPYRIGHT di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/183
* feat: UI: aggiungi la pagina utente: useIframeShowMail && mailboxSplitSize by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/184
* feat: aggiungere address_block_list per il nuovo indirizzo di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/185

## v0.3.0

### Cambiamenti di rottura

Il prefisso della tabella `address` migra dal codice al db, si prega di sostituire `tmp` nel sql sottostante con il prefisso, quindi eseguire.
Se i tuoi dati sono importanti, per favore fai il backup del tuo database prima.

**Nota: Sostituisci il prefisso**

```sql
update
    address
set
    name = 'tmp' || name;
```

### Cambiamenti

- Migrare il prefisso della tabella `address` dal codice al db
- La pagina dell'account `admin` aggiunge conteggi di e-mail di invio/ricevimento
- I default della pagina di uscita `admin` per mostrare tutti
- `admin` invia la pagina del permesso supporta la ricerca per indirizzo
- `admin` pagina e-mail utilizza la visualizzazione divisa UI

* feat: rimuovere la logica PREFIX in db da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/171
* feat: pagina di amministrazione aggiungere account mail count && sendbox default all && sen... da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/172
* feat: tutti i componenti MailBox di @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/173

**Cambiamento completo**: https://github.com/dreamhunter2333/cloudflare_temp_email/compare/0.2.10...v0.3.0

## v0.2.10

- `ENABLE_USER_DELETE_EMAIL` se consentire agli utenti di eliminare account e email
- `ENABLE_AUTO_REPLY` se abilitare la risposta automatica
- fetchAddressError miglioramento del prompt
- Conto alla rovescia per il rinfresco automatico

* feat: docs update by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/165
* feat: add ENABLE_USER_DELETE_EMAIL && ENABLE_AUTO_REPLY && modificare fetchAddressError i18n && UI: show autoRefreshInterval by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/169

## v0.2.9

- Aggiungi un ricco editor di testo
- Admin contact info, non verrà visualizzato se non configurato, può configurare qualsiasi stringa `ADMIN_CONTACT = "xx@xx.xxx"`
- Predefinito inviare l'equilibrio e-mail, se non impostato, sarà 0 `DEFAULT_SEND_BALANCE = 1`

## v0.2.8

- Consenti agli utenti di eliminare le email
- Admin notifica l'utente via e-mail quando modifica le autorizzazioni di invio
- Inviare le autorizzazioni di default a 1
- Aggiungi il limite di velocità RATE_LIMITER per l'invio di e-mail e la creazione di nuovi indirizzi
- Alcune correzioni di bug

- feat: consentire all'utente di eliminare mail && di notificare quando inviare l'accesso modificato da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/132
- feat: request_send_mail_access default 1 balance by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/143
- correzione: RATE_LIMITER non chiamare jwt da @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/146
- correzione: delete_address not delete address_sender by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/153
- correzione: send_balance non aggiorna quando fai clic su sendmail by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/155

## v0.2.7

- Documentazione di installazione dell'interfaccia utente
- E-mail di supporto DKIM
- Configurazione di limitazione del tasso per `/api/new_address`

## v0.2.6

- Aggiunta domanda di amministratore pagina di uscita
- Aggiungi la pagina di pulizia dei dati di admin

## 2024-04-12 v0.2.5

- Supporto invia email

Cambiamenti DB:

- `db/2024-04-12-patch.sql`

## 2024-04-10 v0.2.0

### Cambiamenti di rottura

- rimuovere `ENABLE_ATTACHMENT` config
- usare la ruggine spremuto per parse email in frontend
- api deprecato spostato a `/api/v1`

### Rust Mail Parser

A causa di alcuni problemi con la libreria di e-mail di nodejs parsing, questa versione passa all'uso di fusto ruggine per chiamare la libreria di parsing di posta di ruggine.

- Velocità più veloce, buon supporto di allegati, può visualizzare le immagini di allegati delle e-mail
- Parsing supporta più specifiche rfc

### Cambiamenti DB

La tabella `mails` verrà scartata e il testo `raw` del nuovo `mail` verrà memorizzato direttamente nella tabella `raw_mails`

## Passo dell'aggiornamento

```bash
git checkout v0.2.0
cd worker
wrangler d1 execute dev  --file=../db/2024-04-09-patch.sql --remote
pnpm run deploy
cd ../frontend
pnpm run deploy
```

Nota: Per i messaggi storici, utilizzare la nuova pagina web Deploy per visualizzare i vecchi dati.

```bash
git checkout feature/backup
cd frontend
# Create a new pages for accessing old data
pnpm run deploy --project-name temp-email-v1
```

## 2024-04-09 v0.0.0

rilascio v0.0.0

## 2024-04-03

Cambiamenti DB

- `db/2024-04-03-patch.sql`

Modifiche:

- aggiungere l'account
- aggiungere la ricerca del pannello di amministrazione

## 2024-01-13

Cambiamenti DB

- `db/2024-01-13-patch.sql`
