# mail-parser-wasm-worker {#mail-parser-wasm-worker}

> [!NOTE]
> Si está utilizando el reenvío de webhook o un bot de Telegram para recibir correos electrónicos, pero el contenido del correo está corrupto o no puede ser procesado, y tiene requisitos más estrictos para el procesamiento, puede utilizar esta función.

## Despliegue de UI {#ui-deployment}

1. Descarga [worker-with-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)

2. Volver a `Overview`, encontrar el worker que acabas de crear, hacer clic en `Edit Code`, eliminar los archivos originales, subir `worker.js` y los archivos con extensión `wasm`, hacer clic en `Deploy`.

    > [!NOTE]
    > Para subir, primero haga clic en Explorador en el menú izquierdo.
    > Haga clic derecho en la ventana de lista de archivos y encuentre `Upload` en el menú contextual,
    > Por favor, consulte la captura de pantalla a continuación
    >
    > Referencia: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker2](/ui_install/worker-2.png)
    ![worker-upload](/ui_install/worker-upload.png)

## Despliegue CLI {#cli-deployment}

### Modificar Código {#modify-code}

```bash
cd worker
pnpm add mail-parser-wasm-worker
```

Edita `worker/src/utils/mail_parser.ts`, descomenta este código para usar mail-parser-wasm-worker para analizar correos electrónicos

```ts
export const commonParseMail = async (raw_mail: string | undefined | null): Promise<{
    sender: string,
    subject: string,
    text: string,
    html: string
} | undefined> => {
    if (!raw_mail) {
        return undefined;
    }
    // Uncomment this code to use mail-parser-wasm-worker to parse emails start
    // TODO: WASM parse email
    try {
        const { parse_message_wrapper } = await import('mail-parser-wasm-worker');

        const parsedEmail = parse_message_wrapper(raw_mail);
        return {
            sender: parsedEmail.sender || "",
            subject: parsedEmail.subject || "",
            text: parsedEmail.text || "",
            headers: parsedEmail.headers || [],
            html: parsedEmail.body_html || "",
        };
    } catch (e) {
        console.error("Failed use mail-parser-wasm-worker to parse email", e);
    }
    // Uncomment this code to use mail-parser-wasm-worker to parse emails end
    try {
        const { default: PostalMime } = await import('postal-mime');
        const parsedEmail = await PostalMime.parse(raw_mail);
        return {
            sender: parsedEmail.from ? `${parsedEmail.from.name} <${parsedEmail.from.address}>` : "",
            subject: parsedEmail.subject || "",
            text: parsedEmail.text || "",
            html: parsedEmail.html || "",
        };
    }
    catch (e) {
        console.error("Failed use PostalMime to parse email", e);
    }
    return undefined;
}
```

### Desplegar {#deploy}

```bash
cd worker
pnpm run deploy
```
