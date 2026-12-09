# Indietro di Cloudflare Workers {#cloudflare-workers-backend}

> [Attenzione!] Nota
> Il dominio `worker.dev` non è accessibile in Cina, si prega di utilizzare un dominio personalizzato.

1. Clic `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![creare un lavoratore](/ui_install/worker_home.png)

2. Selezionare `Worker` , fare clic su `Create Worker` , modificare il nome e quindi fare clic su `Deploy`

    ![lavoratore autonomo](/ui_install/worker-1.png)
    ![lavoratori dipendenti](/ui_install/worker-2.png)

3. Torna a `Workers & Pages` , trova la Worker che hai appena creato, fai clic su `Settings` -> `Runtime` , e controlla la data di compatibilità.

    ![tempo di lavoro](/ui_install/worker-runtime.png)

    > [!NOTE]
    > Per una data di compatibilità di `2026-08-04` o più tardi, Cloudflare abilitazioni Node.js compatibilità per impostazione predefinita, quindi non è necessario aggiungere `nodejs_compat` manualmente. Se un esistente Worker utilizza una data di compatibilità precedente, aggiornare la data dopo il test o continuare ad aggiungere `nodejs_compat` manualmente. Le configurazioni esistenti non devono rimuovere la bandiera.
    >
    > Con una data di compatibilità precedente e nessuna bandiera, gli errori comuni includono `No such module "path"` e `No such module "node:stream"`, e il frontend può solo mostrare `Network Error`. Vedi [Cloudflare Node.js compatibilità](https://developers.cloudflare.com/workers/runtime-apis/nodejs/).

4. Scarica [worker.js](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker.js)

5. Torna a `Overview` , trova il lavoratore appena creato, fai clic su `Edit Code` , cancella il file originale, carica `worker.js` , e fai clic su `Deploy`

    > [!NOTE]
    > Per caricare, fare clic su Explorer nel menu a sinistra,
    > quindi fare clic con il pulsante destro del mouse nella finestra dell'elenco dei file e trovare `Upload` nel menu di scelta rapida,
    > Non creare manualmente un percorso come `\worker.js` nell'editor. Se il salvataggio non viene eseguito con `No file system handle registered (\worker.js)` , torna all'elenco dei file Explorer, fai clic con il pulsante destro del mouse su upload root `worker.js` , quindi fai clic su `Deploy` .
    >
    > Riferimento: [Questioni generali](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![lavoratore autonomo](/ui_install/worker-3.png)

    ![carico del lavoratore](/ui_install/worker-upload.png)

6. Fare clic su `Settings` -> `Variables and Secrets` , aggiungere variabili come mostrato nell'immagine

    ![lavoratore dipendente-var](/ui_install/worker-var.png)

    > [!NOTE] Nota
    > Per una configurazione più variabile, vedere [Worker Documentazione Variabili](/it/guide/worker-vars)
    >
    > Nota che le citazioni più esterne non sono necessarie per le variabili di formato di stringa
    >
    > Per `USER_ROLES` , si prega di configurare in questo formato: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`

    Elenco variabile consigliato

    | Nome variabile              | Tipologia        | Designazione                                                            | Esempio                              |
    | -------------------------- | ----------- | ---------------------------------------------------------------------- | ------------------------------------ |
    | `PREFIX`                   | Testo        | Prefisso predefinito per nuovi nomi di posta elettronica, può essere omesso se non è necessario prefisso | `tmp`                                |
    | `DOMAINS`                  | JSON        | Tutti i domini per email temporanea, supporta più domini             | `["awsl.uk", "dreamhunter2333.xyz"]` |
    | `JWT_SECRET`               | Testo/Segreto | Segreto per la generazione di JWT, JWT viene utilizzato per il login e l'autenticazione    | `xxx`                                |
    | `ADMIN_PASSWORDS`          | JSON        | password console di amministrazione, accesso console non consentito se non configurato   | `["123", "456"]`                     |
    | `ENABLE_USER_CREATE_EMAIL` | Testo/JSON   | Se consentire agli utenti di creare e-mail, non consentiti se non configurati | `true`                               |
    | `ENABLE_USER_DELETE_EMAIL` | Testo/JSON   | Se consentire agli utenti di eliminare le e-mail, non consentito se non configurato | `true`                               |

    Generare un `JWT_SECRET` casuale con `openssl rand -hex 32` . Utilizzare il proprio `ADMIN_PASSWORDS` se si abilita l'accesso password di amministrazione.

7. Fare clic su `Settings` -> `Bindings`, click `Add Binding`, inserire il nome come mostrato, selezionare il D1 database appena creato, e fare clic `Add Binding`

    > [!NOTE] Importante
    > Notare che il nome di legame per `D1 Database` qui deve essere `DB` in maiuscolo. Se il legame viene chiamato `db`, `DATABASE`o qualsiasi altra cosa, `/open_api/settings` e `/admin/*` fallirà; i sintomi comuni di frontend sono i `map` errore di inizializzazione o `Network Error`.

    ![legazioni di lavoratori](/ui_install/worker-bindings.png)

    ![operaio d1-1](/ui_install/worker-d1-1.png)

    ![lavoratore dipendente-d1-2](/ui_install/worker-d1-2.png)

8. Fare clic su `Settings` -> `Triggers` , qui è possibile aggiungere il proprio dominio, o è possibile utilizzare il dominio `*.workers.dev` generato automaticamente.

    > [!NOTE]
    > Aprire la `worker` `url` , se visualizza `OK` , l'implementazione ha successo
    >
    > Aprire `/health_check` , se visualizza `OK` , l'implementazione ha successo
    >
    > Aprire `/open_api/settings`; se restituisce JSON , il punto finale delle impostazioni pubbliche richiesto dal frontend sta funzionando.

    ![lavoratore autonomo](/ui_install/worker-3.png)

9. Se si desidera abilitare la funzione di registrazione dell'utente e la necessità di inviare la verifica e-mail, è necessario creare una cache `KV`.

    > [!NOTE] Importante
    > Se si desidera abilitare la funzione di registrazione dell'utente e la necessità di inviare la verifica e-mail, è necessario creare una cache `KV`.
    >
    > Si noti che il nome di binding per `KV` qui deve essere `KV`

    Fare clic su `Storage & Databases` -> `KV` -> `Create Namespace` , come mostrato nell'immagine, fare clic su `Create Namespace`

    ![operaio-kv](/ui_install/worker-kv.png)

    ![operaio-kv-0](/ui_install/worker-kv-0.png)

    Quindi fare clic `Settings` -> `Bindings`, click `Add Binding`, inserire il nome come mostrato, selezionare il KV hai appena creato, e clicca `Add Binding`

    ![legazioni di lavoratori](/ui_install/worker-bindings.png)

    ![operaio-kv-1](/ui_install/worker-kv-1.png)

    ![operaio-kv-2](/ui_install/worker-kv-2.png)

10. Configurazione Telegram Bot

    > [!NOTE]
    > Se non hai bisogno di Telegram Bot, puoi saltare questo passaggio

    Si prega di creare prima una Telegram Bot# Poi prendi il tuo nome # `token`, aggiungere il `token` a `Variables and Secrets`, nome variabile: `TELEGRAM_BOT_TOKEN`

11. Se si desidera utilizzare l'attività pianificata per pulire le e-mail nella pagina di amministrazione, è necessario aggiungere un'attività pianificata in `Settings` -> `Trigger Events` -> `Cron Triggers` .

    > [!NOTE]
    > Selezionare l'espressione `cron`, inserire `0 0 * * *` (questa espressione significa correre ogni giorno a mezzanotte), fare clic su `Add` per aggiungere.
    >
    > È necessario aggiungere un Cron Trigger in modo che l'evento Worker `scheduled` funziona effettivamente. Quando D1 raggiunge il suo limite di dimensione, scrive fallire con `D1_ERROR: Exceeded maximum DB size` , le nuove mail non possono essere memorizzate, e il sintomo è "la posta si ferma di nuovo in arrivo; il lavoro di alcune mail lo rende.

Prima di testare la posta in arrivo, impostare Email Routing e dirigere la regola catch-all per i dispiegati Worker. [Email Routing](../email-routing)
