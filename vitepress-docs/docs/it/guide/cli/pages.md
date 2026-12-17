# Cloudflare Pages Fronte {#cloudflare-pages-frontend}

Puoi anche provare [l’interfaccia Miuix a tre riquadri](../miuix_frontend) creata dalla community.

> [Attenzione!] Avviso
> Scegli uno dei seguenti metodi

Eseguire sia il metodo di distribuzione Pages dalla root del repository.

## Distribuisci Worker con le risorse di frontend {#deploy-worker-with-frontend-assets}

Per il Worker metodo di attività, iniziare con il completo [Worker guida di distribuzione](./worker), incluso il frontnd opzionale build. Continua attraverso il suo passaggio di distribuzione dal `worker` directory.

## Distribuzione separata Frontend e Backend {#separate-frontend-and-backend-deployment}

> [!NOTE] SPA
> Pagine serve la radice `index.html` per percorsi non ineguagliati come `/admin` quando non esiste un'attività corrispondente o una pagina personalizzata 404. `404.html` disabilita quel ribasso. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

Per il ramo `production`, immettere `production` .

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

Modificare il file `.env.prod`.

Cambia `VITE_API_BASE` alla `worker` `url` creata nella fase precedente. Non aggiungere `/` alla fine.

Per esempio: `VITE_API_BASE=https://xxx.xxx.workers.dev`

Imposta `VITE_DEFAULT_LANG` per scegliere la lingua predefinita del frontend. Codici supportati: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. Se il valore manca o non è valido, si usa `zh`.

Per esempio: `VITE_DEFAULT_LANG=en`

Vedi [Variabili frontali](/it/guide/frontend-vars) per altre impostazioni.

```bash
pnpm build --emptyOutDir
# The first deployment will prompt you to create a project, for production branch enter production
pnpm run deploy
```

Dopo l'implementazione, è possibile vedere il progetto nella console Cloudflare. È possibile configurare un dominio personalizzato per `pages` .

![pagine](/readme_assets/pages.png)

## Richieste di backend in avanti attraverso le funzioni di pagina {#forward-backend-requests-through-page-functions}

Le richieste di inoltro dalle funzioni di pagina al backend del lavoratore possono ottenere tempi di risposta più rapidi.

Per il ramo `production`, immettere `production` .

In `pages/wrangler.toml`, imposta `name` sul nome del progetto Pages di destinazione e `service` sotto `[[services]]` sul nome del Worker distribuito.

Per impostare la lingua predefinita, aggiungere `VITE_DEFAULT_LANG=en` a `frontend/.env.pages.local`. Le richieste dello stesso indirizzo non richiedono `VITE_API_BASE`) visto il regolamento (CEE) n. [Variabili frontali](/it/guide/frontend-vars) per altre impostazioni.

```bash
cd frontend
pnpm install
# If you want to enable Cloudflare Zero Trust, you need to use pnpm build:pages:nopwa to disable caching
pnpm build:pages
cd ../pages
pnpm run deploy
```
