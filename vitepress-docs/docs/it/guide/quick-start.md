# Guida rapida {#quick-start}

## Distribuire con un agente IA {#deploy-with-an-ai-agent}

Copia questa richiesta nel tuo agente IA:

```text
Aiutami a distribuire dreamhunter2333/cloudflare_temp_email seguendo la guida ufficiale:
https://temp-mail-docs.awsl.uk/it/guide/quick-start
Prima conferma il mio account Cloudflare, il dominio di posta e se si tratta di una nuova installazione o di un aggiornamento.
Mostrami il piano e le risorse da modificare, poi attendi la mia conferma prima di procedere. Non esporre segreti nella chat o nei commit Git.
Dopo la distribuzione, verifica frontend e backend e inviami i loro URL.
```

## Prima di iniziare {#before-you-begin}

> [!IMPORTANT] È necessario un dominio
> Il progetto usa Cloudflare Email Routing per ricevere email. **Prima di distribuire il servizio serve un dominio.**
> Attiva Cloudflare Email Routing e aggiungi i record DNS richiesti. Dopo aver distribuito il Worker, inoltra la posta al Worker. Vedi [Routing delle email](./email-routing) per configurare il dominio principale o i sottodomini.
> Vedi [Cloudflare Email Routing](/it/guide/email-routing) per la configurazione completa.

Ti servono una connessione a Internet e un account Cloudflare. Apri la [dashboard di Cloudflare](https://dash.cloudflare.com/).

Si prega di scegliere uno dei tre metodi di distribuzione qui sotto:

- [Distribuzione tramite riga di comando](/it/guide/cli/pre-requisite)
- [Distribuisci tramite interfaccia utente](/it/guide/ui/d1)
- [Distribuisci con GitHub Actions](/it/guide/actions/pre-requisite)

### È inoltre possibile fare riferimento a tutorial dettagliati forniti dalla comunità {#you-can-also-refer-to-detailed-tutorials-provided-by-the-community}

- [⁇ Tutorial ⁇ Beginner-Friendly Guida alla costruzione del proprio Cloudflare Temporary Email (Email principale)](https://linux.do/t/topic/316819/1)

## Processo di aggiornamento {#upgrade-process}

In primo luogo, confermare la versione corrente, quindi visitare il [Pagina di rilascio](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) e [Pagina di CHANGELOG](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md) per trovare la tua versione attuale.

> [!WARNING] Avvertenza
> Prestare attenzione a `Breaking Changes` che richiedono `database SQL execution` o `configuration changes` .

Si noti che `Breaking Changes` richiede `database SQL execution` o `configuration changes` , mentre altri aggiornamenti di funzionalità possono essere configurati come necessario.

Controlla le modifiche di tutte le release comprese tra la versione installata e quella di destinazione. Poi segui la guida `CLI` o `UI` per ridistribuire `worker` e `pages` sugli stessi progetti.

L'aggiornamento non significa modificare il vecchio codice già in esecuzione nella console Cloudflare. Significa ridipingere i nuovi artefatti della versione sull'implementazione Worker e Pages:

- Se si utilizza l'implementazione UI, scaricare l'ultima versione `worker.js` e `frontend.zip` , quindi caricarli nuovamente utilizzando lo stesso metodo di distribuzione.
- Se si utilizza GitHub Actions , sincronizzare la forcella prima e eseguire il flusso di lavoro corrispondente.
- Se il changelog elenca le modifiche del database, eseguire l'aggiornamento in `Admin -> Quick Setup -> Database` , o eseguire il corrispondente SQL secondo la guida D1.
- Se il frontend mostra ancora un vecchio errore dopo l'aggiornamento, prova in una finestra incognito o una cache chiara del browser in modo da smettere di caricare i vecchi asset frontend.

### Distribuzione da riga di comando {#cli-deployment}

- [Aggiornamento D1 via Linea di Comando](/it/guide/cli/d1)
- [Distribuzione Worker via Linea di Comando](/it/guide/cli/worker)
- [Pagine di distribuzione tramite riga di comando](/it/guide/cli/pages)

### Distribuzione dalla dashboard {#ui-deployment}

- [Aggiornamento D1 tramite Interfaccia utente](/it/guide/ui/d1)
- [Distribuzione Worker tramite Interfaccia utente](/it/guide/ui/worker)
- [Distribuire Pages tramite il pannello di controllo](/it/guide/ui/pages)

### Distribuzione con GitHub Actions {#github-actions-deployment}

- [Come configurare l'aggiornamento automatico con Github Actions](/it/guide/actions/auto-update)
