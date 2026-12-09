# Configurare Subdomain Email {#configure-subdomain-email}

::: warning Nota
Si raccomanda di utilizzare e-mail di dominio principale per l'invio e le e-mail di subdominio solo per la ricezione.

Il canale di posta non è più supportato. Il riferimento qui sotto è limitato solo alla parte ricevente.
:::

Riferimento

- [Configurare Subdomain Email](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/164#issuecomment-2082612710)

## Crea indirizzi subdominiali di secondo livello casuali {#create-random-second-level-subdomain-addresses}

Se il routing di posta di dominio di base è già configurato, è anche possibile consentire agli utenti di creare casella di posta
indirizzi con un subdominio casuale di secondo livello generato automaticamente, ad esempio:

- Dominio di base: `abc.com`
- Indirizzo creato: `name@x7k2p9q1.abc.com`

Questo è utile per l'isolamento della casella di posta e ridurre i colpi ripetuti sullo stesso indirizzo.

Aggiungere queste variabili di lavoro:

```toml
RANDOM_SUBDOMAIN_DOMAINS = ["abc.com"]
RANDOM_SUBDOMAIN_LENGTH = 8
```

- `RANDOM_SUBDOMAIN_DOMAINS`: domini base che consentono sottodomini casuali o inseriti manualmente
- `RANDOM_SUBDOMAIN_LENGTH`: lunghezza della stringa casuale, gamma `1-63` , default `8`

Le API create-address generano solo un sottodominio casuale quando la richiesta passa esplicitamente
`enableRandomSubdomain: true` . Il frontend invia questo campo quando il "sottodominio casuale abilitato"
Se si chiama `/api/new_address` o `/admin/new_address` stesso, includerlo
il corpo di richiesta:

```json
{
  "name": "test",
  "domain": "abc.com",
  "enableRandomSubdomain": true
}
```

`domain` deve essere il dominio di base configurato in `RANDOM_SUBDOMAIN_DOMAINS` , come `abc.com` .
Se si desidera creare un indirizzo sotto un sottodominio specifico come `team.abc.com` , non passare
`enableRandomSubdomain: true`; utilizzare il flusso diretto-subdominio sotto invece.

Per domini di base in `RANDOM_SUBDOMAIN_DOMAINS`, le pagine web e admin offrono **Dominio normale**,
**Utilizzare il sottodominio casuale**e **Utilizzare il subdominio personalizzato** in modalità singola scelta. In modalità personalizzata,
entrare solo `team`; il frontend lo combina come `team.abc.com` .

> [!NOTE]
> Questa funzione aggiunge solo un sottodominio di secondo livello casuale quando la casella di posta è creata.
>
> Attualmente non c'è alcun backend switch che costringe globalmente sottodomini casuali; API chiama che fanno
> non passare `enableRandomSubdomain: true` non casualizzerà automaticamente.

> [!IMPORTANT] Per i sottodomini casuali è richiesto un record di wildcard MX DNS
> Il lavoratore genera solo indirizzi come `name@<random>.abc.com` — **se la posta in realtà
> arriva dipende interamente da DNS / Email Routing essere configurato per `*.abc.com`**e
> Cloudflare Email Routing fa **non lo so** propagare la configurazione base-dominio su sottodomini.
> Vedi Cloudflare's [Email Routing — Subdomains](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> documentazione.
>
> Ci sono due modi per rendere disponibile `*.abc.com`:
>
> 1. **DNS-solo jolly MX (più semplice intorno al lavoro)** — Nella tua DNScopia **ogni MX esistente
>    record su `abc.com`** per ospitare `*`, preservando ogni record **priorità e valore di destinazione**.
>    Questo rende `*.abc.com` risolutivo agli stessi obiettivi MX dell'apice, quindi la posta scorre nel
>    stesso Cloudflare Email Routing zona ed è raccolto dalla regola Catch-all apex che punti
>    al Worker . Non è necessaria alcuna azione extra Cloudflare -side.
> 2. **Cloudflare cruscotto "Add subdomain"** — Aggiungere il sottodominio specifico nel Routing Email
>    cruscotto e configurare la sua regola di routing DNS + Catch-all separatamente.
>    sottodominio specifico si aggiunge, quindi non è adatto per i sottodomini casuali arbitrari.
>
> Per caselle di posta sottodominie casuali, opzione **(1)** è il percorso consigliato. Senza di esso, il
> funzione subdominio casuale sembrerà lavorare nell'interfaccia utente, ma la posta in entrata non raggiungerà mai la
> Worker.
>
> Numero di riferimento: [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035)

## Lasciare API Specificare Altri sottodomini direttamente {#let-apis-specify-other-subdomains-directly}

Se un dominio di base non è in `RANDOM_SUBDOMAIN_DOMAINS` , ma i chiamanti API devono ancora creare
indirizzi come `team.abc.com` direttamente, abilitare:

```toml
ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH = true
```

Quando questo è abilitato, fino a quando `abc.com` è nell'elenco di base-domini consentito, il seguente
gli indirizzi possono essere creati tramite `/api/new_address` o `/admin/new_address`:

- `name@team.abc.com`
- `name@dev.team.abc.com`

> [!NOTE]
> Questo interruttore rilassa solo la validazione del dominio API, non cambia il frontend
> campo di applicazione del dominio o creare Cloudflare -side subdomini percorsi di posta per voi.
>
> Se il pannello di amministrazione ha già salvato un override una volta, è possibile passare di nuovo a **Seguire l'ambiente Variabile** per cancellare il override e tornare a inv comportamento di fallback.
