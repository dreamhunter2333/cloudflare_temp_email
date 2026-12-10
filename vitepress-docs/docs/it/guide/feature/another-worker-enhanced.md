# Miglioramento tramite un altro Worker {#enhancement-via-another-worker}

> La funzionalità principale dell'email temporanea è la gestione delle e-mail. Altri lavoratori possono migliorare la funzionalità e-mail temporanea, ad esempio, l'AI di auth-inbox può parse i codici di verifica o i link di attivazione
> Questa funzione attiva solo altri lavoratori ed esegue dopo webhook
> [!NOTE]
> Se si desidera utilizzare il miglioramento del lavoratore, si prega di creare un lavoratore che può essere chiamato via RPC in anticipo, dettagli qui sotto
> Riferimenti:
> - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
> - https://developers.cloudflare.com/workers/runtime-apis/rpc/
> - progetto auth-inbox: https://github.com/TooonyChen/AuthInbox

## Creare un altro Worker (utilizzando il codice di verifica AI auth-inbox per esempio) {#create-another-worker-using-auth-inbox-ai-verification-code-parsing-as-an-example}

### Trasformare Worker per estendere WorkerEntrypoint {#transform-worker-to-extend-workerentrypoint}

Un semplice codice operaio che funge da callee che fornisce chiamate di metodo RPC è il seguente (il metodo rpcEmail è un esempio)
(Utilizzando il progetto già modificato https://github.com/oneisall8955/AuthInbox-fork)

file src/ index.ts
```js
import { WorkerEntrypoint } from "cloudflare:workers";

interface Env {
    DB: D1Database;
    // ...
}

export default class extends WorkerEntrypoint<Env> {
    async fetch(request: Request): Promise<Response> {
        console.log("Original fetch interface parameter is request,env,ctx");
        console.log("After modifying to WorkerEntrypoint style, there's only one parameter request, getting environment variables and context has slight changes");
        // Environment variable and context changes see:
        // https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/#bindings-env
        // https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/#lifecycle-methods-ctx
        const env: Env = this.env;
        const ctx: ExecutionContext = this.ctx;
        console.log("Subsequent logic remains unchanged");
        return new Response('ok', { status: 200 });
    }

    // Main functionality
    async email(message: ForwardableEmailMessage): Promise<void> {
        console.log("Original fetch interface parameter is message,env,ctx");
        console.log("After modifying to WorkerEntrypoint style, there's only one parameter message, getting environment variables and context is the same as fetch method");
        const env: Env = this.env;
        const ctx: ExecutionContext = this.ctx;
        console.log("After receiving email routing request, subsequent logic remains unchanged");
    }

    // Expose RPC interface to handle email requests from other workers
    async rpcEmail(requestBody: string): Promise<void> {
        console.log(`Received request from another worker (temporary email service cloudflare_temp_email), request body: ${requestBody}`);
        // requestBody is in JSON format, sent by temporary email service, format as follows
        // type RPCEmailMessage = {
        //     from: string | undefined | null,
        //     to: string | undefined | null,
        //     rawEmail: string | undefined | null,
        //     headers: Record<string, string>,
        // }
        // ... todo ...
    }
}
```

### Distribuisci un altro Worker {#deploy-another-worker}

Dopo la modifica, o utilizzando auth-inbox come esempio, dispiegare su Cloudflare Worker . Vedere https://github.com/TooonyChen/AuthInbox, o utilizzare il progetto già modificato https://github.com/oneisall8955/AuthInbox-fork

## Configurare il servizio di posta elettronica temporaneo per utilizzare il potenziamento Worker specificato {#configure-temporary-email-service-to-use-specified-worker-enhancement}

## Servizio Bind {#bind-service}

### Configurazione tramite wrangler.toml {#configure-via-wrangler-toml}

```toml
[[services]]
binding = "AUTH_INBOX"
service = "auth-inbox"
```

Qui `binding = "AUTH_INBOX"` può essere personalizzato a qualsiasi stringa, `service = "auth-inbox"` è il nome del lavoratore dispiegato che fornisce le chiamate di interfaccia RPC.

### Configurazione dell'interfaccia utente {#user-interface-configuration}

In Impostazioni - Bindings, aggiungere binding, selezionare il servizio di binding.
Compilare il nome variabile con un nome personalizzato, può essere qualsiasi stringa, ad esempio `AUTH_INBOX` .
Selezionare il servizio creato nella fase precedente per il binding di servizio, ad esempio `auth-inbox` .

![altro lavoratore-enhanced-01.png](/feature/another-worker-enhanced-01.png)

![un altro lavoratore-enhanced-02.png](/feature/another-worker-enhanced-02.png)

## Configurazione variabile dell'ambiente {#environment-variable-configuration}

### Configurazione tramite wrangler.toml {#configure-via-wrangler-toml-1}

Aggiungi queste variabili alla tabella `[vars]` esistente in `wrangler.toml` .

```toml
ENABLE_ANOTHER_WORKER = true
ANOTHER_WORKER_LIST ="""
[
    {
        "binding":"AUTH_INBOX",
        "method":"rpcEmail",
        "keywords":[
            "验证码","驗證碼","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
        ]
    }
]
"""
```

Spiegazione variabile ambientale:
- ENABLE_ANOTHER_WORKER = true: Default is false, set to true per consentire ad altri lavoratori di elaborare e-mail
- ANOTHER_WORKER_LIST è un array JSON, ogni oggetto contiene 3 campi
    - vincolanti: *Obbligatorio, deve corrispondere al binding = "XXX" specificato nella sezione servizi*, nell'esempio è AUTH_INBOX
    - metodo: facoltativo, predefinito è rpcEmail, si riferisce a quale metodo RPC di questo lavoratore chiamare per l'elaborazione
    - parole chiave: Keyword array, case-insensibile. Usato per il filtraggio, se il *testo e-mail parsed* corrisponde a queste parole chiave, questo lavoratore viene attivato e il lavoratore `method` metodo è chiamato

### Configurazione dell'interfaccia utente {#user-interface-configuration-1}

In Impostazioni - Variabili ambientali, aggiungere variabili di ambiente
- `ENABLE_ANOTHER_WORKER = true`
- ANOTHER_WORKER_LIST è la stringa di array JSON menzionata sopra, nessuna ulteriore spiegazione necessaria, vedi sopra per la descrizione dettagliata
```json
[
    {
        "binding":"AUTH_INBOX",
        "method":"rpcEmail",
        "keywords":[
            "验证码","驗證碼","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
        ]
    }
]
```

![un altro lavoratore-enhanced-03.png](/feature/another-worker-enhanced-03.png)

## Testing {#testing}

Inviare una email alla casella di posta temporanea, osservare i registri del lavoratore, o controllare il codice di verifica sul pannello fornito da auth-inbox

![un altro lavoratore-enhanced-04.png](/feature/another-worker-enhanced-04.png)
