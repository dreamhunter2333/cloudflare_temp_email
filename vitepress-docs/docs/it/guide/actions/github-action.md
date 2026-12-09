# Distribuzione tramite GitHub Actions {#deploy-via-github-actions}

::: warning Avviso
Attualmente supporta solo la distribuzione Worker e Pages.
Se si verificano problemi, si prega di segnalarli via `GitHub Issues` . Grazie.

Il dominio `worker.dev` è inaccessibile in Cina, si prega di utilizzare un dominio personalizzato
:::

## Passi di distribuzione {#deployment-steps}

### Fork Repository e Azioni Attiva {#fork-repository-and-enable-actions}

- Fork questo repository su GitHub
- Aprire la pagina `Actions` del repository
- Trova `Deploy Backend` e fai clic su `enable workflow` per abilitare `workflow`
- Se hai bisogno di un frontend separato e di un backend di distribuzione che parla direttamente a Worker, trova `Deploy Frontend` e fai clic su `enable workflow` per abilitare `workflow`
- Se avete bisogno di distribuzione di pagine con funzioni di pagina che inoltrano richieste di backend, trovare `Deploy Frontend with page function` e fare clic su `enable workflow` per abilitare `workflow`

### Configurare i segreti {#configure-secrets}

Quindi vai alla pagina del repository `Settings` -> `Secrets and variables` -> `Actions` -> `Repository secrets`, e aggiungere il seguente `secrets`:

- `secrets` comune

   | Nome                    | Designazione                                                                                                            |
   | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
   | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare ID account, [Documentazione di riferimento](https://developers.cloudflare.com/workers/wrangler/ci-cd/#cloudflare-account-id) |
   | `CLOUDFLARE_API_TOKEN`  | Cloudflare API Token, [Documentazione di riferimento](https://developers.cloudflare.com/workers/wrangler/ci-cd/#api-token)           |
   | `UPSTREAM_SYNC_TOKEN`  | (Opzionale) Usato solo da `Upstream Sync`. Utilizzare un PAT finemente granulato solo per la forcella con `Contents: Read and write` e `Workflows: Read and write`; di default a `GITHUB_TOKEN` quando si apre. Vedi [configurazione di aggiornamento automatico](./auto-update.md) |

- Worker backend `secrets`

   | Nome                           | Designazione                                                                                                                                    |
   | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
   | `BACKEND_TOML`                 | File di configurazione di backend, [vedi qui](/it/guide/cli/worker.html#modify-wrangler-toml-configuration-file)                                      |
   | `DEBUG_MODE`                   | (Opzionale) Se abilitare la modalità di debug, impostata su `true` per abilitare. Per impostazione predefinita, i registri di distribuzione dei lavoratori non vengono emessi alla pagina GitHub Actions, consentendo che questo li emetterà |
   | `BACKEND_USE_MAIL_WASM_PARSER` | (Opzionale) Se usare WASM per analizzare le email, impostare a `true` per abilitare. Per le caratteristiche, fare riferimento a [Configurazione Worker da usare WASM Email Parser](/it/guide/feature/mail_parser_wasm_worker) |
   | `USE_WORKER_ASSETS`            | (Opzionale) Distribuisci Worker con attività di frontend, impostata su `true` per abilitare                                                                         |

Il flusso di lavoro backend consente a `BACKEND_USE_MAIL_WASM_PARSER` e `USE_WORKER_ASSETS` ogni volta che il segreto corrispondente non è vuoto.

- Pagine frontend `secrets`

   > [Attenzione!] Avviso
   > Se si sceglie di distribuire Worker con attività frontend, questi `secrets` non sono necessari

   | Nome               | Designazione                                                                                                                                                                      |
   | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `FRONTEND_ENV`     | File di configurazione Frontend utilizzato dal `Deploy Frontend` flusso di lavoro. Copiare il contenuto dal `frontend/.env.example` e modificarlo secondo [Variabili frontali](/it/guide/frontend-vars) |
   | `FRONTEND_NAME`    | Il nome del progetto che hai creato in Cloudflare Pages, può essere creato tramite [U.](https://temp-mail-docs.awsl.uk/en/guide/ui/pages.html) o [Linea di comando](https://temp-mail-docs.awsl.uk/en/guide/cli/pages.html) |
   | `FRONTEND_BRANCH`  | (Opzionale) Branch per la distribuzione delle pagine, può essere lasciato non configurato, predefinito a `production`                                                                                      |
   | `PAGE_TOML`        | (Opzionale) Usato solo da `Deploy Frontend with page function` Requisito durante l'utilizzo delle funzioni della pagina per inoltrare le richieste di backend. `pages/wrangler.toml` e modificare il `service` campo al tuo lavoratore backend nome in base alla situazione reale. Questo flusso di lavoro costruisce il frontend in modalità Pages e utilizza richieste dello stesso-origine, quindi non legge `FRONTEND_ENV` |
   | `TG_FRONTEND_NAME` | (Opzionale) Il nome del progetto che hai creato in Cloudflare Pages , stesso di `FRONTEND_NAME` . Riempilo se hai bisogno di funzionalità Telegram Mini App                                  |

Per `PAGE_TOML`, impostare il livello superiore `name` al tuo Cloudflare Pages nome e progetto `service` al tuo Worker Nome.

### Distribuzione {#deploy}

- Aprire la pagina `Actions` del repository
- Trova `Deploy Backend` e fai clic su `Run workflow` per selezionare un ramo e distribuire manualmente
- Se hai bisogno di un frontend separato e di un backend di distribuzione che parla direttamente a Worker, trova `Deploy Frontend` e fai clic su `Run workflow` per selezionare un ramo e distribuire manualmente
- Se avete bisogno di distribuzione di pagine con funzioni di pagina che inoltrano richieste di backend, trovare `Deploy Frontend with page function` e fare clic su `Run workflow` per distribuire manualmente

Prima di testare la posta in arrivo, impostare Email Routing e dirigere la regola catch-all per i dispiegati Worker. [Email Routing](../email-routing)

### Aggiornamento automatico con funzioni di pagina inoltro {#auto-update-with-page-functions-forwarding}

Se si desidera utilizzare `Upstream Sync` per aggiornamenti automatici e anche lasciare che Pages inoltrare richieste di backend attraverso le funzioni di pagina, utilizzare il flusso di lavoro `Deploy Frontend with page function` invece di `Deploy Frontend` .

- Abilitare `Upstream Sync` , `Deploy Backend` , e `Deploy Frontend with page function`
- Configurare il segreto del repository `PAGE_TOML` copiando il contenuto di `pages/wrangler.toml`
- Cambiare il campo `service` in `PAGE_TOML` al tuo nome di backend Worker
- Questo flusso di lavoro esegue `pnpm build:pages` , utilizza le richieste di frontend di origine stessa e non legge `FRONTEND_ENV`
- Dopo ogni `Upstream Sync` completato, `Deploy Frontend with page function` implementa automaticamente il frontend quando `PAGE_TOML` è configurato

## Come Configurare l'aggiornamento automatico {#how-to-configure-auto-update}

1. Aprire la pagina `Actions` del repository, trovare `Upstream Sync` e fare clic su `enable workflow` per abilitare `workflow`
2. Se `Upstream Sync` non riesce, vai alla homepage del repository e fai clic su `Sync` per sincronizzare manualmente

(Opzionale) Configurazione `UPSTREAM_SYNC_TOKEN` per sincronizzare automaticamente le modifiche del flusso di lavoro; altrimenti, il token predefinito è ancora utilizzato. [configurazione di aggiornamento automatico](./auto-update.md) per le autorizzazioni richieste e i passaggi di configurazione.
