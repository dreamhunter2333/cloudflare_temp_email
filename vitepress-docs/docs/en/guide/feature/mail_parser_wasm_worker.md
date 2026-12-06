# mail-parser-wasm-worker

> [!NOTE]
> If you are using webhook forwarding or telegram bot to receive emails, but the email content is garbled or cannot be parsed, and you have higher requirements for parsing, you can use this feature.

## UI Deployment

1. Download [worker-with-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)

2. Go back to `Overview`, find the worker you just created, click `Edit Code`, delete the original files, upload `worker.js` and files with `wasm` extension, click `Deploy`

    > [!NOTE]
    > To upload, first click Explorer in the left menu,
    > Right-click in the file list window and find `Upload` in the context menu,
    > Please refer to the screenshot below
    >
    > Reference: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker2](/ui_install/worker-2.png)
    ![worker-upload](/ui_install/worker-upload.png)

## CLI Deployment

### Modify Code

From the repository root, apply the same parser patch used by the release workflow.

```bash
git apply .github/config/mail-parser-wasm-worker.patch
```

Apply the patch once per checkout. From the repository root, run the second block to install dependencies. If installation fails after the patch succeeds, rerun only the second block.

```bash
(
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
)
```

### Deploy

```bash
cd worker && pnpm run deploy
```
