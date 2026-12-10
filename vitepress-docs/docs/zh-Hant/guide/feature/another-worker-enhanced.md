# 透過其他 worker 增強

> 臨時郵箱的核心能力在郵件的管理，透過其他 worker 可以增強臨時郵箱的功能，例如透過 auth-inbox ai 能力解析驗證碼或啟用連結
> 該功能僅觸發其他 worker ，在 webhook 後執行
> [!NOTE]
> 如果要使用 worker 增強，請提前建立可以 rpc 呼叫的 worker，具體下文詳述
> 參考：
> - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
> - https://developers.cloudflare.com/workers/runtime-apis/rpc/
> - auth-inbox 專案：https://github.com/TooonyChen/AuthInbox

## 建立其他 worker（以 auth-inbox 專案ai解析驗證碼為例子）

### worker 改造為繼承 WorkerEntrypoint

一個簡單，作為被呼叫方，提供 rpc 方法呼叫的worker程式碼如下（rpcEmail 方法為樣例）
（使用已經修改好的專案 https://github.com/oneisall8955/AuthInbox-fork）

src/index.ts 檔案
```js
import { WorkerEntrypoint } from "cloudflare:workers";

interface Env {
    DB: D1Database;
    // ...
}

export default class extends WorkerEntrypoint<Env> {
    async fetch(request: Request): Promise<Response> {
        console.log("原本fetch接口入参是request,env,ctx");
        console.log("修改为WorkerEntrypoint风格后，只有一个入参request，获取环境变量和上下文有小改动");
        // 环境变量及上下文改动详见：
        // https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/#bindings-env
        // https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/#lifecycle-methods-ctx
        const env: Env = this.env;
        const ctx: ExecutionContext = this.ctx;
        console.log("后续逻辑不变");
        return new Response('ok', { status: 200 });
    }

    // 主要功能
    async email(message: ForwardableEmailMessage): Promise<void> {
        console.log("原本fetch接口入参是message,env,ctx");
        console.log("修改为WorkerEntrypoint风格后，只有一个入参message，获取环境变量和上下文和fetch方法一样");
        const env: Env = this.env;
        const ctx: ExecutionContext = this.ctx;
        console.log("接受email routing请求后，后续逻辑不变");
    }

    // 暴露rpc接口，处理来自其他worker的邮件请求
    async rpcEmail(requestBody: string): Promise<void> {
        console.log(`接受其他worker（临时邮件服务cloudflare_temp_email）的请求，request body: ${requestBody}`);
        // requestBody json 格式，由临时邮件服务发送，格式如下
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

### 部署其他 worker

修改好或者使用 以auth-inbox 為例，部署到 cloudflare worker 上，詳見 https://github.com/TooonyChen/AuthInbox ，或者使用已經修改好的專案 https://github.com/oneisall8955/AuthInbox-fork

## 配置臨時郵件服務，使用指定其他 worker 增強

## 繫結服務

### 透過 wrangler.toml 配置

```toml
[[services]]
binding = "AUTH_INBOX"
service = "auth-inbox"
```

這裡的 `binding = "AUTH_INBOX"` 可以自定義，可以是任何字串，`service = "auth-inbox"` 是部署好的提供rpc介面呼叫的worker名稱。

### 使用者介面配置

在設定-繫結，新增繫結，選擇繫結服務。
變數名稱填寫自定義的名稱，可以任意字串 ，例如 `AUTH_INBOX`。
服務繫結選擇上一步建立好的服務，例如 `auth-inbox`。

![another-worker-enhanced-01.png](/feature/another-worker-enhanced-01.png)

![another-worker-enhanced-02.png](/feature/another-worker-enhanced-02.png)

## 環境變數配置

### 透過 wrangler.toml 配置

請將這些變數加入 `wrangler.toml` 已有的 `[vars]` 表。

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

環境變數解釋：
- ENABLE_ANOTHER_WORKER = true：預設為false，true則開啟其他 worker 處理郵件
- ANOTHER_WORKER_LIST 是一個JOSN陣列，每個物件包3個欄位
    - binding: *必填，必須與services部分指定的 binding = "XXX" 保持一致*，例子中為 AUTH_INBOX
    - method: 可選，預設 rpcEmail，指的是呼叫這個 worker 的哪一個 rpc 方法處理
    - keywords: 關鍵詞陣列，忽略大小寫。用於過濾，如果*解析後郵件文字*匹配到這些關鍵詞，觸發這個 worker，並且呼叫這個 worker 的 `method` 方法

### 使用者介面配置

在設定-環境變數，新增環境變數
- ENABLE_ANOTHER_WORKER = true
- ANOTHER_WORKER_LIST 為上面提及的JSON陣列字串，不再複述，詳細介紹看上文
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

## 測試

傳送一個郵件到臨時郵箱，觀察worker日誌到，或者到 auth-inbox 提供的面板上檢視驗證碼

![another-worker-enhanced-04.png](/feature/another-worker-enhanced-04.png)
