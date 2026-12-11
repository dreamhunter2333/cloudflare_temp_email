# Início rápido {#quick-start}

## Implantar com um agente de IA {#deploy-with-an-ai-agent}

Copie esta instrução para o seu agente de IA:

```text
Ajude-me a implantar dreamhunter2333/cloudflare_temp_email seguindo o guia oficial:
https://temp-mail-docs.awsl.uk/pt-BR/guide/quick-start
Primeiro, confirme minha conta da Cloudflare, o domínio de e-mail e se é uma implantação nova ou uma atualização.
Mostre o plano e os recursos que seriam alterados e aguarde minha confirmação antes de fazer mudanças. Não exponha segredos no chat nem em commits do Git.
Após a implantação, verifique o frontend e o backend e me informe os URLs.
```

## Antes de começar {#before-you-begin}

> [!IMPORTANT] É necessário ter um domínio primeiro
> Este projeto depende do Cloudflare Email Routing para receber e-mails, então **um domínio é um requisito essencial para a implantação**.
> Ative o Cloudflare Email Routing e configure os registros DNS necessários. Depois de implantar o Worker, encaminhe os e-mails para ele. Veja [Email Routing](./email-routing) para domínios raiz e subdomínios.
> Consulte [Cloudflare Email Routing](/pt-BR/guide/email-routing) para a configuração completa.

Você precisa de um... `good network environment` e um `Cloudflare account`Abra o [Cloudflare Dashboard](https://dash.cloudflare.com/)

Por favor, escolha um dos três métodos de implantação abaixo:

- [Implantar via Linha de Comando](/pt-BR/guide/cli/pre-requisite)
- [Implantar via Interface de Usuário](/pt-BR/guide/ui/d1)
- [Implantar via Github Actions](/pt-BR/guide/actions/pre-requisite)

### Você também pode consultar tutoriais detalhados fornecidos pela comunidade {#you-can-also-refer-to-detailed-tutorials-provided-by-the-community}

- [【Tutorial】Guia Amigável para Iniciantes para Criar seu Próprio E-mail Temporário da Cloudflare (E-mail de Domínio)](https://linux.do/t/topic/316819/1)

## Processo de Atualização {#upgrade-process}

Primeiro, confirme a sua versão atual, depois visite a [página de lançamento](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) e a [página de changelog](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md) para encontrar a sua versão atual.

> [!WARNING] Aviso
> Preste atenção ao `Breaking Changes` que requer `database SQL execution` ou `configuration changes`.

Então reveja todas as mudanças da sua versão atual em diante, note que `Breaking Changes` precisa de `database SQL execution` ou `configuration changes`, enquanto outras atualizações podem ser configuradas conforme necessário.

Então, consulte a documentação abaixo para usar `CLI` ou `UI` para redeployar o `worker` e `pages` sobre a implantação anterior.

A atualização não significa editar o código antigo que já está em execução na consola do Cloudflare. Significa reimplantar os artefatos da nova versão sobre a implantação existente do Worker e Pages:

- Se você usar implantação de UI, baixe a versão mais recente `worker.js` e `frontend.zip`, e depois faça o upload novamente usando o mesmo método de implantação.
- Se você usa o GitHub Actions, sincronize seu fork primeiro e execute novamente o fluxo de trabalho correspondente.
- Se o changelog listar alterações no banco de dados, execute a atualização em `Admin -> Quick Setup -> Database`, ou execute o SQL correspondente de acordo com o guia D1.
- Se o frontend ainda exibir um erro antigo após a atualização, teste em uma janela incógnita ou limpe a cache do navegador para que ele pare de carregar os recursos antigos do frontend.

### Implantação CLI {#cli-deployment}

- [Atualizar D1 por linha de comando](/pt-BR/guide/cli/d1)
- [Implantar Worker via Linha de Comando](/pt-BR/guide/cli/worker)
- [Implantar Páginas por Linha de Comando](/pt-BR/guide/cli/pages)

### Implantação de UI {#ui-deployment}

- [Atualizar D1 por meio da Interface do Usuário](/pt-BR/guide/ui/d1)
- [Implantar Worker por meio da Interface do Usuário](/pt-BR/guide/ui/worker)
- [Implantar Páginas por meio da Interface do Usuário](/pt-BR/guide/ui/pages)

### Implantação com Github Actions {#github-actions-deployment}

- [Como configurar Atualização Automática com Github Actions](/pt-BR/guide/actions/auto-update)
