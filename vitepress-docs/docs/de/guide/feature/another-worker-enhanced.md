# Erweiterung über einen weiteren Worker {#enhancement-via-another-worker}

> Die Kernfunktion von temporären E-Mails ist die Verwaltung von E-Mails. Andere Mitarbeiter können die Funktionalität von temporären E-Mails erweitern – beispielsweise kann die AI des Auth-Inbox-Systems Verifizierungscodes oder Aktivierungslinks analysieren.
> Diese Funktion aktiviert nur andere Arbeitskräfte und wird nach dem Webhook ausgeführt.
> [!NOTE]
> Wenn Sie die Worker-Erweiterung verwenden möchten, erstellen Sie bitte einen Worker, der im Voraus über RPC aufgerufen werden kann. Details folgen unten.
> Referenzen:
> - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
> - https://developers.cloudflare.com/workers/runtime-apis/rpc/
> - Auth-Inbox-Projekt: https://github.com/TooonyChen/AuthInbox

## Einen weiteren Worker erstellen (als Beispiel: Verwendung der Verifizierungscode-Parsing von auth-inbox AI) {#create-another-worker-using-auth-inbox-ai-verification-code-parsing-as-an-example}

### Transformer Worker um Extensivierung von WorkerEntrypoint {#transform-worker-to-extend-workerentrypoint}

Ein einfacher Worker-Code, der als Callee fungiert, der RPC-Methodenaufrufe bereitstellt, ist wie folgt (die rpcEmail-Methode ist ein Beispiel).
(Verwendung des bereits angepasten Projekts https://github.com/oneisall8955/AuthInbox-fork)

src/index.ts Datei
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

### Weitere Worker deployen {#deploy-another-worker}

Nach der Anpassung – oder beispielsweise mit Auth-inbox – wird das Projekt auf Cloudflare Worker deployt. Siehe https://github.com/TooonyChen/AuthInbox, oder verwenden Sie das bereits angepaste Projekt: https://github.com/oneisall8955/AuthInbox-fork

## Konfigurieren des vorübergehenden E-Mail-Dienstes für die Verwendung der angegebenen Arbeitserweiterung {#configure-temporary-email-service-to-use-specified-worker-enhancement}

## Bind-Dienst {#bind-service}

### Konfigurieren über wrangler.toml {#configure-via-wrangler-toml}

```toml
[[services]]
binding = "AUTH_INBOX"
service = "auth-inbox"
```

Hier kann `binding = "AUTH_INBOX"` auf jede beliebige Zeichenkette angepasst werden, und `service = "auth-inbox"` ist der Name des ausgeführten Arbeiters, der die RPC-Interface-Aufrufe bereitstellt.

### Benutzerinterfacekonfiguration {#user-interface-configuration}

In Einstellungen – Bindings fügen Sie eine Bindung hinzu und wählen Sie den Bindungsdienst aus.
Füllen Sie den Variabennamen mit einem benutzerdefinierten Namen aus – es kann jeder String sein, z. B. `AUTH_INBOX`.
Wählen Sie den in der vorherigen Schritt erstellten Dienst für die Dienstbindung aus, z. B. `auth-inbox`.

![another-worker-enhanced-01.png](/feature/another-worker-enhanced-01.png)

![another-worker-enhanced-02.png](/feature/another-worker-enhanced-02.png)

## Umgebungsvariablen Konfiguration {#environment-variable-configuration}

### Konfigurieren über wrangler.toml {#configure-via-wrangler-toml-1}

Fügen Sie die Variablen in den vorhandenen Abschnitt `[vars]` der Datei `wrangler.toml` ein.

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

Erklärung der Umgebungsvariable:
- ENABLE_ANOTHER_WORKER = true: Der Standardwert ist false; auf true setzen, um andere Arbeitskräfte zum Verarbeiten von E-Mails zu aktivieren
- ANOTHER_WORKER_LIST ist eine JSON-Array, jeder Objekt enthält 3 Felder
    - Bindung: *Pflicht, muss mit der in der Services-Seite angegebenen Bindung = „XXX“ übereinstimmen*, im Beispiel ist es AUTH_INBOX
    - Methode: Optional, Standardwert ist rpcEmail. Bezieht sich auf die RPC-Methode dieses Arbeiters, die für die Verarbeitung aufgerufen wird.
    - Schlagwörter: Schlüsselwort-Array, unterscheidungslos. Verwendet zur Filterung – wenn der *verarbeitete E-Mail-Text* diese Schlüsselwörter enthält, wird dieser Worker aktiviert und die `method` der Worker wird aufgerufen.

### Benutzerinterfacekonfiguration {#user-interface-configuration-1}

In Einstellungen – Umgebungsvariablen, fügen Sie Umgebungsvariablen hinzu.
- ENABLE_ANOTHER_WORKER = true
- ANOTHER_WORKER_LIST ist der JSON-Array-String, der oben erwähnt wurde – keine weitere Erklärung erforderlich, siehe oben für eine detaillierte Beschreibung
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

![another-worker-enhanced-03.png](/feature/another-worker-enhanced-03.png)

## Tests {#testing}

Senden Sie eine E-Mail an die temporäre Postfach, beobachten Sie die Arbeitsprotokolle oder überprüfen Sie den Verifizierungscode auf dem Panel, das von auth-inbox bereitgestellt wird.

![another-worker-enhanced-04.png](/feature/another-worker-enhanced-04.png)
