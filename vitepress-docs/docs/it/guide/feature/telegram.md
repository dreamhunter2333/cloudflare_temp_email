# Configurare Telegram Bot {#configure-telegram-bot}

Prova qui: [@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning Nota
Il certificato di dominio `worker.dev` predefinito per il lavoratore non è supportato da Telegram . Si prega di utilizzare un dominio personalizzato quando si configura Telegram Bot .
:::

> [!NOTE]
> Se si desidera utilizzare Telegram Bot , si prega di legare `KV` prima
>
> Se non hai bisogno di Telegram Bot, puoi saltare questo passaggio
>
> Se vuoi Telegram per avere più capacità di parsing e-mail, fare riferimento a [Configurare il lavoratore a utilizzare wasm per la parasing email](./mail_parser_wasm_worker)

## Configurazione Telegram Bot {#telegram-bot-configuration}

Si prega di creare prima un Telegram Bot , ottenere il `token` , quindi eseguire il seguente comando per aggiungere il `token` ai segreti

> [!NOTE]
> Se lo trovate fastidioso, potete anche metterlo in testo normale sotto `[vars]` in `wrangler.toml` , ma questo non è raccomandato

Se sei stato distribuito tramite UI, puoi aggiungerlo sotto `Variables and Secrets` nell'interfaccia UI Cloudflare

```bash
# Switch to worker directory
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### autenticazione Webhook {#webhook-authentication}

Salva un valore dedicato come segreto `TELEGRAM_WEBHOOK_SECRET` nel Worker. Usa da 1 a 256 caratteri tra lettere ASCII (`A–Z`, `a–z`), cifre, trattino basso (`_`) e trattino (`-`). Va bene un valore casuale di 32 byte codificato in formato esadecimale. Per un nuovo bot, imposta il segreto prima di scegliere **Inizializza**.

I bot esistenti continuano a funzionare senza un segreto. Per attivare la verifica, imposta il segreto nel Worker e scegli di nuovo **Inizializza**. In alternativa, registra lo stesso URL con `setWebhook` e lo stesso `secret_token` prima di impostare il segreto nel Worker. Non impostare `drop_pending_updates` se vuoi conservare gli aggiornamenti in sospeso. Durante il passaggio, le consegne con un segreto mancante o diverso possono ricevere `401`. Telegram ritenta e conserva gli aggiornamenti non consegnati per un massimo di 24 ore.

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## Bot {#bot}

- È possibile impostare utenti whitelist
- Fare clic su `Initialize` per completare la configurazione.
- Fare clic su `View Status` per controllare lo stato di configurazione corrente.

![telegramma](/feature/telegram.png)

## Interruttore di lingua {#language-switching}

> [!NOTE]
> Questa funzione è disponibile da v1.2.0

Usa `/lang <codice>` per scegliere la lingua. Codici supportati: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`.

### Abilitare la commutazione della lingua {#enable-language-switching}

È necessario configurare `TG_ALLOW_USER_LANG = true` nelle variabili di lavoro per abilitare questa funzione.

### Utilizzo {#usage}

- `/lang zh` - Passare in cinese
- `/lang en` - Passare in inglese
- `/lang` - Visualizza l'impostazione della lingua corrente

Le preferenze linguistiche vengono salvate a KV , e ogni utente può impostare la propria preferenza in modo indipendente.

## Per-User Mail Push {#per-user-mail-push}

Telegram Bot Supporti **notifiche push per utente**. Dopo che un utente lega un indirizzo, le e-mail ricevute in quell'indirizzo vengono automaticamente inviate all'utente corrispondente.

### Flusso di lavoro dell'utente {#user-workflow}

1. Trova il tuo Bot distribuito in Telegram
2. Utilizzare `/new [name@domain]` per creare un nuovo indirizzo o `/bind <credential>` per legare un indirizzo esistente
3. Una volta vincolato, lo farai. **ricevere automaticamente le notifiche push** quando l'indirizzo riceve la posta
4. Utilizzare `/address` per visualizzare gli indirizzi legati
5. Utilizzare `/unbind <address>` per annullare un indirizzo

> [!TIP]
> Ogni utente può legare fino agli indirizzi `TG_MAX_ADDRESS` (default 5)

### Spinta globale {#global-push}

Gli amministratori possono abilitare **spinta della posta globale** nel pannello di amministrazione sotto `Settings` -> `Telegram`, spingendo tutte le email ad un elenco specificato di Telegram ID utente.

- `enableGlobalMailPush`: Abilitare la spinta globale
- `globalMailPushList`: Elenco degli ID utente Telegram per ricevere la spinta globale

> [!NOTE]
> Se un indirizzo è legato a un utente che è anche nella lista di spinte globale, riceveranno due notifiche.

### Spinta di aggancio {#attachment-push}

> [!NOTE]
> Questa funzione è disponibile da v1.5.0

Imposta `ENABLE_TG_PUSH_ATTACHMENT = true` per inviare gli allegati in gruppi multimediali su Telegram. Ogni gruppo deve contenere almeno due file: un singolo allegato o l’ultimo gruppo con un solo file non viene inviato.

- Limite di dimensione del file singolo è 50MB (limite Telegram Bot API), gli allegati oversize sono saltati
- Gli allegati multipli vengono inviati in lotti tramite `sendMediaGroup`, fino a 6 per lotto
- Il primo allegato include il mittente e il soggetto come captazione

## Mini App {#mini-app}

Può essere implementato tramite riga di comando o interfaccia UI

### UI Deployment {#ui-deployment}

[EN · Cloudflare Pages](/it/guide/ui/pages)

> [!NOTE]
> Scarica la zip da qui, [telegram-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip)
>
> Modificare il file index-xxx.js nella zip, dove xx è una stringa casuale
>
> Cerca `https://temp-email-api.xxx.xxx` , sostituiscilo con il tuo dominio operaio, quindi dispiega il nuovo file zip

### Distribuzione della linea di comando {#command-line-deployment}

```bash
cd frontend
pnpm install
```

Creare `.env.prod` in `frontend` da `.env.example` sul primo implementazione.

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

Modificare `.env.prod` prima della costruzione. Impostare `VITE_IS_TELEGRAM=true` e sostituire l'esempio `VITE_API_BASE` con l'URL HTTPS di Worker distribuito senza uno slash trailing.

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

Sostituire `YOUR_TELEGRAM_PAGES_PROJECT` con il nome del progetto Pages riservato alla Mini App. Impostare il ramo di produzione del progetto Mini App Pages dedicato a `production`. Entrambi i comandi di distribuzione sotto lo scopo di tale ramo.

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> Utenti di Windows: la variabile di ambiente `VITE_IS_TELEGRAM=true` in npm non funziona su Windows.
> Si prega di impostare `VITE_IS_TELEGRAM=true` nel file `.env.prod` manualmente, quindi utilizzare il comando di build regolare invece:
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- Dopo l'implementazione, si prega di compilare l'URL del web nella pagina `Settings` -> `Telegram Mini App` `Telegram Mini App URL` nel backend dell'amministratore.
- Si prega di eseguire `/setmenubutton` in `@BotFather` , quindi inserire il tuo indirizzo web per impostare il pulsante `Open App` nell'angolo in basso a sinistra.
- Si prega di eseguire `/newapp` in `@BotFather` per creare una nuova app e registrare la mini app.
