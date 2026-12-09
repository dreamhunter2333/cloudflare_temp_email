# التعزيز عن طريق وظيفة أخرى Worker {#enhancement-via-another-worker}

> وتتمثل القدرة الأساسية على البريد الإلكتروني المؤقت في إدارة البريد الإلكتروني، ويمكن للعمال الآخرين تعزيز القدرة الوظيفية المؤقتة لالبريد الإلكتروني، على سبيل المثال، يمكن للمرفق AI أن يقوم بصياغة رموز التحقق أو وصلات تنشيطية
> هذه المميزة فقط تحفز عمالاً آخرين وتنفذ بعد شبكة ويب هوك
> [!NOTE]
> إذا كنت تريد استخدام تعزيز العمال، يرجى إنشاء عامل يمكن الاتصال به عن طريق RPC مقدما، التفاصيل أدناه
> المراجع:
> - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
> - https://developers.cloudflare.com/workers/runtime-apis/rpc/
> - Auth-inbox project: https://github.com/TooonyChen/AuthInbox

## Create Another Worker (using auth-inbox AI verification code parsing as an example) {#create-another-worker-using-auth-inbox-ai-verification-code-parsing-as-an-example}

### Transform Worker to Extend WorkerEntrypoint {#transform-worker-to-extend-workerentrypoint}

A simple worker code that acts as a callee providing RPC method calls is as follows (the rpcEmail method is an example)
(استعمال المشروع المعدل بالفعل https://github.com/oneisall8955/AuthInbox-fork)

Src/ index.ts file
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

### Deploy Another Worker {#deploy-another-worker}

بعد تعديل، أو استخدام صندوق الأوكسجين كمثال على ذلك، النشر إلى Cloudflare Worker. See https://github.com/TooonyChen/AuthInbox, أو استخدام المشروع المعدل بالفعل https://github.com/oneisall8955/AuthInbox-fork

## دائرة البريد الإلكتروني المؤقت للاستعانة بمعاينة Worker {#configure-temporary-email-service-to-use-specified-worker-enhancement}

## الخدمات الملزمة {#bind-service}

### Configure via wrangler.toml {#configure-via-wrangler-toml}

```toml
[[services]]
binding = "AUTH_INBOX"
service = "auth-inbox"
```

وهنا يمكن تكييف `binding = "AUTH_INBOX"` إلى أي سلسلة، و `service = "auth-inbox"` هو اسم العامل المنتشر الذي يقدم المكالمات البينية لشبكة RPC.

### المستخدِم المُنظمة المشتركة بين الوجوه {#user-interface-configuration}

In Settings - Bindings, add binding, select binding service.
يمكن أن يكون أي خيط، مثل `AUTH_INBOX`، على سبيل المثال.
اختيار الخدمة التي أنشئت في الخطوة السابقة لتقديم الخدمة الملزمة، مثل `auth-inbox`.

![عامل آخر - محسن --01.png](/feature/another-worker-enhanced-01.png)

![عامل آخر - 02.png](/feature/another-worker-enhanced-02.png)

## Environment Variable Configur {#environment-variable-configuration}

### Configure via wrangler.toml {#configure-via-wrangler-toml-1}

تضاف هذه المتغيرات إلى المتغيرات القائمة `[vars]` الجدول الوارد في الجدول `wrangler.toml`.

```toml
ENABLE_ANOTHER_WORKER = true
ANOTHER_WORKER_LIST ="""
[
    {
        "binding":"AUTH_INBOX",
        "method":"rpcEmail",
        "keywords":[
            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
        ]
    }
]
"""
```

تفسير متغير للبيئة:
- ENABLE_ANOTHER_WORKER = حقيقي: Default is false, set to true to enable other workers to process emails
- ANOTHER_WORKER_LIST هو صفيفة JSON، يحتوي كل جسم على 3 حقول
    - الملزم: *مطلوب، يجب أن يطابق الملزمة = "30" المحددة في قسم الخدمات*على سبيل المثال AUTH_INBOX
    - الطريقة: الافتراض الاختياري هو الإيميل، الذي يشير إليه الأسلوب الذي يتبعه هذا العامل في نظام حماية الملكية الفكرية في طلب التجهيز
    - كلمات رئيسية: صفيفة كلمات رئيسية، غير حساسة، تستخدم للتصفير، إذا كان *نص بريد إلكتروني مستنسخ* تطابق هذه الكلمات الرئيسية، هذا العامل مُطلَق، والعامل `method` الطريقة التي تسمى

### المستخدِم المُنظمة المشتركة بين الوجوه {#user-interface-configuration-1}

In Settings - Environment Variables, add environment variables
- ENABLE_ANOTHER_WORKER = حقيقي
- ANOTHER_WORKER_LIST is the JSON string mentioned above, no further explanation needed, see above for detailed description
```json
[
    {
        "binding":"AUTH_INBOX",
        "method":"rpcEmail",
        "keywords":[
            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
        ]
    }
]
```

![عامل آخر - محسن - 03](/feature/another-worker-enhanced-03.png)

## الاختبار {#testing}

إرسال رسالة إلكترونية إلى صندوق البريد المؤقت، ومراقبة سجلات العمال، أو التحقق من رمز التحقق على اللوحة المقدمة من صندوق البريد

![باحث آخر - 04.png](/feature/another-worker-enhanced-04.png)
