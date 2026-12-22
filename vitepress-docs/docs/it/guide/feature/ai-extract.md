# Riconoscimento e-mail di AI {#ai-email-recognition}

> [!NOTE]
> Questa funzione è supportata dalla versione v1.1.0
>
> Questa caratteristica è ispirata da [Tutti i progetti](https://github.com/bestruirui/Alle/blob/62e74629ded0c7966c12d4e1c54f0bcc2e54f12c/src/lib/email/extract.ts#L54)

## Caratteristiche {#features}

La funzione di riconoscimento e-mail analizza automaticamente i contenuti e-mail in arrivo ed estrae informazioni importanti. Supporta due modalità reciprocamente esclusive:

| Modalità | Estratto | Privacy | Richiede |
| ---- | -------- | ------- | -------- |
| `local` (default) | **Codici di verifica** (auth_code) | Le regole integrate funzionano all'interno Worker; contenuto della posta **mai inviato a qualsiasi modello AI** | Niente, zero costo |
| `ai` | Codici di verifica, link acustici, link di servizio, link di abbonamento, altri link | Il contenuto di posta viene inviato al modello Workers AI nel tuo account Cloudflare | Rilegatura Workers AI |

Tipi riconosciuti in modalità `ai`:

- **Codice di verifica** (auth_code) - OTP, codice di sicurezza, codice di conferma, ecc.
- **Link di autenticazione** (auth_link) - Login, verifica, attiva, password reset link
- **Link di servizio** (service_link) GitHub, GitLab, notifiche di distribuzione e altri link correlati ai servizi
- **Abbonamento Link** (subscription_link) - Annulla iscrizione, gestisci i link di abbonamento
- **Altri link** (other_link) - Altri link preziosi

I risultati di estrazione vengono salvati automaticamente nel campo `metadata` nel database, il frontend può visualizzare direttamente i codici o i link di verifica estratti, e le spinte Telegram e i segnaposto webhook riutilizzano lo stesso risultato.

## Variabili di configurazione {#configuration-variables}

| Nome variabile              | Tipologia      | Designazione                                                                                                                      | Esempio                          |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `ENABLE_AI_EMAIL_EXTRACT`  | Testo/JSON | Se abilitare il riconoscimento e-mail (interruttore master, richiesto da entrambe le modalità)                                                        | `true`                           |
| `AI_EXTRACT_MODE`          | Testo      | Modalità di riconoscimento: `local` utilizza solo regole integrate, `ai` preferisce Workers AI . Predefiniti a `local` quando non viene impostato; qualsiasi altro valore registra un errore e riconoscimento skips | `local` |
| `AI_EXTRACT_MODEL`         | Testo      | `ai` solo modo. AI nome del modello, scegliere tra [modelli di supporto JSON modalità](https://developers.cloudflare.com/workers-ai/features/json-mode/#supported-models) | `@cf/meta/llama-3.1-8b-instruct-fast` |

> [!WARNING] Aggiornamento da versioni precedenti
> Le versioni più vecchie hanno usato automaticamente il riconoscimento AI ogni volta che un Workers AI era configurato il legame. Ora, quando `AI_EXTRACT_MODE` è unset, le regole locali vengono utilizzate per impostazione predefinita. Per continuare a utilizzare il riconoscimento AI, esplicitamente impostato `AI_EXTRACT_MODE = "ai"`.

Le due modalità si comportano come segue:

- La modalità `local` non chiama mai l'IA, anche se è configurato un legame Workers AI
- La modalità `ai` registra un riconoscimento errore e salti per quella posta quando manca il binding Workers AI o la chiamata del modello non passa alle regole locali.
- In modalità `ai`, una lista di indirizzi manca solo la chiamata Workers AI; le regole locali funzionano ancora per provare a estrarre i codici di verifica

## Modalità regola locale (locale) {#local-rule-mode-local}

- Estratto **codici di verifica** (`auth_code`) solo; i collegamenti non vengono estratti
- Dipendenza zero, costo zero, funziona localmente all'interno dello Worker; il contenuto della posta non lascia mai lo Worker
- Leggi sia il **soggetto** e il corpo, così i codici nel soggetto (ad es. `123456 is your verification code`) vengono estratti anche
- Supporta formati comuni in cinese, inglese, giapponese e coreano, più russo, spagnolo, portoghese, francese, tedesco, italiano, turco ed ebraico, ad esempio:
  - Parola chiave per primo: `验证码：123456`, `Apple ID代码为：724818`, `認証コードは 123456 です`, `인증번호 [123456]`, `Ваш код: 123456`
  - Codice primo: `123456 是您的验证码` , `116352（动态验证码）` , `G-123456 is your Google verification code` , `123456 est votre code de sécurité`
  - Parole tra parola chiave e codice: `Your OTP for payment of Rs 5000 is 482913`
- Supporta i codici con separatori, spazi, caratteri a larghezza zero o cifre a larghezza intera (ad es. `123-456`, `8 4 9 2 0 1`, `K9X-4B2`, `１２３４５６`); separatori e prefissi di lettere quali `G-` vengono rimossi dal risultato
- I codici alfabetici devono contenere una cifra; i codici di sola lettere (ad esempio `QGFDAE`) non sono riconosciuti, quindi le parole come `EXPIRED` non vengono mai prese come codici
- Rifiuta automaticamente anni e date `YYYYMMDD`, numeri più lunghi di 8 cifre (ad esempio numeri di telefono), decimali e importi, tempi, cifre all'interno URL e indirizzi e-mail, e promo / tracking / ordine / riferimento / codici voucher
- Senza una parola chiave esplicita, un numero è riconosciuto solo in una mail di verifica quando è **sulla sua linea** o subito dopo "usare / inserire /  ⁇ 金", così i numeri di ordine, le linee di calore e i codici di zip non vengono scambiati per i codici
- Il soggetto (fino ai suoi primi 1000 caratteri) e il corpo sono combinati, e solo i primi 20000 caratteri del testo combinato vengono analizzati, mantenendo il tempo della CPU prevedibile per le grandi mail

## Modalità AI (ai) {#ai-mode-ai}

Consigliamo `@cf/meta/llama-3.1-8b-instruct-fast` come modello predefinito perché supporta il JSON Modalità utilizzata da questa funzione, e Cloudflare dice: `-fast` le varianti resteranno attive. Il più economico `@cf/meta/llama-3.1-8b-instruct-fp8-fast` non è attualmente elencato come JSON Modello supportato in modalità, quindi non è raccomandato per questa funzione. Cloudflare's nuovo modello consigliato `@cf/zai-org/glm-4.7-flash` è adatto per scenari multilingui, ma conferma strutturato JSON supporto di output nel tuo account/regione prima di utilizzarlo per questa funzione. `@cf/meta/llama-3.1-8b-instruct` è stato deprecato da Cloudflare il 2026-05-30 e non è più raccomandato.

### Limite di lunghezza del contenuto {#content-length-limit}

Per evitare i limiti di token del modello AI, la lunghezza massima del contenuto di e-mail per l'elaborazione è **4000 caratteri**. Il contenuto e-mail superiore a questo limite sarà troncato prima dell'analisi dell'IA.

### Workers AI Binding {#workers-ai-binding}

Configurare il legame Workers AI in `wrangler.toml`:

Configurare `AI_EXTRACT_MODE` nella sezione `[vars]` esistente e mettere il legame AI nella sezione `[ai]` di alto livello.

```toml
[vars]
AI_EXTRACT_MODE = "ai"

[ai]
binding = "AI"
```

Oppure aggiungere nelle impostazioni Cloudflare Dashboard Worker:
- **Nome variabile**: `AI`
- **Tipologia**: Workers AI

## Indirizzo Lista delle Consulenze (Opzionale) {#address-allowlist-optional}

Per controllare i costi e l'utilizzo delle risorse, è possibile configurare una lista di indirizzi consentite nella console Admin **Impostazioni dell'estratto dell'intelligenza** pagina. Quando abilitato, solo gli indirizzi della casella di posta corrispondenti possono usare Workers AI estrazione del codice di verifica o del sito [summari e traduzioni su richiesta](#mail-processing), incluso quando il fornitore configurato è OpenAI o Claude. Le regole locali di verifica-codice non sono limitate; in `ai` modalità, gli indirizzi al di fuori della lista dei permessi cadono ancora alle regole locali.

### Configurazione {#configuration}

- **Elenco per disabili**: Workers AI estrazione può elaborare tutti gli indirizzi email
- **Abilitazione Abilitazione**: Workers AI è chiamato solo per gli indirizzi nella lista dei permessi; gli indirizzi al di fuori di esso saltano Workers AI e rientrare nell'estrazione del codice di verifica locale

### Formato della lista dei consenti {#allowlist-format}

Un indirizzo per linea, supportando wildcard `*` per abbinare qualsiasi personaggio:

- **Partita esatta**: `user@example.com` - Solo corrisponde a questa specifica email
- **Dominio Wildcard**: `*@example.com` - Corrisponde a tutte le email sotto dominio example.com
- **User Wildcard**: `admin*@example.com` - Corrisponde alle e-mail che iniziano con admin
- **Wildcard ovunque**: `*test*@example.com` - Corrispondenza e-mail contenenti test
- **Cartoline di selvaggina multiple**: `admin*@*.com` - Corrisponde alle email che iniziano con admin sotto qualsiasi dominio .com

### Esempio di configurazione {#configuration-example}

```text
user@example.com
*@mydomain.com
admin*@company.com
```

Questa configurazione chiamerà solo Workers AI per:
- `user@example.com` (incontro esatto)
- Tutte le email sotto `@mydomain.com` (ad esempio, `test@mydomain.com` , `admin@mydomain.com` )
- Tutte le email che iniziano con `admin` sotto `@company.com` (ad esempio, `admin@company.com` , `admin123@company.com` )

## Summari e traduzioni on-demand {#mail-processing}

Set Set `ENABLE_MAIL_PROCESSING = true` e configurare un valido `MAIL_PROCESSING_PROVIDER` per mostrare **Summarize** e **Traduttore** nelle azioni di posta elettronica. I riassunti possono essere respinti. La traduzione sostituisce il soggetto e il corpo del lettore. Il modello è chiesto di preservare HTML layout e link, ma i risultati possono variare. Selezionare **Mostra originale** Entrambi seguono la lingua dell'interfaccia per impostazione predefinita. Espandi **Mail AI Assistant** in fondo al **Impostazioni della casella di posta** aprire un messaggio non chiama mai il modello. I risultati non sono salvati, il messaggio originale è invariato e non è necessaria alcuna migrazione di database.

| Fornitore | Valore | Impostazione |
| --- | --- | --- |
| Workers AI | `workers-ai` | Bind `AI` alla Worker . Il modello predefinito è `@cf/meta/llama-3.1-8b-instruct-fast` . |
| OpenAI Chat Completions | `openai-chat` | Impostare `MAIL_PROCESSING_MODEL` e il segreto `MAIL_PROCESSING_API_KEY`. |
| OpenAI Responses | `openai-responses` | Impostare `MAIL_PROCESSING_MODEL` e il segreto `MAIL_PROCESSING_API_KEY`. |
| Claude Messages | `claude-messages` | Impostare `MAIL_PROCESSING_MODEL` e il segreto `MAIL_PROCESSING_API_KEY`. |

`ENABLE_MAIL_PROCESSING` controlla solo il servizio di riepilogo e traduzione dell'IA del sito. `ENABLE_AI_EMAIL_EXTRACT`. Per un fornitore esterno è possibile impostare facoltativamente `MAIL_PROCESSING_BASE_URL` a un HTTPS API prefisso, come `https://api.openai.com/v1`; Worker aggiunge il percorso specifico per il protocollo.

Opzionalmente impostare `MAIL_PROCESSING_SUMMARY_PROMPT` e `MAIL_PROCESSING_TRANSLATION_PROMPT` nella Worker per sostituire le istruzioni di stile predefinito di ogni azione. L'azione e la lingua di destinazione sono ancora dalla richiesta.

Per impostazione predefinita, il browser fornisce l'oggetto e il corpo. `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER = true` per avere Worker leggere e analizzare il messaggio originale dopo aver controllato la proprietà della casella di posta. Il modello riceve solo il contenuto necessario per l'azione, non il messaggio grezzo o allegati separati. HTML può includere link e contenuti in linea. Entrambe le modalità di utilizzo `MAIL_PROCESSING_MAX_INPUT_LENGTH` (24.000 caratteri per impostazione predefinita); si applicano ancora i limiti di contesto e di uscita del modello. Worker limitatore di velocità sulle distribuzioni pubbliche; le richieste AI non contano verso il limite IP giornaliero condiviso esistente.

Il modello del sito utilizza la lista dei permessi di indirizzo esistente sotto **Impostazioni dell'estratto dell'intelligenza**. Quando abilitato, solo le caselle di posta corrispondenti possono utilizzare il modello del sito; altrimenti è disponibile per tutte le caselle di posta. Configurare il modello del sito e le richieste nel Worker.

### Modelli configurati dal browser {#custom-mail-models}

Imposta `ENABLE_CUSTOM_MAIL_PROCESSING = true` per mostrare il modello personalizzato in **Impostazioni della casella → Assistente IA**. Le caselle autorizzate usano il modello del sito per impostazione predefinita. Il modello personalizzato salvato ha la precedenza per riassunti e traduzioni. Rimuovendolo si torna al modello del sito. L’opzione è disattivata per impostazione predefinita e funziona anche senza un modello del sito. Se il Worker non può verificare l’accesso al modello del sito, i modelli personalizzati restano disattivati fino alla prossima verifica riuscita. La lista di indirizzi autorizzati e l’estrazione automatica dei codici restano invariate.

Seleziona **Configurare il modello**, scegliere OpenAI Chat Completions, OpenAI Responses, o Claude Messages, e inserire un HTTPS API URL di base (incluso il prefisso della versione se richiesto), un nome del modello e un dedicato API chiave. Il profilo viene salvato per casella di posta in questo browser; la chiave viene mantenuta solo nella sessione della scheda. Utilizzare un provider affidabile ed evitare chiavi primarie di lunga durata.

Per impostazione predefinita, fare clic **Summarize** o **Traduttore** L'accesso diretto richiede al fornitore di consentire l'origine di questo sito e le intestazioni di richiesta del protocollo (CORS). HTML traduzione utilizza il lettore esistente e chiede al modello di conservare link e layout; il risultato dipende dal modello.

Il proxy lato server richiede HTTPS ma non necessita di altri flag di compatibilità. Le richieste nella stessa zona Cloudflare seguono le regole di instradamento del Worker e possono raggiungere direttamente il server di origine.

Inserisci il nome host HTTPS pubblico del modello. Il proxy non accetta indirizzi IP né nomi host locali. Il browser verifica l’URL e la disponibilità del proxy tramite `GET /api/mails/custom-model?baseUrl=...` prima di inviare il contenuto del messaggio e la chiave API a `POST /api/mails/:mail_id/custom-model`. Il Worker verifica l’URL e l’appartenenza del messaggio alla casella, non segue i reindirizzamenti e non salva il contenuto o la chiave, nemmeno nella cache o nei log. Se il proxy non è disponibile, disattivalo e salva per connetterti direttamente. Il passaggio non è automatico.

## Controllo IA della posta in uscita {#send-review}

Il Worker ferma i messaggi sospetti di phishing, impersonificazione, frode o spam prima della consegna, senza canali alternativi né addebiti. Sono esclusi i messaggi degli amministratori e i codici di sistema.

Il fornitore riceve i nomi visualizzati, l’oggetto e il corpo. Il controllo include il testo HTML nascosto che rimane dopo la rimozione delle immagini. Il testo nelle immagini SVG viene rimosso insieme alle immagini. Clef segnala punteggi ≥ 0,8. Anche errori, timeout della richiesta al modello (15 s), limiti di frequenza o un input JSON di oltre 24.000 caratteri impediscono l’invio.

Il controllo riguarda gli invii degli utenti ed esclude le risposte automatiche. Il Worker rimuove le immagini HTML e conserva i link prima di verificare la lunghezza. Rifiuta i messaggi senza testo né link e consegna quelli approvati senza modifiche. Gli errori temporanei restituiscono HTTP 503 (SMTP 451).

[`AI_SEND_REVIEW_*`](../worker-vars) · `workers-ai` (`AI`) · `openai-chat` · `openai-responses` · `claude-messages`

Lascia invariata la modalità di estrazione della posta in arrivo (`AI_EXTRACT_MODE`). Aggiungi queste variabili alla sezione `[vars]` esistente di `wrangler.toml`.

```toml
ENABLE_AI_SEND_REVIEW = true
AI_SEND_REVIEW_PROVIDER = "workers-ai"
AI_SEND_REVIEW_MODEL = "@cf/cloudflare/clef-flash"
```

Per Workers AI, riutilizza il binding denominato `AI`. Se manca, aggiungi questa sezione `[ai]` separata al livello principale.

```toml
[ai]
binding = "AI"
```
