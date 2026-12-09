# mail-parser-wasm-worker {#mail-parser-wasm-worker}

> [!NOTE]
> Se si utilizza webhook inoltro o telegramma bot per ricevere e-mail, ma il contenuto di e-mail è garbled o non può essere parsed, e si hanno requisiti più elevati per la parsing, è possibile utilizzare questa funzione.

## UI Deployment {#ui-deployment}

1. Scarica [operaio-con-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)

2. Torna indietro a `Overview`, trovare il lavoratore appena creato, fare clic `Edit Code`, eliminare i file originali, caricare `worker.js` e file con `wasm` estensione, click `Deploy`

    > [!NOTE]
    > Per caricare, fare clic su Explorer nel menu a sinistra,
    > Fare clic con il pulsante destro del mouse sulla finestra dell'elenco dei file e trovare `Upload` nel menu di scelta rapida,
    > Fare riferimento allo screenshot qui sotto
    >
    > Riferimento: [Questioni generali](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![lavoratori dipendenti](/ui_install/worker-2.png)
    ![carico del lavoratore](/ui_install/worker-upload.png)

## CLI Deployment {#cli-deployment}

### Modifica del codice {#modify-code}

Dalla radice del repository, applicare la stessa patch di parser utilizzata dal flusso di lavoro di rilascio.

```bash
git apply .github/config/mail-parser-wasm-worker.patch
```

Applicare la patch una volta per il checkout. Dalla radice del repository, eseguire il secondo blocco per installare dipendenze. Se l'installazione non riesce dopo che la patch riesce, eseguire solo il secondo blocco.

```bash
(
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
)
```

### Distribuzione {#deploy}

```bash
cd worker && pnpm run deploy
```
