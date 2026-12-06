<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email – Serviço gratuito de e-mail temporário

**Envie e receba e-mails temporários no seu domínio com a Cloudflare.**

<p>
  <a href="https://temp-mail-docs.awsl.uk/pt-BR/guide/quick-start"><img alt="Guia de implantação" src="https://img.shields.io/badge/Guia%20de%20implanta%C3%A7%C3%A3o-AC4200?style=for-the-badge&amp;logo=cloudflare&amp;logoColor=white"></a>
  <a href="https://mail.awsl.uk/"><img alt="Demo online" src="https://img.shields.io/badge/%E2%96%B6%20Demo%20online-176B57?style=for-the-badge"></a>
  <a href="https://t.me/cloudflare_temp_email"><img alt="Comunidade no Telegram" src="https://img.shields.io/badge/Comunidade%20no%20Telegram-147DA5?style=for-the-badge&amp;logo=telegram&amp;logoColor=white"></a>
</p>

⌨️ [Linha de comando](https://temp-mail-docs.awsl.uk/pt-BR/guide/cli/pre-requisite) · ☁️ [Painel da Cloudflare](https://temp-mail-docs.awsl.uk/pt-BR/guide/ui/d1) · ⚙️ [GitHub Actions](https://temp-mail-docs.awsl.uk/pt-BR/guide/actions/pre-requisite)

<p align="center">
  <a href="../../README.md">English</a> |
  <a href="../../README.ZH-CN.md">简体中文</a> |
  <a href="README.JA.md">日本語</a> |
  <a href="README.ES.md">Español</a> |
  <a href="README.PT-BR.md">Português (Brasil)</a> |
  <a href="README.DE.md">Deutsch</a>
</p>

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

<details>
<summary>Índice</summary>

- [Cloudflare Temp Email – Serviço gratuito de e-mail temporário](#cloudflare-temp-email--serviço-gratuito-de-e-mail-temporário)
  - [Guia de implantação](#guia-de-implantação)
  - [Demonstração](#demonstração)
  - [Visão geral](#visão-geral)
  - [Principais recursos](#principais-recursos)
  - [Arquitetura técnica](#arquitetura-técnica)
  - [Histórico de alterações](#histórico-de-alterações)

</details>

## Guia de implantação

[Documentação](https://temp-mail-docs.awsl.uk/pt-BR/) | [Guia de recursos](https://temp-mail-docs.awsl.uk/pt-BR/guide/features/overview) | [Implantação com GitHub Actions](https://temp-mail-docs.awsl.uk/pt-BR/guide/actions/github-action)

<a href="https://temp-mail-docs.awsl.uk/pt-BR/guide/actions/github-action">
  <img src="https://deploy.workers.cloudflare.com/button" alt="Implantar no Cloudflare Workers" height="32">
</a>

## Demonstração

Experimentar a caixa postal → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Caixa de entrada com uma mensagem de exemplo](../../vitepress-docs/docs/public/screenshots/inbox-pt-BR.webp)

<details>
<summary>Status do serviço</summary>

| Serviço | Monitoramento |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![Implantação do backend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![](https://uptime.aks.awsl.icu/api/badge/10/status) ![](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![](https://uptime.aks.awsl.icu/api/badge/10/ping) ![](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![Implantação do frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![](https://uptime.aks.awsl.icu/api/badge/12/status) ![](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![](https://uptime.aks.awsl.icu/api/badge/12/ping) ![](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## Visão geral

- **Sem custo** — Usa os serviços gratuitos da Cloudflare.
- **Desempenho** — Processa as mensagens com Rust e WebAssembly.
- **Interface responsiva** — Funciona em celulares e computadores e oferece vários idiomas.
- **Senha por caixa postal** — Proteja cada endereço individualmente.
- **Agentes de IA** — Acessam a caixa postal com a [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md) incluída.
- **Administração móvel** — Use o [CloudMail](https://github.com/Lur1N77777/CloudMail) para administrar o serviço e as caixas postais pelo Android.

> Este projeto destina-se ao aprendizado e ao uso pessoal. Não o utilize em atividades ilegais. Você é responsável pelas consequências do uso.

## Principais recursos

- **E-mail** — Leia, pesquise, encaminhe e envie mensagens com anexos. Use IA para extrair códigos, resumir e traduzir mensagens.
- **Endereços e contas** — Crie caixas postais nos seus domínios, proteja-as com senhas e vincule-as a contas com OAuth2 ou chaves de acesso.
- **Administração** — Configure funções, permissões de envio, filtros de spam e a limpeza agendada.
- **Integrações** — Use SMTP, IMAP, Telegram, webhooks, armazenamento compatível com S3 ou agentes de IA.
- A interface oferece seis idiomas: inglês, chinês simplificado, japonês, espanhol, português do Brasil e alemão.
- As mensagens da API do Worker estão disponíveis em inglês e chinês simplificado. Para os demais idiomas, a API usa o inglês.

[Lista completa de recursos](../features/FEATURES.PT-BR.md) · [Guia ilustrado de recursos](https://temp-mail-docs.awsl.uk/pt-BR/guide/features/overview)

## Arquitetura técnica

O frontend em Vue roda no Cloudflare Pages. O Cloudflare Workers processa os e-mails, o Cloudflare Email Routing entrega as mensagens recebidas e o D1 armazena os dados das caixas postais.

[Arquitetura, tecnologias e componentes](../architecture/ARCHITECTURE.PT-BR.md)

## Histórico de alterações

Consulte as novidades em [Histórico de alterações](../changelog/CHANGELOG.PT-BR.md).

<details>
<summary>Histórico de estrelas no GitHub</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Histórico de estrelas no GitHub" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>
