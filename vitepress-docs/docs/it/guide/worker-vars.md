# Variabili Worker {#worker-variables}

> [!NOTE] Nota
> Per la sintassi di distribuzione CLI, fare riferimento a `worker/wrangler.toml.template`

## Valori di default e di esempio {#defaults-and-example-values}

Ogni tavolo separa **Obbligatorio**, **Predefinito / Quando non impostato**e **Esempio**. Le variabili richieste devono essere configurate per l'implementazione. WorkerIl comportamento di runtime effettivo quando la variabile è inimpostazione; non sono impostazioni di esempio da `wrangler.toml.template`.

A meno che una voce o le sue note descrivono un diverso fallback, un `Text/JSON` boolean è abilitato solo dal valore booleano `true` o la stringa `"true"`; un valore non impostato viene trattato come `false`. Quindi, un non set `ENABLE_*` la funzione è disabilitata per impostazione predefinita, mentre un non set `DISABLE_*` Per stringhe, numeri, array e oggetti, utilizzare il comportamento non impostato documentato dall'ingresso individuale.

## Variabili di base {#core-variables}

| Nome variabile              | Tipologia        | Obbligatorio | Designazione                                                            | Predefinito / Quando non impostato | Esempio                              |
| -------------------------- | ----------- | -------- | ---------------------------------------------------------------------- | -------------------- | ------------------------------------ |
| `DOMAINS`                  | JSON        | Sì.      | Tutti i domini per email temporanea, supporta più domini             | Nessuno                 | `["awsl.uk", "dreamhunter2333.xyz"]` |
| `JWT_SECRET`               | Testo/Segreto | Sì.      | Segreto chiave per la firma di JWTs utilizzato in login e autenticazione. Utilizzare una stringa casuale, ad esempio generato tramite `openssl rand -hex 32` | Nessuno | `a1b2c3d4...` |
| `ADMIN_PASSWORDS`          | JSON        | No.       | password di console di amministrazione; accesso password di amministratore è disabilitato quando unset   | `[]`                 | `["123", "456"]`                     |
| `DISABLE_USER_SYSTEM`      | Testo/JSON   | No.       | Blocca le API del sistema utente e nascondi le interfacce utente                        | `false`              | `true` |
| `ENABLE_USER_CREATE_EMAIL` | Testo/JSON   | No.       | Se consentire agli utenti di creare caselle di posta                             | `false`              | `true` |
| `ENABLE_USER_DELETE_EMAIL` | Testo/JSON   | No.       | Se consentire agli utenti di eliminare le email                                | `false`              | `true` |
| `ENABLE_MAIL_READ_STATUS`  | Testo/JSON   | No.       | Consente di leggere / non leggere lo stato della posta. Aggiornare lo schema del database prima di abilitare | `false` | `true` |
| `ENABLE_WEB_PUSH` | Text/JSON | No | [Notifiche per nuove email](./feature/mailbox#web-push) · D1 `v0.0.13` | `false` | `true` |
| `VAPID_PUBLIC_KEY` | Text | No | Web Push · Chiave pubblica | — | Base64url |
| `VAPID_PRIVATE_KEY` | Secret | No | Web Push · Chiave privata | — | Base64url |
| `VAPID_SUBJECT` | Text | No | Web Push · Contatto | — | `mailto:admin@example.com` |
| `ENABLE_MAIL_PROCESSING`   | Testo/JSON   | No.       | Abilitare i riassunti e la traduzione on-demand tramite [sito AI servizio](./feature/ai-extract#mail-processing), indipendentemente dall'estrazione automatica | `false` | `true` |
| `ENABLE_CUSTOM_MAIL_PROCESSING` | Testo/JSON | No. | Consente di usare [modelli configurati nel browser](./feature/ai-extract#custom-mail-models) per tutte le caselle | `false` | `true` |
| `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER` | Testo/JSON | No. | Leggere e analizzare l'email memorizzata per i riassunti e la traduzione invece di accettare il contenuto fornito dal browser | `false` | `true` |
| `MAIL_PROCESSING_MAX_INPUT_LENGTH` | Testo/JSON | No. | Limite di caratteri di input del modello per entrambe le modalità, fino a 120.000; i limiti del modello si applicano ancora | `24000` | `36000` |
| `MAIL_PROCESSING_PROVIDER` | Testo        | Quando abilitata | Fornitore di modelli di sito per sintesi e traduzione on-demand | Nessuno | `workers-ai` |
| `MAIL_PROCESSING_MODEL`    | Testo        | Per le API esterne | Nome del modello per l'elaborazione della posta on-demand | Workers AI predefinito solo | `@cf/meta/llama-3.1-8b-instruct-fast` |
| `MAIL_PROCESSING_BASE_URL` | Testo        | No.       | Prefisso HTTPS API opzionale per il fornitore esterno selezionato | Predefinizione del provider | `https://api.openai.com/v1` |
| `MAIL_PROCESSING_API_KEY`  | Segreto      | Per le API esterne | API chiave per il fornitore configurato | Nessuno | Set come segreto Worker |
| `MAIL_PROCESSING_SUMMARY_PROMPT` | Testo | No. | Istruzioni personalizzate per i riassunti | Istruzioni integrate | `Highlight deadlines.` |
| `MAIL_PROCESSING_TRANSLATION_PROMPT` | Testo | No. | Istruzioni personalizzate per le traduzioni | Istruzioni integrate | `Preserve paragraph breaks.` |
| `ENABLE_AI_SEND_REVIEW` | Testo/JSON   | No.       | [Controllo IA della posta in uscita](./feature/ai-extract#send-review) | `false` | `true` |
| `AI_SEND_REVIEW_PROVIDER` | Testo | No. | Fornitore del controllo | `workers-ai` | `openai-chat` |
| `AI_SEND_REVIEW_MODEL` | Testo | Per le API esterne | Modello di controllo | `@cf/cloudflare/clef-flash` (Workers AI) | `@cf/cloudflare/clef` |
| `AI_SEND_REVIEW_BASE_URL` | Testo        | No.       | Prefisso HTTPS API opzionale per il fornitore esterno selezionato | Predefinizione del provider | `https://api.openai.com/v1` |
| `AI_SEND_REVIEW_API_KEY`  | Segreto      | Per le API esterne | API chiave per il fornitore configurato | Nessuno | Set come segreto Worker |
| `AI_SEND_REVIEW_PROMPT` | Testo | No. | Regole aggiuntive | — | `Flag fake support notices.` |
| `ENABLE_ADDRESS_EXPIRY` | Testo/JSON | No. | Abilita la scadenza per indirizzo (`expiresAt`) e la relativa pulizia. Per database esistenti, [migra prima lo schema a v0.0.11](./feature/new-address-api#optional-expiration-time-expiresat). Disattivare la funzione sospende i controlli e la pulizia senza cancellare le scadenze salvate. | `false` | `true` |
| `ENABLE_REDEEM_CODE`       | Testo/JSON   | No.       | Abilita la pagina di redenzione, le API di redenzione pubblica e la gestione della redenzione di Admin | `false` | `true` |
| `REDEEM_CODE_URL`          | Testo        | No.       | URL esterno per ottenere i codici di riscatto                           | Vuoto; link nascosto   | `https://example.com/redeem-codes` |

> [!IMPORTANT] `DOMAINS` e `DEFAULT_DOMAINS` devono già essere impostati in Cloudflare
> Ogni dominio che hai messo qui (incluso `DEFAULT_DOMAINS`, `USER_ROLES.domains`, `RANDOM_SUBDOMAIN_DOMAINS` più avanti) **deve avere già Cloudflare Email Routing abilitato e la sua email DNS record previsti**. Dopo il Worker viene implementato, legare la regola Catch-all del dominio a questo Worker; altrimenti la posta in entrata non raggiungerà mai Worker.
> Vedi [Cloudflare Email Routing](/it/guide/email-routing) per i passaggi di configurazione.

## Console Variabili correlati {#console-related-variables}

| Nome variabile                  | Tipologia      | Obbligatorio | Designazione                                             | Predefinito / Quando non impostato | Esempio          |
| ------------------------------ | --------- | -------- | ------------------------------------------------------- | -------------------- | ---------------- |
| `PASSWORDS`                    | JSON      | No.       | password private del sito web; deve essere un array di stringhe (anche inserire un JSON array for Secrets). Rientra la configurazione non valida `500 / Invalid PASSWORDS configuration` invece di disabilitare la protezione delle password | Non impostato, stringa vuota o elenco senza password non vuote: accesso pubblico | `["123", "456"]` |
| `ADMIN_API_IP_WHITELIST`       | JSON      | No.       | Elenco bianco IP di Admin API; quando configurato, solo gli IP elencati possono accedere a `/admin/*` | `[]`; nessuna restrizione IP | `["203.0.113.10"]` |
| `DISABLE_ADMIN_PASSWORD_CHECK` | Testo/JSON | No.       | Avvertenza: saltare la password della console Admin o i controlli utente     | `false`              | `true`           |

Quando `ADMIN_API_IP_WHITELIST` non è impostato o vuoto, gli IP di origine non sono limitati. Una volta configurati, si applica sia all'intestazione di admin-password che all'accesso di Admin, si fida solo di Cloudflare 's `CF-Connecting-IP`, e nega le richieste senza l'intestazione.

## Email Variabili correlati {#email-related-variables}

| Nome variabile                         | Tipologia      | Obbligatorio | Designazione                                                                                                                                                                                                       | Predefinito / Quando non impostato | Esempio                                   |
| ------------------------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------- |
| `PREFIX`                              | Testo      | No.       | Prefisso predefinito per i nuovi nomi `email address`                                                                                                                                                                      | Vuoto; nessun prefisso     | `tmp`                                     |
| `MIN_ADDRESS_LEN`                     | Numero    | No.       | Lunghezza minima del nome `email address`                                                                                                                                                                            | `1`                  | `1`                                       |
| `MAX_ADDRESS_LEN`                     | Numero    | No.       | Lunghezza massima del nome `email address`                                                                                                                                                                            | `30`                 | `30`                                      |
| `DISABLE_CUSTOM_ADDRESS_NAME`         | Testo/JSON | No.       | Disattiva nomi di indirizzi email personalizzati; quando abilitati, gli utenti non possono inserire nomi personalizzati e vengono generati automaticamente                                                                                            | `false`              | `true`                                    |
| `DISABLE_ADDRESS_UPDATED_AT`          | Testo/JSON | No.       | Interrompi gli aggiornamenti di mantenimento e disattiva la pulizia manuale e pianificata degli indirizzi inattivi. I timestamp iniziali dell'indirizzo, le operazioni di password e altre regole di pulizia rimangono invariate | `false` | `true` |
| `ADDRESS_CHECK_REGEX`                 | Testo      | No.       | Espressione regolare per il nome `email address`, utilizzato solo per la validazione                                                                                                                                             | Vuoto; nessun controllo      | `^(?!.*admin).*`                          |
| `ADDRESS_REGEX`                       | Testo      | No.       | L'espressione regolare utilizzata per sostituire i simboli illegali nei nomi `email address`. Usa con cautela perché alcuni simboli possono impedire la ricezione della posta                                                                     | `[^a-z0-9]`          | `[^a-z0-9]`                               |
| `DEFAULT_DOMAINS`                     | JSON      | No.       | Domini predefiniti disponibili per gli utenti (non registrati o utenti senza ruoli assegnati)                                                                                                                                | Caduta di nuovo a `DOMAINS` | `["awsl.uk", "dreamhunter2333.xyz"]`   |
| `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` | Testo/JSON | No.       | Priorizzare il primo dominio predefinito quando si crea un indirizzo senza un dominio esplicito, principalmente per gli scenari Telegram Bot                                                                                        | `false`              | `true`                                    |
| `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` | Testo/JSON | No.     | Consentire di creare-individuare le API per utilizzare la corrispondenza suffisso di base-dominio. `example.com` è permesso, `/api/new_address` e `/admin/new_address` può anche accettare `foo.example.com` o `a.b.example.com` | `false` quando non esiste un override di Admin | `true` |
| `RANDOM_SUBDOMAIN_DOMAINS`            | JSON      | No.       | domini base che permettono sottodomini casuali o manuali; modalità casuale può trasformare `name@abc.com` in `name@<random>.abc.com`                                                                                              | `[]`; disabili       | `["abc.com"]`                            |
| `RANDOM_SUBDOMAIN_LENGTH`             | Numero    | No.       | Lunghezza del sottodominio casuale, gamma valida `1-63`                                                                                                                                                                       | `8`                  | `8`                                       |
| `DOMAIN_LABELS`                       | JSON      | No.       | Per i domini cinesi, utilizzare DOMAIN_LABELS per visualizzare i nomi localizzati                                                                                                                                                 | `[]` ; nomi originali | `["中文.awsl.uk", "dreamhunter2333.xyz"]` |
| `ENABLE_AUTO_REPLY`                   | Testo/JSON | No.       | Consentire risposte e-mail automatiche. Il filtro sender ( `source_prefix` ) supporta tre modalità: vuoto per abbinare tutti i mittenti, prefisso per corrispondenza `startsWith`, o sintassi `/regex/` per corrispondenza regex (ad esempio `/@example\.com$/` ) | `false` | `true` |
| `DEFAULT_SEND_BALANCE`                | Numero/Testo | No.     | Quando maggiore di `0` , viene auto-initializzato quando gli utenti aprono la pagina delle impostazioni o inviano la posta per la prima volta                                                                   | `0`                  | `1`                                       |
| `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE` | Testo/JSON | No. | Assegna il saldo iniziale solo alle caselle collegate ad account registrati. | `false` | `true` |
| `ENABLE_ADDRESS_PASSWORD`             | Testo/JSON | No.       | Abilitare il supporto password dell'indirizzo; le password vengono generate per nuovi indirizzi e possono essere utilizzate per il login e la modifica                                                                                            | `false`              | `true`                                    |
| `ADDRESS_PASSWORD_LOGIN_ONLY`         | Testo/JSON | No.       | Efficace solo con `ENABLE_ADDRESS_PASSWORD=true`. Mostra solo password login e problemi rinnovabile casella di posta di 30 giorni JWTs alla creazione, login, e accesso autorizzato. API l'accesso rimane compatibile. Vedi [sessioni di mailbox](./feature/mail-api#mailbox-password-jwt-validation-and-renewal) | `false` | `true` |
| `ENABLE_AGENT_EMAIL_INFO`             | Testo/JSON | No.       | Mostra informazioni sull'accesso dell'agente AI nella finestra di dialogo "Address Credentials & Connection Methods" (Indirizzo JWT, API di posta parsed, link di abilità)                                                                           | `false`              | `true`                                    |
| `SMTP_IMAP_PROXY_CONFIG`              | JSON      | No.       | Mostra informazioni di connessione proxy SMTP / IMAP nel frontend "Address Credentials & Connection Methods" finestra di dialogo; solo visualizzazione, non avvia il servizio proxy, che deve essere distribuito separatamente                         | Vuoto; nascosto        | Vedere l'esempio qui sotto                         |
| `SEND_MAIL_DOMAINS`                   | JSON      | No.       | Limitare i domini del mittente in grado di utilizzare il binding `SEND_MAIL`                                                                                                                                                     | `[]` ; tutti i domini consentiti | `["example.com", "mail.example.com"]` |

> [!NOTE]
> Quando `DEFAULT_DOMAINS` è unset o configurato come un array vuoto, ritorna a `DOMAINS` .
>
> `RANDOM_SUBDOMAIN_DOMAINS` definisce l'ambito base-dominio condiviso dal frontend casuale e manuale
> Non crea il routing Cloudflare -side subdomain per voi.
>
> Per ricevere realmente la posta in indirizzi come `name@<random>.abc.com`, **si deve aggiungere un jolly
> `*` MX record sotto il dominio base in DNS** copiando i record di MX esistenti dell'apice
> host `*` (conservare la priorità e l'obiettivo di ogni record). Cloudflare Email Routing non
> ereditare la configurazione apex su sottodomini — vedere il
> [Cloudflare Email Routing — Sottodomini](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> Docs,
> [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035) e
> [Configurare Subdomain Email](/it/guide/feature/subdomain).
>
> Gli indirizzi subdomini sono generalmente meglio utilizzati per ricevere solo; per l'invio, preferiscono i principali
> dominio.
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` è indipendente da quelle modalità frontend. Consente API
> chiamanti **specificare direttamente** sottodomini come `foo.example.com` sotto altri domini base consentiti.
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` precedente: se la variabile è impostata esplicitamente a `false` ,
> la funzione è disattivata a livello globale. Altrimenti prevale l’impostazione salvata dall’amministratore; il
> valore della variabile viene usato solo se l’amministratore non ha salvato alcuna impostazione.
>
> Il pannello di amministrazione espone tre stati espliciti: **Seguire l'ambiente Variabile**, **Forza Abilita**,
> e **Disattivare la forza**. Risparmio **Seguire l'ambiente Variabile** cancella il override dell'amministratore e restituisce
> la caratteristica del comportamento di fallback "unset".
>
> `SEND_MAIL_DOMAINS` colpisce solo il percorso di ripiegamento del legame `SEND_MAIL` e
> `/admin/send_mail_by_binding` . Non influisce su Resend , SMTP , o `verifiedAddressList` .
>
> Esempio `SMTP_IMAP_PROXY_CONFIG`:
>
> ```json
> {
>   "smtp": { "host": "smtp.example.com", "port": 8025, "starttls": true },
>   "imap": { "host": "imap.example.com", "port": 11143, "starttls": true }
> }
> ```
>
> SMTP e IMAP possono utilizzare diversi hostname, che è utile per i proxy inversa o per le mappe di porta separate.

## Email Reception Variabili correlati {#email-reception-related-variables}

| Nome variabile                   | Tipologia      | Obbligatorio | Designazione                                                                                                            | Predefinito / Quando non impostato | Esempio                    |
| ------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------- | -------------------------- |
| `BLACK_LIST`                    | Testo      | No.       | Parole chiave separate da virgole. Il Worker cerca ciascuna sottostringa nel mittente della busta SMTP e in tutti gli indirizzi di `From`, distinguendo maiuscole e minuscole e ignorando i nomi visualizzati. I messaggi corrispondenti vengono rifiutati per impostazione predefinita o [spostati in Spam](./feature/admin#received-email-sender-blocklist). | Vuoto; nessun blocco | `gov.cn,edu.cn` |
| `ENABLE_CHECK_JUNK_MAIL`        | Testo/JSON | No.       | Se abilitare il controllo della posta indesiderata, utilizzato con le seguenti due liste                                                | `false`              | `true`                     |
| `JUNK_MAIL_CHECK_LIST`          | JSON      | No.       | Controllo dell'esistenza; i risultati registrati di guasto/error sono spazzatura, mentre `none` e SPF/ DKIM `neutral` sono trattati come assenti  | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `JUNK_MAIL_FORCE_PASS_LIST`     | JSON      | No.       | Controllo del passaggio rigido; ogni articolo deve restituire esplicitamente `pass` , altrimenti è trattato come spazzatura                           | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `FORWARD_ADDRESS_LIST`          | JSON      | No.       | Inoltraggio globale di solai esterni tramite Cloudflare; non utilizza la consegna della casella di posta interna                                | `[]`; disabili       | `["xxx@xxx.com"]`          |
| `REMOVE_EXCEED_SIZE_ATTACHMENT` | Testo/JSON | No.       | Se l'allegato supera 2MB, rimuoverlo; l'email può perdere alcune informazioni a causa della parsing                                   | `false`              | `true`                     |
| `REMOVE_ALL_ATTACHMENT`         | Testo/JSON | No.       | Rimuovere tutti gli allegati; e-mail può perdere alcune informazioni a causa di parsing                                                 | `false`              | `true`                     |
| `ENABLE_MAIL_GZIP`              | Testo/JSON | No.       | Quando abilitato, nuove e-mail sono gzip-compresse e memorizzate in `raw_blob` colonna per salvare D1 spazio del database. `raw` i dati sono automaticamente compatibili per la lettura. **Eseguire la migrazione di database prima (`Admin -> Quick Setup -> Database -> Migrate Database` o `POST /admin/db_migration`) garantire la `raw_blob` Questa funzione aggiunge sovraccarico della CPU di compressione/decompressione, consentendola a un sovraccarico pagato Cloudflare Worker il piano è raccomandato.** | `false` | `true` |
| `ENABLE_RAW_MAIL_CHUNKS`        | Testo/JSON | No.       | Quando abilitata, la nuova posta il cui contenuto grezzo (o i dati gzip) supera 1,000,000 byte viene memorizzato in pezzi nei `raw_mail_chunks` tavolo, quindi non manca più D1Il limite di riga 2MB. **Questa modalità di archiviazione richiede la migrazione del database (`Admin -> Quick Setup -> Database -> Migrate Database` o `POST /admin/db_migration`); prima della migrazione, la posta viene memorizzata come prima anche quando abilitata.** Dopo aver spento, la nuova posta viene memorizzata nel vecchio modo e la posta in pezzi rimane leggibile | `false` | `true` |
| `CLEANUP_BATCH_SIZE`            | Numero    | No.       | Limite per eseguire operazioni di pulizia di indirizzi, posta elettronica integrata e indirizzo, gamma valida `1-5000` . I valori più piccoli riducono la pressione D1 a per-run; valori più grandi schiarino i backlog più velocemente | `3000` | `3000` |

> [!NOTE]
> I risultati dell'autenticazione seguono i loro standard: SPF `none` significa nessun dominio utilizzabile o record SPF è stato trovato, e SPF `neutral` deve essere trattato come `none`; DKIM `none` significa che il messaggio non è stato firmato, e DKIM `neutral` è anche trattato come non firmato; DMARC `none` non è stato trovato alcun criterio DMARC applicabile. I risultati non registrati e le versioni non supportate del metodo sono ignorati. `JUNK_MAIL_CHECK_LIST` tratta questi risultati come assenti, mentre `JUNK_MAIL_FORCE_PASS_LIST` richiede ancora un supporto esplicito `pass`
>
> `ENABLE_MAIL_GZIP` aggiunge il costo della CPU per la compressione gzip sulla scrittura e la decompressione sulla lettura. I lavoratori Free-tier sono più propensi a colpire i limiti della CPU, quindi un piano pagato è raccomandato prima di abilitarlo
>
> `Junk mail checking` e `attachment removal` richiedono una parsing e-mail, la CPU gratuita del livello è limitata, può causare un ampio timeout di parsing email
>
> Se si desidera una maggiore capacità di analisi e-mail
>
> Fare riferimento a [Configurare il lavoratore a utilizzare wasm per la parasing email](/it/guide/feature/mail_parser_wasm_worker)

## Webhook Variabili correlati {#webhook-related-variables}

| Nome variabile    | Tipologia      | Obbligatorio | Designazione                                       | Predefinito / Quando non impostato | Esempio            |
| ---------------- | --------- | -------- | ------------------------------------------------- | -------------------- | ------------------ |
| `ENABLE_WEBHOOK` | Testo/JSON | No.       | Se abilitare webhook                         | `false`              | `true`             |
| `FRONTEND_URL`   | Testo      | No.       | URL Frontend, utilizzato per l'invio di URL e-mail webhook | Vuoto                | `https://xxxx.xxx` |
| `BACKEND_URL`    | Testo      | No.       | URL di base di backend pubblico per link di allegati firmati | Vuoto; URL di allegati omessi | `https://temp-email-api.example.com` |

> [!NOTE]
> La funzionalità Webhook richiede la parsing e-mail, la CPU del livello libero è limitata, può causare un'ampia e-mail di parsing timeout
>
> Se si desidera una maggiore capacità di analisi e-mail
>
> Fare riferimento a [Configurare il lavoratore a utilizzare wasm per la parasing email](/it/guide/feature/mail_parser_wasm_worker)

## Variabili correlati all'utente {#user-related-variables}

| Nome variabile                         | Tipologia      | Obbligatorio | Designazione                                                                                          | Predefinito / Quando non impostato | Esempio   |
| ------------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `USER_DEFAULT_ROLE` | Testo | No. | Ruolo predefinito alla registrazione con verifica dell’email o al primo accesso tramite OAuth2. Non impostarlo su `ADMIN_USER_ROLE`. | Vuoto; nessun ruolo assegnato | `vip` |
| `ADMIN_USER_ROLE`                     | Testo      | No.       | Questo ruolo consente l’accesso alla console di amministrazione se il sistema degli account non è disattivato (`DISABLE_USER_SYSTEM`). | Vuoto; nessun ruolo garantisce l'accesso ad Admin | `admin` |
| `USER_ROLES`                          | JSON      | No.       | Elenco delle regole utente personalizzate; `role` è un nome personalizzato, mentre `vip` e `admin` sono solo esempi             | `[]`                 | Vedere di seguito |
| `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` | Testo/JSON | No.       | Disattivare la creazione di caselle di posta utente anonime; quando abilitato, gli utenti possono creare indirizzi solo dopo il login   | `false`              | `true`    |
| `NO_LIMIT_SEND_ROLE`                  | Testo      | No.       | Ruoli che possono inviare e-mail illimitate, ruoli multipli separati da virgole                             | Vuoto; tutti i ruoli utilizzano i controlli di bilancio | `vip,admin` |

> [!NOTE] Configurazione del ruolo utente USER_ROLES
>
> - I nomi dei ruoli sono definiti dal dispiegatore; `vip` e `admin` negli esempi non sono ruoli incorporati. `USER_DEFAULT_ROLE`, `ADMIN_USER_ROLE`e `NO_LIMIT_SEND_ROLE` fare riferimento a queste configurazioni con lo stesso nome di ruolo
> - Se `domains` è vuoto, `DEFAULT_DOMAINS` sarà utilizzato; se `DEFAULT_DOMAINS` è vuoto, torna a `DOMAINS`
> - Se il prefisso è nullo, il prefisso predefinito verrà utilizzato, se il prefisso è una stringa vuota, non verrà utilizzato alcun prefisso
>
> Quando si utilizza l'interfaccia utente, configurare `USER_ROLES` in questo formato: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`
>
> Quando si utilizza CLI , fare riferimento a `worker/wrangler.toml.template` e configurare `USER_ROLES` in questo formato: `[{ domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "vip", prefix = "vip" }, { domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "admin", prefix = "" }]`

## Web Variabili correlati {#web-related-variables}

| Nome variabile              | Tipologia        | Obbligatorio | Designazione                                                              | Predefinito / Quando non impostato | Esempio               |
| -------------------------- | ----------- | -------- | ------------------------------------------------------------------------ | -------------------- | --------------------- |
| `DEFAULT_LANG` | Testo | No | Lingua predefinita dei messaggi di errore del Worker: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` | Le API generali usano `en` come lingua di ripiego; Telegram usa `zh`. | `zh` |
| `TITLE`                    | Testo        | No.       | Titolo del sito web di frontend personalizzato, supporta HTML                        | Titolo localizzato incorporato | `Custom Title`    |
| `ANNOUNCEMENT`             | Testo        | No.       | Annuncio di pagina frontend personalizzato, supporta HTML                         | Vuoto; nascosto        | `Custom Announcement` |
| `ALWAYS_SHOW_ANNOUNCEMENT` | Testo/JSON   | No.       | Se mostrare sempre un annuncio anche quando invariato               | `false`              | `true`                |
| `COPYRIGHT`                | Testo        | No.       | Testo del piè di frontend personalizzato, supporta HTML                               | `Dream Hunter`       | `Custom Copyright`    |
| `ADMIN_CONTACT`            | Testo        | No.       | Informazioni di contatto di amministratore, può essere qualsiasi stringa                             | Vuoto; nascosto        | `xxx@gmail.com`       |
| `DISABLE_SHOW_GITHUB`      | Testo/JSON   | No.       | Nascondere globalmente il link GitHub                                            | `false`; visibile     | `true`                |
| `DISABLE_SHOW_GITHUB_FOR_USER` | Testo/JSON | No.     | Nascondi il link GitHub per gli utenti normali mantenendolo visibile agli utenti Admin | `false`; visibile | `true` |
| `STATUS_URL`               | Testo        | No.       | URL pagina di monitoraggio dello stato, mostra il pulsante del menu di stato quando configurato     | Vuoto; nascosto        | `https://status.example.com` |
| `CF_TURNSTILE_SITE_KEY`    | Testo/Segreto | No.       | Configurazione Turnstile CAPTCHA (per la creazione di nuovi indirizzi, codice di registrazione, ecc.) | Empty; controlli correlati disabilitati | `xxx` |
| `CF_TURNSTILE_SECRET_KEY`  | Testo/Segreto | No.       | Configurazione Turnstile CAPTCHA (per la creazione di nuovi indirizzi, codice di registrazione, ecc.) | Empty; controlli correlati disabilitati | `xxx` |
| `ENABLE_GLOBAL_TURNSTILE_CHECK` | Testo/JSON | No.   | Abilitare Turnstile CAPTCHA globale per tutti i moduli di login (Admin login, login utente, login password di indirizzo), richiede chiavi Turnstile sopra | `false` | `true` |

## Telegram Bot Variabili correlati {#telegram-bot-related-variables}

| Nome variabile        | Tipologia      | Obbligatorio | Designazione                                                                 | Predefinito / Quando non impostato | Esempio |
| -------------------- | --------- | -------- | --------------------------------------------------------------------------- | -------------------- | ------- |
| `TELEGRAM_WEBHOOK_SECRET` | Segreto | No | Verifica l’origine delle richieste webhook di Telegram. Lascia il valore non impostato per mantenere il comportamento delle configurazioni precedenti. Vedi [Telegram](./feature/telegram.md#webhook-authentication). | — | — |
| `TG_MAX_ADDRESS`     | Numero    | No.       | Numero massimo di caselle di posta che possono essere vincolate alla Telegram Bot           | `5`                  | `5`     |
| `TG_BOT_INFO`        | Testo      | No.       | Informazioni Bot predefinite possono ridurre la latenza webhook                              | Vuoto; interrogato a runtime | `{}` |
| `TG_ALLOW_USER_LANG` | Testo/JSON | No.       | Consenti agli utenti di passare il linguaggio tramite il comando `/lang`                          | `false`              | `true`  |
| `ENABLE_TG_PUSH_ATTACHMENT` | Testo/JSON | No. | Abilitare l'invio di allegati e-mail tramite Telegram push, 50MB per limite di file | `false` | `true` |

> [!NOTE]
> La funzionalità Telegram richiede la parsing e-mail, la CPU del livello libero è limitata, può causare un'ampia e-mail di parsing timeout
>
> Se si desidera una maggiore capacità di analisi e-mail
>
> Fare riferimento a [Configurare il lavoratore a utilizzare wasm per la parasing email](/it/guide/feature/mail_parser_wasm_worker)

## Inviare e-mail Variabili correlati {#email-forwarding-related-variables}

Amministrazioni o `SUBDOMAIN_FORWARD_ADDRESS_LIST` regole che indirizzano gli indirizzi sotto i domini elencati in `DOMAINS` Gli indirizzi sconosciuti seguono l'impostazione di risoluzione dei destinatari. Gli originali sono mantenuti per impostazione predefinita; abilitare “Eliminare originale dopo l'inoltro” in una regola per eliminare l'originale corrente alla fine dell'elaborazione della posta dopo la consegna di successo. `FORWARD_ADDRESS_LIST` solo inoltra ad indirizzi esterni attraverso Cloudflare e non utilizza la consegna della casella di posta interna. Non è richiesta alcuna migrazione del database.

| Nome variabile                     | Tipologia | Obbligatorio | Designazione                                                                              | Predefinito / Quando non impostato | Esempio   |
| --------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------- | -------------------- | --------- |
| `SUBDOMAIN_FORWARD_ADDRESS_LIST`  | JSON | No.       | Subdomain/rule configurazione di inoltro, supporta il filtraggio per dominio e sorgente regex  | `[]`; disabili       | Vedere di seguito |

> [!NOTE] Configurazione SUBDOMAIN_FORWARD_ADDRESS_LIST
>
> v1.2.0 ha aggiunto campi `sourcePatterns` e `sourceMatchMode` per il filtraggio tramite l'indirizzo del mittente regex:
>
> - `domains`: Elenco di dominio target, corrisponde a tutti i domini se vuoto
> - `forward`: Indirizzo di destinazione in avanti
> - `deleteOriginal`: Eliminare l'originale alla fine dell'elaborazione della posta dopo che questa regola ha successo (opzionale, predefinito `false`; auto-perwards e guasti non lo eliminano; i collegamenti di posta e di allegati originali cessano di funzionare dopo la cancellazione)
> - `sourcePatterns` : Elenco di origine regex (opzionale)
> - `sourceMatchMode`: Modalità match, `any` (match any, default) o `all` (match all)
> - `recipientPatterns` , `recipientMatchMode`: Elenco di regex opzionale e `any` (default) / `all` modalità di corrispondenza, utilizzando lo stesso comportamento dei filtri del mittente
>
> I filtri di dominio, mittente e destinatario devono essere tutti abbinati; i filtri vuoti sono ignorati. L'abbinamento di Regex è insensibile contro l'indirizzo di busta completo, non le intestazioni MIME. Ad esempio, i destinatari di percorsi `{"domains":["example.com"],"forward":"admin@example.com","recipientPatterns":["^[^@]*admin[^@]*@"]}` contenenti `admin` alla casella di posta interna di amministrazione.
>
> Il limite del modello di inoltro è di 200 caratteri. Evita espressioni regolari che richiedono un backtracking costoso; il limite di lunghezza da solo non impedisce ReDoS.
>
> ```toml
> SUBDOMAIN_FORWARD_ADDRESS_LIST = """
> [
>     {"domains":[""],"forward":"xxx1@xxx.com"},
>     {"domains":["subdomain-1.domain.com","subdomain-2.domain.com"],"forward":"xxx2@xxx.com"},
>     {"domains":["example.com"],"forward":"admin@xxx.com","sourcePatterns":[".*@github.com",".*@gitlab.com"],"sourceMatchMode":"any"}
> ]
> """
> ```

## Altre variabili {#other-variables}

| Nome variabile           | Tipologia      | Obbligatorio | Designazione                                                                                                                                                                                                                                                   | Predefinito / Quando non impostato | Esempio   |
| ----------------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `ENABLE_ANOTHER_WORKER` | Testo/JSON | No.       | Se consentire ad altri lavoratori di elaborare e-mail                                                                                                                                                                                                             | `false`              | `true`    |
| `ANOTHER_WORKER_LIST`   | JSON      | No.       | - Configurazione per altri lavoratori per elaborare e-mail; più lavoratori possono essere configurati <br/> - Filtra per parole chiave e chiama il limite Workermetodo 's (nome metodo predefinito è `rpcEmail`)<br/> - `keywords` è richiesto; altrimenti il Worker non viene attivato | `[]` | Vedere di seguito |

> [!NOTE]
> Esempio di configurazione `ANOTHER_WORKER_LIST`
>
> ```toml
> #ANOTHER_WORKER_LIST ="""
> #[
> #    {
> #        "binding":"AUTH_INBOX",
> #        "method":"rpcEmail",
> #        "keywords":[
> #            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
> #            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
> #        ]
> #    }
> #]
> # """
> ```
