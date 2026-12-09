# FAQ {#faq}

> [!NOTE] Nota
> Se non trovi una soluzione qui, per favore cerca o chieda in `Github Issues` , o chiedi nel gruppo Telegram.

## Generale {#general}

| Fascicolo                                                  | Soluzione                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Inviare e-mail agli indirizzi di inoltro autenticati utilizzando Cloudflare Workers | Utilizzare lo API di CF per l'invio, supporta solo gli indirizzi destinatari legati a CF, cioè, gli indirizzi di destinazione di inoltro CF EMAIL |
| Collegamento di più domini                               | Ogni dominio deve configurare l'inoltro di posta elettronica al lavoratore                                         |
| Subdomain non può ricevere email                         | Verificare le impostazioni del subdominio fisso e casuale in [Email Routing](./email-routing). Catch-all è disponibile sul dominio apex. |
| La ricezione di una casella di posta precedentemente utilizzata mostra che l'indirizzo già esiste | L'indirizzo può essere stato ricreato o vincolato da un altro utente dopo la sua scadenza o non è stato rimbalzato, quindi un utente normale non può reclamarlo direttamente. Se hai accesso amministratore, trova l'indirizzo nell'elenco degli indirizzi di amministrazione, ottieni le credenziali di indirizzo e poi lo leghi all'utente di destinazione di nuovo |

## Worker Correlato {#worker-related}

| Fascicolo                                                              | Soluzione                                                                    |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Uncaught Error: No such module "path". imported from "worker.js"` | [Riferimento](/it/guide/ui/worker)                                            |
| `No such module "node:stream". imported from "worker.js"`          | [Riferimento](/it/guide/ui/worker)                                            |
| `Subdomain cannot send emails`                                     | [Riferimento](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515) |
| `Failed to send verify code: No balance`                           | Impostare e-mail illimitate nella console di amministrazione o aumentare la quota nella pagina di autorizzazione di invio |
| `GitHub OAuth unable to get email` / `[400]: Failed to get user email from OAuth2 provider` | Il GitHub modello legge il `email` campo da `https://api.github.com/user`. Se il GitHub account nasconde la sua email pubblica, questo campo è `null`. Selezionare una `Public email` nel GitHub profilo, o cambiamento `User Info URL` a `https://api.github.com/user/emails`, `User Email Key` a `$[?(@.primary==true)].email`e `Scope` a `user:email` |
| `Cannot read properties of undefined (reading 'map')` durante l'inizializzazione della pagina | Prima verifica se `/open_api/settings` è il ritorno di dati validi. In un diretto Worker dispiegamento, questo di solito significa Worker le variabili non sono state configurate correttamente, quindi verificate JSON-format variabili come `DOMAINS` e `ADMIN_PASSWORDS`. Se questo accade in una distribuzione Pagine perché le richieste stanno andando all'indirizzo di backend sbagliato, continuare con la sezione di risoluzione problemi Pagine sotto |
| Worker backend si apre come `OK` , ma ogni richiesta di frontend mostra `Network Error` | Prima aprire il frontend in una finestra incognito per escludere un vecchio pacchetto di frontend cache. Quindi assicurarsi che le modalità di sicurezza Cloudflare come Under Attack, Bot Fight, o Managed Challenge non vengano applicate al dominio API; quelle sfide del browser bloccano le richieste XHR/ API e la superficie come `Network Error` |
| La posta si ferma all'arrivo, eliminando alcune mail, e i log Worker mostrano `D1_ERROR: Exceeded maximum DB size` | Il database D1 ha raggiunto il suo limite di dimensione per-database e non può più scrivere `raw_mails` . Eliminare vecchie mail, abilitare la pulizia automatica nella console di amministrazione, e assicurarsi che Worker ha un programma `Settings -> Trigger Events -> Cron Triggers`; altrimenti le impostazioni di pulizia di amministrazione non verranno eseguite automaticamente |

## Pagine correlate {#pages-related}

| Fascicolo           | Soluzione                                                  |
| --------------- | --------------------------------------------------------- |
| `Network Error` | Prima di usare la modalità incognito o la cache chiara del browser e la cache DNS; poi ispezionare l'URL della richiesta non riuscita, il codice di stato e il corpo di risposta nel pannello di rete DevTools del browser |
| La distribuzione delle pagine mostra il `map` errore, o API richieste come `/admin/users` / `/admin/new_address` ritorno `405 Method Not Allowed` | Questo è di solito causato da un indirizzo di backend di frontend errato. `VITE_API_BASE`, l'URL inserito quando si genera la zip nella guida dell'interfaccia utente, o `FRONTEND_ENV`: per la distribuzione di frontend/backend separata che parla direttamente Worker, dovrebbe essere il backend Worker API URL root, inizia con `https://`, e non hanno alcuna traccia `/`; se usi `PAGE_TOML` per eseguire il backup delle richieste tramite Funzioni di pagina, `VITE_API_BASE` può essere lasciato vuoto per utilizzare richieste di inizio dello stesso. [Pagine Divulgazione Frontend](/it/guide/ui/pages) |
| Aggiornamento della pagina o visita direttamente `/admin`, `/user` restituisce 404 | Controllare se il caricamento contiene un livello superiore `404.html`. Pagine torna a `index.html` se non riesce a trovare un bene o un file personalizzato 404 per il percorso. [Pagine di distribuzione frontend](./ui/pages) |
| La richiesta è `Network Error` e la richiesta è `/open_api/admin_login` | Controlla che il backend API URL root utilizzato quando si genera la zip frontend è il Worker dominio, non il dominio Pages; non deve includere `/admin`, `/api`, o un sentiero `/`. Anche confermare la risposta non è una Cloudflare Pagina della sfida di sicurezza |

## Inviare e-mail correlati {#email-sending-related}

| Fascicolo           | Soluzione                                                  |
| --------------- | --------------------------------------------------------- |
| Impostare `DEFAULT_SEND_BALANCE` ma ancora ottenere `No balance` | Aggiornare la pagina delle impostazioni o provare a inviare di nuovo prima. Quando `DEFAULT_SEND_BALANCE > 0`, il sistema solo auto-initializza la quota di default per gli indirizzi che hanno **No. `address_sender` filare ancora**; righe esistenti — compreso il patrimonio `balance = 0 && enabled = 0` righe, righe disabilitate da admin e righe modificate da admin — non sono mai modificate dal runtime e devono essere ripristinate manualmente da un amministratore (accentuabile + saldo impostato). In alternativa, aggiungere l'indirizzo alla "No Limit Send Address List" nella console di amministrazione, o configurare `NO_LIMIT_SEND_ROLE` |
| Errore: `Please enable resend or smtp for this domain` | È necessario configurare `RESEND_TOKEN` o `SMTP_CONFIG` prima. Vedi [Configurare l'invio di email](/it/guide/config-send-mail) |
| `SMTP_CONFIG` configurato ma l'invio non funziona | Assicurarsi che il JSON chiave è **il proprio dominio di invio** (e.g. `your-domain.com`), non l'esempio `awsl.uk`. Vedi [Configurare l'invio di email](/it/guide/config-send-mail#send-emails-using-smtp) |

## Client di posta collegato {#mail-client-related}

| Fascicolo           | Soluzione                                                  |
| --------------- | --------------------------------------------------------- |
| Set `ENABLE_ADDRESS_PASSWORD` ma Foxmail/Outlook non può effettuare il login | `ENABLE_ADDRESS_PASSWORD` abilita solo il web "indirizzo password login" API. Lo fa. **N.** fornire standard IMAP/SMTP Per utilizzare i client di posta, è necessario distribuire il [SMTP/IMAP Servizio proxy](/it/guide/feature/config-smtp-proxy) |

## Telegram Bot {#telegram-bot}

| Fascicolo                                                                      | Soluzione                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Telgram Bot failed to get email: 400: Bad Request:BUTTON_URL_INVALID`    | tg mini app URL è errato, dovrebbe essere l'URL delle pagine          |
| `Telegram bot bind error: bind adress count reach the limit`               | È necessario impostare la variabile di lavoro `TG_MAX_ADDRESS`                   |

## Azioni Github {#github-actions}

| Fascicolo                                                      | Soluzione                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Upstream Sync` segnala `workflow scope or permission to merge` | Il token non ha il permesso di sincronizzare i file del flusso di lavoro. Configure `UPSTREAM_SYNC_TOKEN` con `Contents: Read and write` e `Workflows: Read and write` per la tua forchetta; vedi [configurazione di aggiornamento automatico](/it/guide/actions/auto-update). In alternativa, utilizzare `Sync fork` sulla homepage del repository per sincronizzare manualmente |
| Dopo la distribuzione Github Action, CF mostra sempre ramo di anteprima | Vai alle impostazioni delle pagine CF per confermare che il ramo frontend corrisponde al ramo di distribuzione frontend di Github Action |
| Utilizzare l'aggiornamento automatico GitHub Actions durante l'inoltro delle richieste di backend attraverso le funzioni di pagina | Abilitare il `Deploy Frontend with page function` flusso di lavoro e configurare il `PAGE_TOML` segreto. `pages/wrangler.toml` in `PAGE_TOML`, poi cambia `service` al tuo Worker nome backend. Questo flusso di lavoro utilizza richieste di inizio e non ha bisogno `FRONTEND_ENV` |
