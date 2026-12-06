<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email – Serviço gratuito de e-mail temporário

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

**Envie e receba e-mails temporários no seu domínio com a Cloudflare.**

<details>
<summary>Índice</summary>

- [Cloudflare Temp Email – Serviço gratuito de e-mail temporário](#cloudflare-temp-email--serviço-gratuito-de-e-mail-temporário)
  - [Guia de implantação](#guia-de-implantação)
  - [Demonstração](#demonstração)
  - [Visão geral](#visão-geral)
  - [Principais recursos](#principais-recursos)
    - [Processamento de e-mails](#processamento-de-e-mails)
    - [Contas de usuário](#contas-de-usuário)
    - [Administração](#administração)
    - [Idiomas e interface](#idiomas-e-interface)
    - [Integrações e extensões](#integrações-e-extensões)
  - [Arquitetura técnica](#arquitetura-técnica)
    - [Infraestrutura](#infraestrutura)
    - [Tecnologias](#tecnologias)
    - [Componentes](#componentes)
  - [Histórico de alterações](#histórico-de-alterações)
  - [Comunidade](#comunidade)

</details>

## Guia de implantação

[Documentação](https://temp-mail-docs.awsl.uk/pt-BR/) | [Guia de recursos](https://temp-mail-docs.awsl.uk/pt-BR/guide/feature/overview.html) | [Implantação com GitHub Actions](https://temp-mail-docs.awsl.uk/pt-BR/guide/actions/github-action.html)

<a href="https://temp-mail-docs.awsl.uk/pt-BR/guide/actions/github-action.html">
  <img src="https://deploy.workers.cloudflare.com/button" alt="Implantar no Cloudflare Workers" height="32">
</a>

<details>
<summary>Registros DNS do Resend</summary>

- Se o provedor de DNS hospedar a zona `a.b.com`, remova o prefixo `b` do nome sugerido pelo Resend. Caso contrário, o registro ficará como `a.b.b.com` e a verificação falhará. Confira o MX depois de salvar o registro.

```bash
nslookup -qt="mx" a.b.com 1.1.1.1
```

</details>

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

### Processamento de e-mails

- [x] O analisador Rust/WASM processa rapidamente quase todas as mensagens, inclusive algumas que os módulos do Node.js não conseguem ler.
- [x] O Cloudflare Workers AI extrai códigos de verificação, links de autenticação, links de serviços e outros dados relevantes.
- [x] Crie caixas postais em subdomínios aleatórios de domínios base selecionados.
- [x] Envie mensagens com assinatura DKIM.
- [x] Envie e-mails por SMTP ou Resend.
- [x] Veja os anexos e visualize imagens.
- [x] Salve e exclua anexos no S3.
- [x] Detecte spam e configure listas de permissão e bloqueio.
- [x] Encaminhe mensagens para um endereço global.

### Contas de usuário

- [x] Use as credenciais para acessar novamente uma caixa postal.
- [x] Cadastre-se, entre e vincule endereços à conta. O sistema obtém as credenciais JWT para alternar entre as caixas vinculadas.
- [x] Entre por OAuth2 com GitHub, Authentik ou outros provedores.
- [x] Entre sem senha usando uma chave de acesso (passkey).
- [x] Defina domínios e prefixos por função de usuário.
- [x] Filtre os e-mails da conta por endereço e palavra-chave.

### Administração

- [x] Gerencie o serviço no painel administrativo.
- [x] Crie caixas postais sem prefixo pelo painel.
- [x] Consulte no painel administrativo os endereços vinculados a cada usuário.
- [x] Agende tarefas de limpeza com critérios diferentes.
- [x] Permita nomes personalizados e configure uma lista de nomes bloqueados pelo painel administrativo.
- [x] Proteja uma instalação privada com uma senha de acesso.

### Idiomas e interface

- [x] A interface oferece seis idiomas: inglês, chinês simplificado, japonês, espanhol, português do Brasil e alemão.
- [x] As mensagens da API do Worker estão disponíveis em inglês e chinês simplificado. Para os demais idiomas, a API usa o inglês.
- [x] Layout responsivo para celulares e computadores.
- [x] Integração com o Google Ads.
- [x] O Shadow DOM isola os estilos das mensagens.
- [x] Login automático com JWT na URL.

### Integrações e extensões

- [x] Bot do Telegram, notificações e mini app do Telegram.
- [x] O proxy permite enviar por SMTP e ler por IMAP em um cliente de e-mail.
- [x] Notificações e integração com outros serviços via webhooks.
- [x] Verificação com o Cloudflare Turnstile.
- [x] Limites de requisições para evitar abusos.
- [x] Agentes de IA podem ler e enviar e-mails com [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md). Consulte [o guia](https://temp-mail-docs.awsl.uk/pt-BR/guide/feature/agent-email.html).
- [x] [CloudMail](https://github.com/Lur1N77777/CloudMail) é um cliente Android da comunidade, feito com Expo e React Native. Usa a API compatível para administrar endereços e consultar mensagens recebidas, enviadas e sem destinatário conhecido. Inclui cópia rápida de códigos, tema OLED e agrupamento local.

## Arquitetura técnica

### Infraestrutura

- Banco de dados principal: Cloudflare D1.
- Interface web hospedada no Cloudflare Pages.
- Backend hospedado no Cloudflare Workers.
- Roteamento de e-mails com Cloudflare Email Routing.

### Tecnologias

- **Frontend**: Vue 3 + Vite + TypeScript
- **Backend**: TypeScript + Cloudflare Workers
- Análise de e-mail: Rust WASM (`mail-parser-wasm`).
- Banco de dados: Cloudflare D1 (SQLite).
- Armazenamento: Cloudflare KV e R2, com S3 opcional.
- Proxy SMTP/IMAP em Python.

### Componentes

- **Worker** — Serviço de backend.
- **Frontend** — Interface web em Vue 3.
- **Mail Parser WASM** — Analisador de e-mail escrito em Rust.
- **SMTP Proxy Server** — Proxy de e-mail em Python.
- **Pages Functions** — Middleware do Cloudflare Pages.
- **Documentação** — Site criado com VitePress.

## Histórico de alterações

Consulte as novidades em [Histórico de alterações](../changelog/CHANGELOG.PT-BR.md).

## Comunidade

- [Telegram](https://t.me/cloudflare_temp_email)

<details>
<summary>Histórico de estrelas no GitHub</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Histórico de estrelas no GitHub" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>
