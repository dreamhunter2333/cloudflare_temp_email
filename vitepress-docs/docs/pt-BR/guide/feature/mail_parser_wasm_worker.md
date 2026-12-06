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

Na raiz do repositório, aplique o mesmo patch do analisador usado pelo fluxo de publicação.

```bash
git apply .github/config/mail-parser-wasm-worker.patch
```

Aplique o patch uma vez por checkout. Na raiz do repositório, execute o segundo bloco para instalar as dependências. Se a instalação falhar depois da aplicação do patch, repita somente o segundo bloco.

```bash
(
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
)
```

### Implantar {#deploy}

```bash
cd worker && pnpm run deploy
```
