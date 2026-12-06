# mail-parser-wasm-worker {#mail-parser-wasm-worker}

> [!NOTE]
> Se você estiver usando encaminhamento de webhook ou bot do Telegram para receber e-mails, mas o conteúdo do e-mail estiver corrompido ou impossível de ser processado, e você tenha requisitos mais rigorosos para o processamento, você pode usar esta funcionalidade.

## Implantação de UI {#ui-deployment}

1. Baixe [worker-with-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)

2. Volte para `Overview`, encontre o worker que você acabou de criar, clique em `Edit Code`, exclua os arquivos originais, faça o upload de `worker.js` e dos arquivos com extensão `wasm`, e clique em `Deploy`.

    > [!NOTE]
    > Para carregar, clique primeiro em Explorer no menu esquerdo,
    > clique com o botão direito na janela da lista de arquivos e encontre `Upload` no menu de contexto,
    > Por favor, consulte a captura de tela abaixo
    >
    > Referência: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker2](/ui_install/worker-2.png)
    ![worker-upload](/ui_install/worker-upload.png)

## Implantação CLI {#cli-deployment}

### Modificar Código {#modify-code}

```bash
cd worker
pnpm add mail-parser-wasm-worker
```

Edite `worker/src/utils/mail_parser.ts`, descomente este código para usar o mail-parser-wasm-worker para analisar e-mails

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

### Implantar {#deploy}

```bash
cd worker
pnpm run deploy
```
