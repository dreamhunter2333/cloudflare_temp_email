# 他の Worker との連携 {#enhancement-via-another-worker}

> 一時メールの核心的な機能はメール管理です。他の作業者が一時メールの機能を拡張することも可能で、例えば、Auth-inbox AIは認証コードやアクティベーションリンクを解析できます。
> この機能は他のWorkerを起動し、Webhookの後に実行されます
> [!NOTE]
> ワーカーエンハンシングを使用したい場合は、事前にRPCで呼び出せるWorkerを作成してください。詳細は下記です。
> 参照：
> - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
> - https://developers.cloudflare.com/workers/runtime-apis/rpc/
> - auth-inboxプロジェクト: https://github.com/TooonyChen/AuthInbox

## 別のWorkerを作成する（例として auth-inbox AI検証コードのパーサリングを使用） {#create-another-worker-using-auth-inbox-ai-verification-code-parsing-as-an-example}

### Transform Workerを使用してWorkerEntrypointを拡張する {#transform-worker-to-extend-workerentrypoint}

RPCメソッドの呼び出しを行う受け手として機能するシンプルなワーカコードは以下の通りです（rpcEmailメソッドが例です）。
（既に修正されたプロジェクト https://github.com/oneisall8955/AuthInbox-fork を使用）

src/index.ts ファイル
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

### 別のWorkerをデプロイする {#deploy-another-worker}

変更後、またはauth-inboxを例として使用して、Cloudflare Worker にデプロイします。 https://github.com/TooonyChen/AuthInbox, を参照するか、既に変更されたプロジェクト https://github.com/oneisall8955/AuthInbox-fork を使用する

## 指定されたワーカー機能を使用するための一時的なメールサービスの設定 {#configure-temporary-email-service-to-use-specified-worker-enhancement}

## バインドサービス {#bind-service}

### wrangler.tomlを通じて設定する {#configure-via-wrangler-toml}

```toml
[[services]]
binding = "AUTH_INBOX"
service = "auth-inbox"
```

ここでは、`binding = "AUTH_INBOX"`を任意の文字列にカスタマイズでき、`service = "auth-inbox"`はRPCインターフェース呼び出しを提供するデプロイされたWorkerの名前です。

### ユーザーインターフェース設定 {#user-interface-configuration}

設定 - バインドでバインドを追加し、バインドサービスを選択します。
変数名にはカスタム名を入力でき、任意の文字列が使用可能です。例えば `AUTH_INBOX` などです。
前のステップで作成したサービスをサービスバインド用に選択します。例えば、`auth-inbox`です。

![another-worker-enhanced-01.png](/feature/another-worker-enhanced-01.png)

![another-worker-enhanced-02.png](/feature/another-worker-enhanced-02.png)

## 環境変数の設定 {#environment-variable-configuration}

### wrangler.tomlを通じて設定する {#configure-via-wrangler-toml-1}

これらの変数は `wrangler.toml` にある既存の `[vars]` に追加します。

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

環境変数の説明：
- ENABLE_ANOTHER_WORKER = true: デフォルトはfalseで、他のWorkerがメールを処理できるようにするにはtrueに設定します
- ANOTHER_WORKER_LISTはJSON配列であり、各オブジェクトには3つのフィールドが含まれています
    - 結合: *必須、サービスセクションで指定されたバインディング = "XXX" に一致しなければなりません*、例えば AUTH_INBOX
    - メソッド：オプション。デフォルトはrpcEmailです。このWorkerのどのRPCメソッドを呼び出して処理を行うかを指します。
    - キーワード：キーワード配列、大文字小文字を区別しない。*解析された電子メールテキスト*がこれらのキーワードに合致する場合、このWorkerが起動され、Workerの`method`メソッドが呼び出されます。

### ユーザーインターフェース設定 {#user-interface-configuration-1}

設定 - 環境変数で、環境変数を追加してください。
- ENABLE_ANOTHER_WORKER = true
- ANOTHER_WORKER_LISTは、上記で言及されたJSON配列文字列であり、追加の説明は不要です。詳細は上記をご参照ください。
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

## テスト {#testing}

一時的なメールボックスにメールを送信する、作業員のログを確認する、またはauth-inboxが提供するパネル上の認証コードを確認する

![another-worker-enhanced-04.png](/feature/another-worker-enhanced-04.png)
