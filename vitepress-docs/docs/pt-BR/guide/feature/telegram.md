# Configurar o bot do Telegram {#configure-telegram-bot}

Tente aqui: [@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning Nota
O certificado de domínio `worker.dev` padrão para worker não é suportado pelo Telegram. Por favor, use um domínio personalizado ao configurar o Bot do Telegram.
:::

> [!NOTE]
> Se você quiser usar o Telegram Bot, por favor, conecte o `KV` primeiro
>
> Se você não precisar do Telegram Bot, pode pular esta etapa
>
> Se você deseja que o Telegram tenha capacidades mais fortes de análise de e-mails, consulte [Configurar o worker para usar WASM para análise de e-mails](./mail_parser_wasm_worker).

## Configuração do Bot do Telegram {#telegram-bot-configuration}

Por favor, crie um Bot do Telegram primeiro, obtenha o `token`, e depois execute o comando a seguir para adicionar o `token` aos segredos

> [!NOTE]
> Se você achar difícil, também pode colocá-lo em texto simples sob `[vars]` em `wrangler.toml`, mas isso não é recomendado.

Se você implantou através da UI, você pode adicioná-lo sob `Variables and Secrets` na interface Cloudflare UI

```bash
# Switch to worker directory
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### Autenticação do webhook {#webhook-authentication}

Salve um `TELEGRAM_WEBHOOK_SECRET` exclusivo como segredo do Worker. Use de 1 a 256 letras ASCII, dígitos, sublinhados ou hífens. Um valor aleatório de 32 bytes em hexadecimal é adequado. Para um novo bot, configure o segredo antes de clicar em **Inicializar**.

Os bots existentes continuam funcionando se o segredo não for configurado ou estiver vazio. Para ativar a verificação, configure o segredo do Worker e clique novamente em **Inicializar**. Você também pode registrar a URL atual com o mesmo `secret_token` por meio de `setWebhook` do Telegram antes de configurar o segredo. Omita `drop_pending_updates` para manter as atualizações pendentes. Durante a mudança, as entregas sem o segredo correto podem receber HTTP 401. O Telegram tenta novamente as entregas que falharam e mantém as atualizações não entregues por até 24 horas.

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## Bot {#bot}

- Pode definir usuários na lista branca
- Clique em `Initialize` para concluir a configuração.
- Clique em `View Status` para verificar o status da configuração atual.

![Telegram](/feature/telegram.png)

## Comutação de Idioma {#language-switching}

> [!NOTE]
> Esta funcionalidade está disponível desde a versão 1.2.0

Use `/lang <código>` para definir o idioma. `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`.

### Ativar Comutação de Idioma {#enable-language-switching}

É necessário configurar `TG_ALLOW_USER_LANG = true` nas variáveis do worker para ativar esta funcionalidade.

### Uso {#usage}

- `/lang zh` - Mude para chinês
- `/lang en` - Mude para inglês
- `/lang` - Visualizar a configuração do idioma atual

As preferências de idioma são salvadas no KV, e cada usuário pode definir suas preferências de forma independente.

## Push de e-mail por usuário {#per-user-mail-push}

O Bot do Telegram suporta **notificações push por usuário**. Após um usuário configurar um endereço, os e-mails recebidos nesse endereço são automaticamente enviados ao usuário correspondente.

### fluxo de trabalho do usuário {#user-workflow}

1. Encontre seu Bot implantado no Telegram
2. Use `/new [name@domain]` para criar um novo endereço, ou `/bind <credential>` para vincular um endereço existente
3. Assim que estiver vinculado, você receberá **notificações push automaticamente** quando a endereço receber e-mails
4. Use `/address` para visualizar seus endereços registrados
5. Use `/unbind <address>` para desamarrar um endereço.

> [!TIP]
> Cada usuário pode associar até `TG_MAX_ADDRESS` (padrão 5) endereços

### Push Global {#global-push}

Os administradores podem ativar **Global mail push** no painel de administração sob `Settings` -> `Telegram`, empurrando todos os e-mails para uma lista específica de IDs de usuário Telegram.

- `enableGlobalMailPush`: Ativar o envio global
- `globalMailPushList`: Lista de IDs de usuários do Telegram para receber push global

> [!NOTE]
> O push global e o push por usuário podem funcionar simultaneamente. Se um endereço estiver vinculado a um usuário que também esteja na lista de push global, ele receberá duas notificações.

### Push de anexo {#attachment-push}

> [!NOTE]
> Esta funcionalidade está disponível desde a versão 1.5.0

Defina `ENABLE_TG_PUSH_ATTACHMENT = true` para enviar anexos em grupos de mídia no Telegram. Um grupo precisa de pelo menos dois arquivos; um anexo único ou um último lote com apenas um arquivo não é enviado.

- O limite de tamanho do arquivo único é de 50MB (limite da API do Telegram Bot), e anexos muito grandes são ignorados
- Vários anexos são enviados em lotes por meio de `sendMediaGroup`, até 6 por lote
- A primeira anexo inclui o remetente e o assunto como legenda

## Mini Aplicação {#mini-app}

Pode ser implantado via linha de comando ou interface de usuário

### Implantação de UI {#ui-deployment}

Para outros passos, consulte `Frontend and Backend Separation Deployment` em [UI Deployment](/pt-BR/guide/ui/pages).

> [!NOTE]
> Baixe o zip aqui, [telegram-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip)
>
> Modifique o arquivo index-xxx.js no zip, onde xx é uma string aleatória
>
> Procure por `https://temp-email-api.xxx.xxx`, substitua por seu domínio de trabalho e então implante o novo arquivo zip.

### Implantação na Linha de Comando {#command-line-deployment}

```bash
cd frontend
pnpm install
```

Na primeira implantação, crie `.env.prod` a partir de `.env.example` em `frontend`. Use o comando correspondente ao seu terminal.

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

Antes de compilar, edite `.env.prod`. Defina `VITE_IS_TELEGRAM=true` e substitua o exemplo de `VITE_API_BASE` pela URL HTTPS do Worker implantado, sem a barra final.

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

Substitua `YOUR_TELEGRAM_PAGES_PROJECT` pelo nome do projeto do Pages reservado para a Mini App. Defina `production` como a branch de produção do projeto Pages dedicado à Mini App. Os dois comandos de implantação usam essa branch.

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> Usuários do Windows: A variável de ambiente `VITE_IS_TELEGRAM=true` inserida nos scripts npm não funciona no Windows.
> Por favor, defina `VITE_IS_TELEGRAM=true` manualmente no arquivo `.env.prod`, e depois use a comando de build normal:
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- Após a implantação, por favor, preencha o URL da web na página `Telegram Mini App URL` em `Settings` -> `Telegram Mini App` no backend administrativo.
- Por favor, execute `/setmenubutton` no `@BotFather`, depois insira seu endereço da web para definir o botão `Open App` no canto inferior esquerdo.
- Por favor, execute `/newapp` no `@BotFather` para criar um novo app e registrar o mini app.
