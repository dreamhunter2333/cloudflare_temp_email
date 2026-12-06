# Conexões e integrações {#connections-and-integrations}

## Webhooks e filtros de mensagens {#webhooks-and-message-filters}

- Abra **Caixa de correio → Configurações de webhook**.
- Selecione um predefinido ou especifique um destino, método HTTP e modelo do corpo da solicitação.
- Use o filtro visual ou JSON para corresponder às mensagens selecionadas, verifique o filtro em relação a uma mensagem, e depois teste a notificação antes de salvar.
- Os administradores também podem configurar um webhook global ou uma lista de permissões de endereços.

[Campos, operadores e modelos](./webhook)

[![Editor de Webhook com predefinições e filtro visual](/screenshots/webhook-pt-BR.webp)](/screenshots/webhook-pt-BR.webp)

## Telegram {#telegram}

- Em **Admin → Bot do Telegram**, conecte seu bot e configure seus destinos de notificação.
- Os usuários podem vincular uma caixa postal, ler mensagens recebidas no Telegram e abrir a Mini App quando configurado.

[Configuração do bot, comandos e Mini App](./telegram)

[![Configurações de conexão e notificações do bot do Telegram](/screenshots/telegram-pt-BR.webp)](/screenshots/telegram-pt-BR.webp)

## Clientes de e-mail, a API e agentes de IA {#mail-clients-the-api-and-ai-agents}

| Conexão | Como usá-lo |
| --- | --- |
| SMTP e IMAP | Implante o proxy, configure seu host, portas e TLS, e depois adicione a caixa postal ao seu cliente de e-mail. SMTP envia mensagens e IMAP as lê. [Configuração do proxy](./config-smtp-proxy) |
| API de Caixa de Correios | [Criar um endereço](./new-address-api), usar suas credenciais para [ler e-mails](./mail-api) ou [enviar e-mails](./send-mail-api), e depois [remover o endereço](./delete-address) quando terminar. |
| Agente de IA | Em **Configurações da caixa de correio**, abra o painel de credenciais. Insira a URL base da API e as credenciais da caixa postal na habilidade incluída para ler mensagens processadas ou enviar uma resposta. [Configuração do agente](./agent-email) |

A janela de credenciais mostra as instruções de conexão para agentes de IA quando `ENABLE_AGENT_EMAIL_INFO` está ativo.

[![Configuração do agente de IA com credenciais de exemplo](/screenshots/agent-pt-BR.webp)](/screenshots/agent-pt-BR.webp)

![Configurações de conta IMAP e SMTP em um cliente de e-mail](/feature/imap.png)

## Roteamento, análise e extensões {#routing-parsing-and-extensions}

- Configure [Cloudflare Email Routing](../email-routing) para entregar mensagens recebidas ao Worker. Os operadores podem configurar um destino de encaminhamento global ou regras que correspondam a domínio, remetente e destinatário nas [configurações do Worker](../worker-vars).
- O parser Rust/WASM processa mensagens MIME e anexos. Para integrações que precisam de um parser separado, siga a [configuração do Worker de parser](./mail_parser_wasm_worker).
- Um Worker adicional pode processar mensagens através de um serviço RPC após o passo de webhook. [Extensão Worker](./another-worker-enhanced)
- As configurações de implantação do frontend incluem opções de Google Ads e análise. [Configuração do Google Ads](./google-ads) · [Variáveis do frontend](../frontend-vars)

[![Regras de encaminhamento por domínio, remetente e destinatário](/screenshots/forwarding-pt-BR.webp)](/screenshots/forwarding-pt-BR.webp)
