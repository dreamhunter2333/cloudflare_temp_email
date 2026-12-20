<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email – Serviço gratuito de e-mail temporário

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/pt-BR/" target="_blank">
    <img alt="Documentação" src="https://img.shields.io/badge/docs-grey?logo=vitepress">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest" target="_blank">
    <img alt="Versão no GitHub" src="https://img.shields.io/github/v/release/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/LICENSE" target="_blank">
    <img alt="MIT License" src="https://img.shields.io/github/license/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/graphs/contributors" target="_blank">
   <img alt="Colaboradores" src="https://img.shields.io/github/contributors/dreamhunter2333/cloudflare_temp_email">
  </a>
  <img alt="Linguagem principal" src="https://img.shields.io/github/languages/top/dreamhunter2333/cloudflare_temp_email">
  <img alt="Último commit" src="https://img.shields.io/github/last-commit/dreamhunter2333/cloudflare_temp_email">
</p>

<p align="center">
  <a href="https://hellogithub.com/repository/2ccc64bb1ba346b480625f584aa19eb1" target="_blank">
    <img src="https://abroad.hellogithub.com/v1/widgets/recommend.svg?rid=2ccc64bb1ba346b480625f584aa19eb1&claim_uid=FxNypXK7UQ9OECT" alt="Featured｜HelloGitHub" height="30"/>
  </a>
</p>

<p align="center">
  <a href="../../README.md">English</a> |
  <a href="../../README.ZH-CN.md">简体中文</a> |
  <a href="README.JA.md">日本語</a> |
  <a href="README.ES.md">Español</a> |
  <strong>Português (Brasil)</strong> |
  <a href="README.DE.md">Deutsch</a> |
  <a href="README.AR.md">العربية</a> |
  <a href="README.ZH-HANT.md">繁體中文</a> |
  <a href="README.FR.md">Français</a> |
  <a href="README.RU.md">Русский</a> |
  <a href="README.IT.md">Italiano</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/pt-BR/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#pt-br-guide"><img src="../assets/readme/buttons.svg#pt-br-guide" width="175" height="36" alt="Guia de implantação"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#pt-br-demo"><img src="../assets/readme/buttons.svg#pt-br-demo" width="137" height="36" alt="Demonstração"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#pt-br-telegram"><img src="../assets/readme/buttons.svg#pt-br-telegram" width="206" height="36" alt="Comunidade no Telegram"></picture></a>
</p>

> Este projeto destina-se ao aprendizado e ao uso pessoal. Não o utilize em atividades ilegais. Você é responsável pelas consequências do uso.

**Um serviço completo de e-mail temporário!**

- **Hospedagem própria** — Use o Cloudflare Workers para hospedar um serviço de e-mail temporário no seu domínio.
- **Envio e recebimento** — Envie e receba e-mails com anexos. Você também pode enviar por SMTP e ler por IMAP.
- **[Bot do Telegram](https://temp-mail-docs.awsl.uk/pt-BR/guide/feature/telegram)** — Gerencie endereços, leia e-mails e receba notificações de novas mensagens diretamente no Telegram.
- **Sem custo** — Usa os serviços gratuitos da Cloudflare.
- **Desempenho** — Processa as mensagens com Rust e WebAssembly.
- **Interface responsiva** — Funciona em celulares e computadores e oferece vários idiomas.
- **Senha por caixa postal** — Proteja cada endereço individualmente.
- **Agentes de IA** — Acessam a caixa postal com a [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md) incluída.
- **Administração móvel** — Use o [CloudMail](https://github.com/Lur1N77777/CloudMail) para administrar o serviço e as caixas postais pelo Android.

<details>
<summary>Histórico de estrelas no GitHub</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Histórico de estrelas no GitHub" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary>Índice</summary>

- [Cloudflare Temp Email – Serviço gratuito de e-mail temporário](#cloudflare-temp-email--serviço-gratuito-de-e-mail-temporário)
  - [Guia de implantação](#guia-de-implantação)
  - [Demonstração](#demonstração)
  - [Principais recursos](#principais-recursos)
  - [Arquitetura técnica](#arquitetura-técnica)
  - [Histórico de alterações](#histórico-de-alterações)

</details>

## Guia de implantação

### Implantar com um agente de IA

Copie esta instrução para o seu agente de IA:

```text
Ajude-me a implantar o Cloudflare Temp Email com este guia: liste primeiro os pré-requisitos e, ao terminar, informe as URLs do frontend e da API e os resultados da verificação.
https://temp-mail-docs.awsl.uk/pt-BR/guide/quick-start
```

<p>
  <a href="https://temp-mail-docs.awsl.uk/pt-BR/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#pt-br-terminal"><img src="../assets/readme/buttons.svg#pt-br-terminal" width="160" height="36" alt="Implantar pela CLI"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/pt-BR/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#pt-br-cloudflare"><img src="../assets/readme/buttons.svg#pt-br-cloudflare" width="264" height="36" alt="Implantar pelo painel da Cloudflare"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/pt-BR/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#pt-br-github-actions"><img src="../assets/readme/buttons.svg#pt-br-github-actions" width="232" height="36" alt="Implantar com GitHub Actions"></picture></a>
</p>

[Documentação](https://temp-mail-docs.awsl.uk/pt-BR/) | [Guia de recursos](https://temp-mail-docs.awsl.uk/pt-BR/guide/features/overview)

## Demonstração

Experimentar a caixa postal → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Caixa de entrada com uma mensagem de exemplo](../../vitepress-docs/docs/public/screenshots/inbox-pt-BR.webp)

<details>
<summary>Status do serviço</summary>

[Ver o status atual do serviço](https://uptime.aks.awsl.icu/status/temp-email)

| Serviço | Monitoramento |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![Implantação do backend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![Estado](https://uptime.aks.awsl.icu/api/badge/10/status) ![Disponibilidade](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![Latência](https://uptime.aks.awsl.icu/api/badge/10/ping) ![Tempo médio de resposta](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![Vencimento do certificado TLS](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![Tempo de resposta](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![Implantação do frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![Estado](https://uptime.aks.awsl.icu/api/badge/12/status) ![Disponibilidade](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![Latência](https://uptime.aks.awsl.icu/api/badge/12/ping) ![Tempo médio de resposta](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![Vencimento do certificado TLS](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![Tempo de resposta](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## Principais recursos

- **E-mail** — Leia, pesquise, encaminhe e envie mensagens com anexos. Use IA para extrair códigos, resumir e traduzir mensagens.
- **Endereços e contas** — Crie caixas postais nos seus domínios, proteja-as com senhas e vincule-as a contas com OAuth2 ou chaves de acesso.
- **Administração** — Configure funções, permissões de envio, filtros de spam e a limpeza agendada.
- **Integrações** — Use SMTP, IMAP, Telegram, webhooks, armazenamento compatível com S3 ou agentes de IA.
- A interface web e as mensagens da API do Worker estão disponíveis em onze idiomas: inglês, chinês simplificado, chinês tradicional, japonês, espanhol, português do Brasil, alemão, árabe, francês, russo e italiano.
- Se for solicitado um código de idioma não compatível, a API do Worker retorna mensagens em inglês.

[Lista completa de recursos](../features/FEATURES.PT-BR.md) · [Guia ilustrado de recursos](https://temp-mail-docs.awsl.uk/pt-BR/guide/features/overview)

## Arquitetura técnica

- **Interface web** — A caixa de entrada e o painel administrativo usam Vue 3, Vite e TypeScript no Cloudflare Pages. Pages Functions encaminha as requisições de API ao Worker.
- **E-mail e API** — Cloudflare Email Routing entrega mensagens recebidas ao Worker escrito em TypeScript. O Worker gerencia caixas de e-mail, contas e a API de administração.
- **Dados e armazenamento** — O D1 armazena mensagens e registros de caixas de e-mail. O KV guarda configurações como os filtros globais de remetentes. Quando configurado, o armazenamento compatível com S3, como o R2, permite baixar anexos.
- **Análise e clientes de e-mail** — O módulo Rust WebAssembly analisa mensagens MIME. Um proxy Python opcional conecta clientes SMTP e IMAP padrão à API do Worker.

[Arquitetura, tecnologias e componentes](../architecture/ARCHITECTURE.PT-BR.md)

## Histórico de alterações

Consulte as novidades em [Histórico de alterações](../changelog/CHANGELOG.PT-BR.md).
