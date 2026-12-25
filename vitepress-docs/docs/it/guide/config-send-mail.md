
# Configurare l'invio di email {#configure-email-sending}

Per inviare la posta da questo progetto, configurare almeno uno dei seguenti metodi: i metodi possono coesistere; il sistema seleziona un canale per ogni richiesta utilizzando la priorità nella sezione successiva.

| Metodo | Il meglio per | Configurazione richiesta | Caratteristiche |
|--------|----------|------------------------|-----------------|
| Cloudflare `send_email` | Distribuzioni già utilizzando Cloudflare Email Service che vogliono meno dipendenze di terze parti | `SEND_MAIL` binding e un dominio mittente a bordo di Email Service; un non-empty `SEND_MAIL_DOMAINS` limita i domini del mittente solo per il canale di fallback | Integrazione diretta Worker; invio arbitrario-ricevitore richiede i lavoratori pagati |
| Resend API | Adottare rapidamente un servizio di invio gestito | `RESEND_TOKEN` o `RESEND_TOKEN_<DOMAIN>` , più un dominio di invio verificato in Resend | Configurazione semplice; quote e restrizioni dipendono dal piano Resend |
| SMTP | Servizi SMTP esistenti o autogestire l'infrastruttura di invio | `SMTP_CONFIG` | La maggior parte personalizzabile; mantieni il servizio, le credenziali e la connettività |

::: tip Raccomandazioni
Utilizzare Cloudflare `send_email` vincolante come canale di invio predefinito. Sui lavoratori pagati, legare `SEND_MAIL` e a bordo del dominio del mittente al servizio e-mail, quindi i domini del mittente autorizzati possono inviare a qualsiasi indirizzo esterno direttamente. Con Email Routing solo, è possibile inviare gratuitamente solo agli indirizzi di destinazione verificati nell'account.

I lavoratori pagati includono 3.000 messaggi/mese, quindi $0.35 per 1.000 messaggi.
:::

## Inviare la priorità del canale {#send-channel-priority}

Ciascuno `/api/send_mail` richiesta corrisponde ai canali in ordine; **il primo colpo invia**:

| Ordinanza | Condizione | Canale | Deduci l'equilibrio |
|-------|-----------|---------|----------------|
| 1 | `SEND_MAIL` legato **E** destinatario in `verifiedAddressList` | Cloudflare binding (modalità completa) | No se la consegna diretta riesce |
| 2 | Set `RESEND_TOKEN` o `RESEND_TOKEN_<DOMAIN>` | Resend API | Sì. |
| 3 | `SMTP_CONFIG` ha voce per il dominio corrente | lavoratore-mailer SMTP | Sì. |
| 4 | `SEND_MAIL` dominio bound e sender consentito da `SEND_MAIL_DOMAINS` , o l'elenco è unset/empty (none di quanto sopra) | **Cloudflare vincolanti (ricommandati primari)** | Sì. |
| — | Nessuna delle suddette | Potenziamenti | — |

> [!NOTE]
> Imposta il segreto Worker `SEND_MAIL_FALLBACK_PROVIDERS` con un array JSON ordinato, per esempio `[{"provider":"resend","resendToken":"re_..."},{"provider":"smtp","smtpConfig":{"example.com":{"host":"smtp.example.com","port":465,"secure":true,"authType":["plain","login"],"credentials":{"username":"...","password":"..."}}}}]`. Ogni voce usa un token Resend dedicato o la configurazione SMTP per dominio nel formato di `SMTP_CONFIG`. Se l’invio fallisce, si prova la voce successiva fino al primo successo. Un timeout dopo l’accettazione può causare una doppia consegna. Per gli invii di riserva riusciti valgono le normali regole di addebito.
>
> Aggiungi `"domains":["example.com"]` a una voce Resend di riserva per richiedere una corrispondenza esatta del dominio del mittente, ignorando maiuscole, minuscole e spazi iniziali e finali. Senza `domains` sono ammessi tutti i domini. Con `[]` la voce viene saltata.
>
> Nelle impostazioni utente dell’amministrazione, conserva il mittente principale e aggiungi gli indirizzi nell’ordine desiderato in **Mittenti di verifica di riserva**. Usa un dominio di invio configurato per ciascun indirizzo. Ogni tentativo usa lo stesso codice di verifica. Chi ha accesso alla posta inviata della casella utilizzata può leggere il codice. Le email di verifica del sistema rientrano nel limite globale senza scalare il saldo dell’indirizzo mittente.

## Utilizzando Cloudflare `send_email` Binding (ricomposto) {#using-the-cloudflare-send-email-binding-recommended}

Disponibile solo durante la distribuzione tramite CLI . Aggiungi a `wrangler.toml`:

```toml
# Send emails via the Cloudflare send_email binding
send_email = [
   { name = "SEND_MAIL" },
]
```

> [Attenzione!] Importante
> Il nome vincolante deve essere `SEND_MAIL` — diverso dall'esempio ufficiale Cloudflare di `SEND_EMAIL`.

Dopo i seguenti passaggi, è possibile inviare direttamente a qualsiasi indirizzo esterno:

1. A bordo del dominio del mittente nel servizio e-mail nel Dashboard Cloudflare (l'invio arbitrario-recipiente richiede i lavoratori pagati)
2. Aggiungere il legame `send_email` mostrato sopra a `wrangler.toml`
3. Distribuire la Worker

Imposta `SEND_MAIL_DOMAINS` su un array JSON valido, ad esempio `["example.com"]`, per limitare il canale di riserva ai soli domini elencati. Un valore assente, un array vuoto o un JSON non valido non pongono restrizioni. Non usare un valore non racchiuso in un array come `example.com`.

## Inviare e-mail utilizzando Resend {#send-emails-using-resend}

Registrati a `https://resend.com/domains` e aggiungi i record DNS secondo le istruzioni.

> [!WARNING] Stato del proxy di record DNS su Cloudflare
> Resend verifica del dominio CNAME record **deve essere impostato su DNS- Solo** (gray cloud) in
> i record di Cloudflare DNS. I record corretti (orange cloud) impediranno a Resend di
> completando la verifica, e un singolo tentativo fallito può richiedere diverse ore prima
> Retry diventa disponibile. Vedi [#515](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515).

Se il tuo provider DNS applica automaticamente la zona per registrare i nomi, inserire il nome relativo alla zona. Ad esempio, utilizzare `a` nella zona `b.example.com` per un record chiamato `a.b.example.com` . Dopo aver aggiunto un record MX, verificare il nome pubblicato:

```bash
nslookup -qt="mx" a.b.example.com 1.1.1.1
```

Creare una `api key` nella pagina `API KEYS`.

Quindi eseguire il seguente comando per aggiungere `RESEND_TOKEN` ai segreti:

> [!NOTE]
> Se trovate questo fastidioso, potete anche metterlo direttamente nel testo normale sotto `[vars]` in `wrangler.toml` , ma questo non è raccomandato

Se si è implementato attraverso l'interfaccia UI, è possibile aggiungerlo sotto `Variables and Secrets` nell'interfaccia UI Cloudflare.

```bash
# Switch to worker directory
cd worker
wrangler secret put RESEND_TOKEN
```

Se si dispone di domini multipli con diversi `api keys` , è possibile aggiungere più segreti in `wrangler.toml` , chiamato `RESEND_TOKEN_` + `<UPPERCASE DOMAIN WITH . REPLACED BY _>` , ad esempio:

```bash
wrangler secret put RESEND_TOKEN_XXX_COM
wrangler secret put RESEND_TOKEN_DREAMHUNTER2333_XYZ
```

## Inviare e-mail utilizzando SMTP {#send-emails-using-smtp}

Il formato di `SMTP_CONFIG` è il seguente. **La chiave deve essere il proprio dominio di invio**e il valore è il SMTP configurazione.

Per SMTP dettagli del formato di configurazione, fare riferimento a [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

> [Attenzione!] Importante
> Il JSON chiave (ad es. `your-domain.com` nell'esempio seguente) deve essere sostituito con **il tuo dominio** — il dominio configurato nel tuo `DOMAINS` variabile.
> Questo è uno degli errori di configurazione più comuni. Non copiare direttamente il dominio di esempio.

```json
{
    "your-domain.com": {
        "host": "smtp.example.com",
        "port": 465,
        "secure": true,
        "authType": [
            "plain",
            "login"
        ],
        "credentials": {
            "username": "your-smtp-username",
            "password": "your-smtp-password"
        }
    }
}
```

**Riferimento sul campo:**

| Campo di applicazione | Designazione |
|-------|-------------|
| chiave (ad esempio `your-domain.com`) | Il dominio di invio deve corrispondere a un dominio configurato in `DOMAINS` |
| `host` | Indirizzo del server SMTP, ad esempio `smtp.mailgun.org` , `smtp.gmail.com` , o il server SMTP auto-hosted |
| `port` | Porta SMTP, tipicamente `465` (SSL) o `587` (STARTTLS) |
| `secure` | Impostare su `true` per la porta 465, `false` per la porta 587 |
| `authType` | Metodo di autenticazione, tipicamente `["plain", "login"]` |
| `credentials.username` | Nome utente di login del server SMTP |
| `credentials.password` | password di login del server SMTP |

Se avete **domini multipli** utilizzando diversi SMTP servizi, aggiungere più chiavi nello stesso JSON:

```json
{
    "domain-a.com": {
        "host": "smtp.mailgun.org",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@domain-a.com", "password": "xxx" }
    },
    "domain-b.com": {
        "host": "smtp.gmail.com",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@gmail.com", "password": "app-password" }
    }
}
```

Quindi eseguire il seguente comando per aggiungere `SMTP_CONFIG` ai segreti:

> [!NOTE]
> Se trovate questo fastidioso, potete anche metterlo direttamente nel testo normale sotto `[vars]` in `wrangler.toml` , ma questo non è raccomandato

Se si è implementato attraverso l'interfaccia UI, è possibile aggiungerlo sotto `Variables and Secrets` nell'interfaccia UI Cloudflare.

```bash
# Switch to worker directory
cd worker
wrangler secret put SMTP_CONFIG
```

## Account utente, caselle di posta, indirizzi e-mail, e inviare autorizzazioni {#user-accounts-mailboxes-email-addresses-and-send-permission}

Questi concetti sono correlati, ma identificano oggetti diversi:

| Concezione | Designazione |
|---------|-------------|
| Account utente | Segnali al centro dell'utente e può collegare e gestire più caselle di posta. L'email dell'account non è automaticamente un indirizzo di invio o di ricezione |
| Mailbox | L'oggetto rivolto all'utente che contiene una casella di posta in arrivo, una posta inviata, una capacità di invio e impostazioni della casella di posta |
| Indirizzo email | Il valore concreto che identifica una casella di posta, come `name@example.com` . La casella di posta corrente viene autenticata dal suo indirizzo JWT |
| Inviare il permesso e l'equilibrio | Registri delle emissioni e dell'equilibrio `address_sender` sono gestiti in modo indipendente **per indirizzo email**; ruoli utente configurati da `NO_LIMIT_SEND_ROLE` può bypassare i controlli di bilanciamento dell'indirizzo |

Gli indirizzi e-mail multipli legati allo stesso account utente non condividono quindi il permesso di invio o l'equilibrio.

1. Passare alla casella di posta che deve inviare la posta
2. Aprire il **Invia la mail** pagina
3. Fare clic su **Richiesta di accesso**

La richiesta riguarda solo l'indirizzo selezionato in quel momento. Dopo aver effettuato il passaggio ad un altro indirizzo, controlla il proprio saldo e richiedi il permesso separatamente, se necessario.

## Invia Meccanismo di equilibrio {#send-balance-mechanism}

Un indirizzo e-mail ha bisogno di un proprio equilibrio di invio per inviare e-mail. Il meccanismo di equilibrio funziona come segue:

D1 `v0.0.14` · `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE = true` · `DEFAULT_SEND_BALANCE = 5`

Con queste impostazioni, una casella collegata riceve 5 crediti una sola volta se non esiste alcun record di autorizzazione all’invio. Anche una richiesta in sospeso blocca l’accredito. Gli accrediti automatici risultano verificati e le richieste manuali restano in sospeso. Eliminando la casella si conserva il record esistente come revocato, si disabilita l’invio e si azzera il saldo. Dopo la ricreazione è possibile richiedere una nuova verifica con saldo zero. Solo un amministratore può ripristinare il diritto ai crediti iniziali eliminando il record.

1. **Auto-initialize Predefinito Quota**Quando `DEFAULT_SEND_BALANCE > 0`, il sistema inizializza automaticamente la quota di default quando l'utente apre la pagina di invio o chiama la mail di invio API per la prima volta
2. **Richiesta manuale**: Se `DEFAULT_SEND_BALANCE = 0`, passare all'indirizzo email di destinazione nel frontend e fare clic **Richiesta di accesso** per creare un record di accesso in attesa per l'indirizzo corrente
3. **Invio illimitato**: I seguenti metodi possono bypassare i controlli di bilancio:
   - Aggiungi l'indirizzo alla "No Limit Send Address List" nella console di amministrazione
   - Configurare la variabile di ambiente `NO_LIMIT_SEND_ROLE` per specificare ruoli che possono inviare senza limiti

> [!NOTE]
> Il codice aggiunge crediti alla casella di destinazione. Una casella idonea senza record riceve prima i crediti iniziali. Se l’eliminazione ha revocato un record esistente, dopo la ricreazione si attivano solo i crediti riscattati. Solo un amministratore può riattivare una casella disabilitata manualmente.
>
> La consegna diretta tramite il canale di compatibilità conta ai fini dei limiti senza consumare saldo. Per i mittenti soggetti a verifica del saldo, gli invii riusciti tramite i livelli da 2 a 4 o un canale di riserva consumano saldo.
>
> I limiti di invio sono applicabili **Tutto** inviare canali, tra cui admin inviare endpoints.
>
> Le finestre giornaliere e mensili sono calcolate in **UTC**.
>
> L'implementazione del limite attuale è una **protezione morbida**. È adatto per il controllo delle quote di routine, ma non deve essere trattato come un rigoroso cancello di costo duro sotto errori di database o alta convalutazione.

## Inviare Email agli indirizzi di inoltro autenticati su Cloudflare {#send-emails-to-authenticated-forwarding-addresses-on-cloudflare}

Tipico caso d'uso: domini non a bordo o utenti liberi lavoratori.

In questa modalità di compatibilità, la posta viene inviata tramite `SEND_MAIL` vincolante solo quando il destinatario è nell'amministratore `Verified Address List` .
