# Extensión mediante otro Worker {#enhancement-via-another-worker}

> La capacidad principal del correo temporal es la gestión de correos electrónicos. Otros Workers pueden mejorar la funcionalidad del correo temporal; por ejemplo, la IA de auth-inbox puede analizar códigos de verificación o enlaces de activación.
> Esta función solo activa a otros Workers y se ejecuta después del webhook.
> [!NOTE]
> Si desea utilizar la mejora para Workers, por favor cree un Worker que pueda ser llamado mediante RPC de antemano; más detalles a continuación.
> Referencias:
> - https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
> - https://developers.cloudflare.com/workers/runtime-apis/rpc/
> - Proyecto auth-inbox: https://github.com/TooonyChen/AuthInbox

## Crear otro Worker (usando el análisis del código de verificación de la IA auth-inbox como ejemplo) {#create-another-worker-using-auth-inbox-ai-verification-code-parsing-as-an-example}

### Transformar Worker para Extender TrabajadorEntrypoint {#transform-worker-to-extend-workerentrypoint}

Un código del Worker simple que actúa como destinatario de llamadas al método RPC es el siguiente (el método rpcEmail es un ejemplo).
(Use el proyecto ya modificado https://github.com/oneisall8955/AuthInbox-fork)

archivo src/index.ts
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

### Desplegar otro Worker {#deploy-another-worker}

Después de la modificación, o utilizando AuthInbox como ejemplo, implemente en Cloudflare Worker. Véase https://github.com/TooonyChen/AuthInbox, o utilice el proyecto ya modificado https://github.com/oneisall8955/AuthInbox-fork

## Configurar el servicio de correo temporal para utilizar la mejora API del Worker especificado {#configure-temporary-email-service-to-use-specified-worker-enhancement}

## Servicio de enlace {#bind-service}

### Configurar a través de wrangler.toml {#configure-via-wrangler-toml}

```toml
[[services]]
binding = "AUTH_INBOX"
service = "auth-inbox"
```

Aquí, `binding = "AUTH_INBOX"` puede personalizarse con cualquier cadena; `service = "auth-inbox"` es el nombre del worker desplegado que proporciona llamadas a la interfaz RPC.

### Configuración de Interfaz de Usuario {#user-interface-configuration}

En Configuración - Vinculaciones, agrega una vinculación y selecciona el servicio de vinculación.
Rellene el nombre de la variable con un nombre personalizado; puede ser cualquier cadena de texto, por ejemplo `AUTH_INBOX`.
Seleccione el servicio creado en el paso anterior para el enlace de servicio, por ejemplo `auth-inbox`.

![another-worker-enhanced-01.png](/feature/another-worker-enhanced-01.png)

![another-worker-enhanced-02.png](/feature/another-worker-enhanced-02.png)

## Configuración de variables de entorno {#environment-variable-configuration}

### Configurar a través de wrangler.toml {#configure-via-wrangler-toml-1}

Agrega estas variables a la tabla `[vars]` existente en `wrangler.toml`.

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

Explicación de la variable de entorno:
- ENABLE_ANOTHER_WORKER = true: El valor por defecto es false; se establece en true para habilitar a otros Workers para procesar correos electrónicos
- ANOTHER_WORKER_LIST es un array JSON; cada objeto contiene 3 campos.
    - Enlace: *Requerido, debe coincidir con el enlace = "XXX" especificado en la sección de servicios*, en el ejemplo es AUTH_INBOX
    - Método: Opcional; el valor por defecto es rpcEmail. Se refiere al método RPC de el Worker que se debe llamar para el procesamiento.
    - Palabras clave: Array de palabras clave, sin distinción de mayúsculas/minúsculas. Se utiliza para filtrado: si el *texto del correo parseado* coincide con estas palabras clave, el Worker se activa y se llama al método `method` API del Worker.

### Configuración de Interfaz de Usuario {#user-interface-configuration-1}

En Configuración - Variables de entorno, agrega variables de entorno.
- ENABLE_ANOTHER_WORKER = true
- ANOTHER_WORKER_LIST es la cadena de array JSON mencionada anteriormente, no se necesita más explicación, consulte arriba para una descripción detallada.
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

## Pruebas {#testing}

Envíe un correo electrónico a la bandeja de correo temporal, observe los registros API del Worker o verifique el código de verificación en el panel proporcionado por auth-inbox

![another-worker-enhanced-04.png](/feature/another-worker-enhanced-04.png)
