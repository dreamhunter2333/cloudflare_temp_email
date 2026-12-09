# Amélioration via un autre Worker {#enhancement-via-another-worker}

> La capacité de base de l'email temporaire est la gestion de l'email. D'autres travailleurs peuvent améliorer la fonctionnalité temporaire de l'email, par exemple, auth-inbox AI peut analyser les codes de vérification ou les liens d'activation
> Cette fonctionnalité ne déclenche que d'autres travailleurs et exécute après webhook
> [!NOTE]
> Si vous voulez utiliser l'amélioration des travailleurs, veuillez créer un travailleur qui peut être appelé par RPC à l'avance, détails ci-dessous
> Références:
> - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
> - https://developers.cloudflare.com/workers/runtime-apis/rpc/
> - projet auth-inbox: https://github.com/TooonyChen/AuthInbox

## Créer un autre Worker (en utilisant le code de vérification AI de la boîte de réception auth-inbox comme exemple) {#create-another-worker-using-auth-inbox-ai-verification-code-parsing-as-an-example}

### Transformer Worker pour étendre WorkerEntrypoint {#transform-worker-to-extend-workerentrypoint}

Un simple code de travail qui agit comme un appelant fournissant des appels de méthode RPC est comme suit (la méthode rpcEmail est un exemple)
(En utilisant le projet déjà modifié https://github.com/oneisall8955/AuthInbox-fork )

fichier src/ index.ts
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

### Déployer un autre Worker {#deploy-another-worker}

Après modification, ou en utilisant auth-inbox comme exemple, déployez-vous sur Cloudflare Worker . Voir https://github.com/TooonyChen/AuthInbox, ou utilisez le projet déjà modifié https://github.com/oneisall8955/AuthInbox-fork

## Configurer le service temporaire d'e-mail pour utiliser la mise en valeur de Worker spécifiée {#configure-temporary-email-service-to-use-specified-worker-enhancement}

## Service d'assemblage {#bind-service}

### Configurer via wrangler.toml {#configure-via-wrangler-toml}

```toml
[[services]]
binding = "AUTH_INBOX"
service = "auth-inbox"
```

Ici `binding = "AUTH_INBOX"` peut être personnalisé pour n'importe quelle chaîne, `service = "auth-inbox"` est le nom du travailleur déployé qui fournit des appels d'interface RPC.

### Configuration de l'interface utilisateur {#user-interface-configuration}

Dans Paramètres - Reliures, ajoutez reliure, sélectionnez service de reliure.
Remplissez le nom de la variable avec un nom personnalisé, peut être n'importe quelle chaîne, par exemple `AUTH_INBOX` .
Sélectionnez le service créé à l'étape précédente pour la liaison de service, par exemple `auth-inbox` .

![autre-travailleur-renforcé-01.png](/feature/another-worker-enhanced-01.png)

![autre-travailleur-renforcé-02.png](/feature/another-worker-enhanced-02.png)

## Configuration variable de l'environnement {#environment-variable-configuration}

### Configurer via wrangler.toml {#configure-via-wrangler-toml-1}

Ajouter ces variables à la table `[vars]` existante dans `wrangler.toml` .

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

Explication de la variable d'environnement:
- ENABLE_ANOTHER_WORKER = true: La valeur par défaut est fausse, définie à true pour permettre à d'autres travailleurs de traiter des courriels
- ANOTHER_WORKER_LIST est un tableau JSON, chaque objet contient 3 champs
    - liant: *Obligatoire, doit correspondre à la liaison = "XXX" spécifiée dans la section services*, dans l'exemple c'est AUTH_INBOX
    - méthode: Facultatif, par défaut est rpcEmail, se réfère à quelle méthode RPC de ce travailleur à appeler pour le traitement
    - mots clés : tableau de mots clés, insensible aux cas. Utilisé pour le filtrage, si le *texte de courriel parsé* correspond à ces mots-clés, ce travailleur est déclenché et le travailleur `method` méthode est appelée Pour des messages en français, ajoutez au tableau `keywords` des expressions comme `code de vérification` ou `lien de confirmation`.

### Configuration de l'interface utilisateur {#user-interface-configuration-1}

Dans Paramètres - Variables d'environnement, ajouter des variables d'environnement
- ENABLE_ANOTHER_WORKER = true
- ANOTHER_WORKER_LIST est la chaîne de tableau JSON mentionnée ci-dessus, aucune autre explication nécessaire, voir ci-dessus pour une description détaillée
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

![autre-travailleur-renforcé-03.png](/feature/another-worker-enhanced-03.png)

## Essais {#testing}

Envoyer un courriel à la boîte aux lettres temporaire, observer les journaux du travailleur ou vérifier le code de vérification sur le panneau fourni par la boîte aux lettres auth-inbox

![autre-travailleur-renforcé-04.png](/feature/another-worker-enhanced-04.png)
