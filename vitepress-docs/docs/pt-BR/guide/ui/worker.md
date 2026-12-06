# Backend no Cloudflare Workers {#cloudflare-workers-backend}

> [!warning] Nota
> O domínio `worker.dev` não é acessível na China; por favor, use um domínio personalizado.

1. Clique em `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![criar Worker](/ui_install/worker_home.png)

2. Selecione `Worker`, clique em `Create Worker`, altere o nome e depois clique em `Deploy`.

    ![worker1](/ui_install/worker-1.png)
    ![worker2](/ui_install/worker-2.png)

3. Volte para `Workers & Pages`, encontre o Worker que você acabou de criar, clique em `Settings` -> `Runtime` e verifique a data de compatibilidade dele.

    ![worker-runtime](/ui_install/worker-runtime.png)

    > [!NOTE]
    > Para uma data de compatibilidade de `2026-08-04` ou posterior, a Cloudflare habilita a compatibilidade com Node.js por padrão, então você não precisa adicionar `nodejs_compat` manualmente. Se um Worker existente usar uma data de compatibilidade anterior, atualize a data após os testes ou continue adicionando `nodejs_compat` manualmente. As configurações existentes não precisam remover a bandeira.
    >
    > Com uma data de compatibilidade anterior e sem bandeira, os erros comuns incluem `No such module "path"` e `No such module "node:stream"`, e o frontend pode exibir apenas `Network Error`. Veja [Compatibilidade com Cloudflare Node.js](https://developers.cloudflare.com/workers/runtime-apis/nodejs/).

4. Baixe [worker.js](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker.js)

5. Volte para `Overview`, encontre o worker que você acabou de criar, clique em `Edit Code`, exclua o arquivo original, faça o upload de `worker.js` e clique em `Deploy`.

    > [!NOTE]
    > Para carregar, clique primeiro em Explorer no menu esquerdo,
    > então clique com o botão direito na janela da lista de arquivos e encontre `Upload` no menu de contexto,
    > Por favor, consulte as capturas de tela abaixo. Não crie manualmente um caminho como `\worker.js` no editor. Se a salvação falhar com `No file system handle registered (\worker.js)`, volte à lista de arquivos do Explorador, clique com o botão direito e faça o upload do arquivo `worker.js`, e depois clique em `Deploy`.
    >
    > Referência: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker3](/ui_install/worker-3.png)

    ![worker-upload](/ui_install/worker-upload.png)

6. Clique em `Settings` -> `Variables and Secrets`, adicione variáveis como mostrado na imagem

    ![worker-var](/ui_install/worker-var.png)

    > [!NOTE] Nota
    > Para mais configurações variáveis, consulte a [Documentação de Variáveis do Worker](/pt-BR/guide/worker-vars).
    >
    > Note que as aspas mais externas não são necessárias para variáveis de formato de string
    >
    > Para `USER_ROLES`, por favor configure no seguinte formato: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`

    Lista de variáveis recomendadas

    | Nome da Variável              | Tipo        | Descrição                                                            | Exemplo                              |
    | -------------------------- | ----------- | ---------------------------------------------------------------------- | ------------------------------------ |
    | `PREFIX`                   | Texto        | Prefixo padrão para nomes de e-mails novos; pode ser omitido se não for necessário. | `tmp`                                |
    | `DOMAINS`                  | JSON        | Todos os domínios para e-mails temporários, suporta múltiplos domínios             | `["awsl.uk", "dreamhunter2333.xyz"]` |
    | `JWT_SECRET`               | Texto/Senha | Segredo para gerar JWT: o JWT é usado para login e autenticação    | `xxx`                                |
    | `ADMIN_PASSWORDS`          | JSON        | Senha do console administrativo: o acesso ao console não é permitido se não estiver configurado   | `["123", "456"]`                     |
    | `ENABLE_USER_CREATE_EMAIL` | Texto/JSON   | Permitir ou não aos usuários criar e-mails; não permitido se não configurado | `true`                               |
    | `ENABLE_USER_DELETE_EMAIL` | Texto/JSON   | Permitir que os usuários apaguem e-mails? Não permitido se não configurado | `true`                               |

    Gere um `JWT_SECRET` aleatório com `openssl rand -hex 32`. Se ativar o acesso por senha de administração, use um valor próprio em `ADMIN_PASSWORDS`.

7. Clique em `Settings` -> `Bindings`, clique em `Add Binding`, digite o nome como mostrado, selecione o banco de dados D1 que você acabou de criar, e clique em `Add Binding`

    > [!NOTE] Importante
    > Note que o nome de binding para `D1 Database` deve ser `DB` em maiúsculas. Se o binding for chamado `db`, `DATABASE` ou qualquer outro nome, `/open_api/settings` e `/admin/*` falharão; os sintomas comuns no frontend são o erro de inicialização do `map` ou o `Network Error`.

    ![worker-bindings](/ui_install/worker-bindings.png)

    ![worker-d1-1](/ui_install/worker-d1-1.png)

    ![worker-d1-2](/ui_install/worker-d1-2.png)

8. Clique em `Settings` -> `Triggers`. Aqui você pode adicionar seu próprio domínio ou usar o domínio `*.workers.dev` gerado automaticamente. Anote esse domínio, pois será necessário ao implantar o frontend posteriormente.

    > [!NOTE]
    > Abra o `url` do `worker`. Se ele exibir `OK`, a implantação foi bem-sucedida.
    >
    > Abra `/health_check`, se ele exibir `OK`, a implantação foi bem-sucedida
    >
    > Abra `/open_api/settings`; se retornar JSON, o endpoint de configurações públicas necessário para o frontend está funcionando. Verifique isso antes de implantar as Pages.

    ![worker3](/ui_install/worker-3.png)

9. Se você deseja ativar a funcionalidade de registro de usuário e precisar enviar verificação por e-mail, é necessário criar um cache `KV`. Você pode pular este passo se não for necessário.

    > [!NOTE] Importante
    > Se você deseja ativar a funcionalidade de registro de usuário e precisar enviar verificação por e-mail, é necessário criar um cache `KV`. Você pode pular este passo se não for necessário.
    >
    > Note que o nome do binding para `KV` aqui deve ser `KV`.

    Clique em `Storage & Databases` -> `KV` -> `Create Namespace`, como mostrado na imagem, e clique em `Create Namespace`.

    ![worker-kv](/ui_install/worker-kv.png)

    ![worker-kv-0](/ui_install/worker-kv-0.png)

    Então clique em `Settings` -> `Bindings`, clique em `Add Binding`, digite o nome como mostrado, selecione o KV que você acabou de criar, e clique em `Add Binding`

    ![worker-bindings](/ui_install/worker-bindings.png)

    ![worker-kv-1](/ui_install/worker-kv-1.png)

    ![worker-kv-2](/ui_install/worker-kv-2.png)

10. Configuração do Bot do Telegram

    > [!NOTE]
    > Se você não precisar do Telegram Bot, pode pular esta etapa

    Por favor, primeiro crie um Bot Telegram, então pegue o `token`, adicione o `token` ao `Variables and Secrets`, nome da variável: `TELEGRAM_BOT_TOKEN`

11. Se você quer usar a tarefa agendada para limpar e-mails na página de administração, você precisa adicionar uma tarefa agendada em `Settings` -> `Trigger Events` -> `Cron Triggers`.

    > [!NOTE]
    > Selecione a expressão `cron`, digite `0 0 * * *` (esta expressão significa correr diariamente à meia-noite), clique em `Add` para adicionar.
    >
    > Ativar a limpeza automática na página de administração sozinha não é suficiente. Você deve adicionar um Trigger do Cron para que o evento `scheduled` do Worker realmente seja executado. Quando o D1 atinge seu limite de tamanho, escreve falha com o `D1_ERROR: Exceeded maximum DB size`, novos e-mails não podem ser armazenados, e o sintoma é "o e-mail para de repente, apagando alguns e-mails faz funcionar novamente".

Antes de testar o recebimento, ative o Email Routing e aponte a regra Catch-all para o Worker implantado. [Configurar o roteamento](../email-routing)
