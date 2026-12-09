# Обновление с помощью другого Worker {#enhancement-via-another-worker}

> Основными возможностями временной электронной почты является управление электронной почтой. Другие работники могут улучшить временную функциональность электронной почты, например, ИИ Auth-inbox может анализировать коды проверки или ссылки активации.
> Эта функция только запускает других работников и выполняется после веб-хук.
> [!NOTE]
> Если вы хотите использовать усовершенствование работника, пожалуйста, создайте работника, который может быть вызван через RPC заранее.
> Ссылки:
> - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
> - https://developers.cloudflare.com/workers/runtime-apis/rpc/
> - Разработчик: https://github.com/TooonyChen/AuthInbox

## Создайте еще один Worker (используя в качестве примера анализ кода проверки AI auth-inbox) {#create-another-worker-using-auth-inbox-ai-verification-code-parsing-as-an-example}

### Преобразование Worker в рабочую точку {#transform-worker-to-extend-workerentrypoint}

Простой рабочий код, который действует как вызывающий вызов, предоставляя вызовы метода RPC, выглядит следующим образом (метод rpcEmail является примером).
(Использование уже модифицированного проекта https://github.com/oneisall8955/AuthInbox-fork)

Файл src/index.ts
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

### Скачать новый Worker {#deploy-another-worker}

После модификации или использования auth-inbox в качестве примера, развернуть в Cloudflare Worker. См. https://github.com/TooonyChen/AuthInbox, или использовать уже модифицированный проект https://github.com/oneisall8955/AuthInbox-fork.

## Настройте временную службу электронной почты для использования определенного улучшения Worker {#configure-temporary-email-service-to-use-specified-worker-enhancement}

## Обслуживание Bind {#bind-service}

### Настройка через wrangler.toml {#configure-via-wrangler-toml}

```toml
[[services]]
binding = "AUTH_INBOX"
service = "auth-inbox"
```

Здесь `binding = "AUTH_INBOX"` может быть настроен на любую строку, `service = "auth-inbox"` - это имя развёрнутого рабочего, который предоставляет вызовы интерфейса RPC.

### Конфигурация пользовательского интерфейса {#user-interface-configuration}

В Настройках - Обязательства, добавить связывание, выбрать связывающее обслуживание.
Заполнить имя переменной пользовательским именем может любая строка, например `AUTH_INBOX`.
Выберите услугу, созданную на предыдущем этапе для связывания служб, например `auth-inbox`.

![01.png (повышенный рабочий)](/feature/another-worker-enhanced-01.png)

![Повышенный рабочий-02.png](/feature/another-worker-enhanced-02.png)

## Переменная конфигурация окружающей среды {#environment-variable-configuration}

### Настройка через wrangler.toml {#configure-via-wrangler-toml-1}

Добавьте эти переменные в существующую таблицу `[vars]` в `wrangler.toml`.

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

Объяснение переменной окружающей среды:
- ENABLE_ANOTHER_WORKER = правда: по умолчанию ложно, установлено на истинность, чтобы позволить другим работникам обрабатывать электронные письма.
- ANOTHER_WORKER_LIST представляет собой массив JSON, каждый объект содержит 3 поля.
    - обязательный: *Требуется, должен соответствовать привязке = "XXX", указанной в разделе услуг*В примере это AUTH_INBOX
    - метод: Факультативный, по умолчанию является rpcEmail, относится к которому RPC-метод этого работника вызывает для обработки
    - Ключевые слова: массив ключевых слов, нечувствительный к регистру. Используется для фильтрации, если *парсированный текст электронной почты* соответствует этим ключевым словам, этот работник запускается и рабочий `method` Метод называется Для русскоязычных писем добавьте в `keywords`, например, `код подтверждения` или `подтверждение адреса`.

### Конфигурация пользовательского интерфейса {#user-interface-configuration-1}

В настройках - переменные среды, добавьте переменные среды
- `ENABLE_ANOTHER_WORKER = true`
- ANOTHER_WORKER_LIST - это строка массива JSON, указанная выше, без дополнительного объяснения, см. выше для подробного описания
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

![Повышенный рабочий-03.png](/feature/another-worker-enhanced-03.png)

## Испытание {#testing}

Отправьте электронное письмо на временный почтовый ящик, просмотрите журналы работников или проверьте код проверки на панели, предоставленной auth-inbox.

![Повышенный рабочий-04.png](/feature/another-worker-enhanced-04.png)
