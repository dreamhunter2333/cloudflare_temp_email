# Extensão com outro Worker {#enhancement-via-another-worker}

> A principal capacidade do e-mail temporário é a gestão de e-mails. Outros funcionários podem aprimorar a funcionalidade do e-mail temporário, por exemplo, a IA Auth-inbox pode analisar códigos de verificação ou links de ativação.
> Essa funcionalidade só ativa outros Workers e é executada após o webhook.
> [!NOTE]
> Se você deseja usar o aprimoramento do worker, por favor crie um worker que possa ser chamado via RPC com antecedência; detalhes abaixo.
> Referências:
> - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
> - https://developers.cloudflare.com/workers/runtime-apis/rpc/
> - Projeto auth-inbox: https://github.com/TooonyChen/AuthInbox

## Criar outro Worker (usando a análise do código de verificação da AI auth-inbox como exemplo) {#create-another-worker-using-auth-inbox-ai-verification-code-parsing-as-an-example}

### Transformar Worker para Estender WorkerEntrypoint {#transform-worker-to-extend-workerentrypoint}

O código simples do worker que atua como chamador, fornecendo chamadas de métodos RPC, é o seguinte (o método rpcEmail é um exemplo).
(Antes do projeto já modificado: https://github.com/oneisall8955/AuthInbox-fork)

arquivo src/index.ts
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

### Implantar outro Worker {#deploy-another-worker}

Após a modificação, ou usando o AuthInbox como exemplo, implante no Cloudflare Worker. Veja https://github.com/TooonyChen/AuthInbox, ou use o projeto já modificado https://github.com/oneisall8955/AuthInbox-fork

## Configure o Serviço de E-mail Temporário para Utilizar o Melhoramento do Worker Especificado {#configure-temporary-email-service-to-use-specified-worker-enhancement}

## Serviço de Bind {#bind-service}

### Configurar via wrangler.toml {#configure-via-wrangler-toml}

```toml
[[services]]
binding = "AUTH_INBOX"
service = "auth-inbox"
```

Aqui, `binding = "AUTH_INBOX"` pode ser personalizada para qualquer string, e `service = "auth-inbox"` é o nome do worker implantado que fornece chamadas de interface RPC.

### Configuração da Interface de Usuário {#user-interface-configuration}

Em Configurações - Bindings, adicione o binding e selecione o serviço de binding.
Insira o nome da variável com um nome personalizado, que pode ser qualquer string, por exemplo `AUTH_INBOX`.
Selecione o serviço criado no passo anterior para vinculação de serviço, por exemplo `auth-inbox`.

![another-worker-enhanced-01.png](/feature/another-worker-enhanced-01.png)

![another-worker-enhanced-02.png](/feature/another-worker-enhanced-02.png)

## Configuração da Variável de Ambiente {#environment-variable-configuration}

### Configurar via wrangler.toml {#configure-via-wrangler-toml-1}

Adicione essas variáveis à seção `[vars]` existente em `wrangler.toml`.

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

Explicação da variável de ambiente:
- ENABLE_ANOTHER_WORKER = true: O padrão é false; defina para true para habilitar outros Workers a processar e-mails
- ANOTHER_WORKER_LIST é um array JSON, cada objeto contém 3 campos
    - ligação: *Obrigatório, deve corresponder à ligação = "XXX" especificada na seção de serviços*, no exemplo é AUTH_INBOX
    - Método: Opcional; padrão é rpcEmail. Refere-se ao método RPC a ser chamado neste worker para o processamento.
    - Palavras-chave: Array de palavras-chave, case-insensitive. Usado para filtragem: se o *texto do e-mail analisado* corresponder a essas palavras-chave, o Worker é acionado e o método `method` do Worker é chamado.

### Configuração da Interface de Usuário {#user-interface-configuration-1}

Em Configurações - Variáveis de Ambiente, adicione as variáveis de ambiente
- ENABLE_ANOTHER_WORKER = true
- ANOTHER_WORKER_LIST é a string de array JSON mencionada acima; não é necessária nenhuma explicação adicional, consulte o trecho acima para a descrição detalhada.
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

## Testes {#testing}

Envie um e-mail para a caixa postal temporária, observe os logs do Worker ou verifique o código de verificação no painel fornecido pela auth-inbox

![another-worker-enhanced-04.png](/feature/another-worker-enhanced-04.png)
