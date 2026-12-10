# Come configurare l'aggiornamento automatico per la distribuzione GitHub Actions {#how-to-configure-auto-update-for-github-actions-deployment}

::: warning Avviso
Se si verificano problemi, si prega di segnalarli via `GitHub Issues` . Grazie.
L'aggiornamento automatico non esegue i file SQL per il database D1. Quando lo schema del database cambia, è necessario eseguirli manualmente.
:::

1. Aprire la pagina `Actions` del repository, trovare `Upstream Sync` e fare clic su `enable workflow` per abilitare `workflow`
2. (Opzionale) Per sincronizzare automaticamente i commit che cambiano `.github/workflows/*`, creare un gettone di accesso personale finemente prezioso per la forcella con `Contents: Read and write` e `Workflows: Read and write`. Aggiungilo come un segreto di repository chiamato `UPSTREAM_SYNC_TOKEN` sotto la tua forchetta `Settings → Secrets and variables → Actions`. Non mettere il token nei file di configurazione o impegnarlo nel repository.
3. Quando si disattiva, il flusso di lavoro utilizza il default `GITHUB_TOKEN` e richieste esplicite `contents: write` per sincronizzare gli impegni ordinari. Se si riferisce `workflow scope or permission to merge`, il token non può sincronizzare i cambiamenti del flusso di lavoro. Configure `UPSTREAM_SYNC_TOKEN` come descritto sopra, o utilizzare `Sync fork` sulla homepage del repository per sincronizzare manualmente.
4. È possibile personalizzare l'intervallo di aggiornamento modificando il `schedule` configurazione in `Upstream Sync`, fare riferimento al [espressioni cron](https://crontab.guru/)

Se si utilizza `Sync fork` su GitHub , eseguire manualmente il backend e i flussi di lavoro di distribuzione del frontend applicabili in seguito.
