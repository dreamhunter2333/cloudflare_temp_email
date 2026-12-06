# Lista completa de recursos

[README](../readme/README.PT-BR.md) · [Guia ilustrado de recursos](https://temp-mail-docs.awsl.uk/pt-BR/guide/features/overview)

## Processamento de e-mails

- [x] O analisador Rust/WASM processa rapidamente quase todas as mensagens, inclusive algumas que os módulos do Node.js não conseguem ler.
- [x] O Cloudflare Workers AI extrai códigos de verificação, links de autenticação, links de serviços e outros dados relevantes.
- [x] Resuma e traduza mensagens com o modelo do site ou um modelo configurado no navegador, quando o site habilitar o recurso. [Configuração de IA para e-mails](https://temp-mail-docs.awsl.uk/pt-BR/guide/feature/ai-extract#mail-processing)
- [x] Crie caixas postais em subdomínios aleatórios de domínios base selecionados.
- [x] Envie mensagens com assinatura DKIM.
- [x] Envie e-mails por SMTP ou Resend.
- [x] Veja os anexos e visualize imagens.
- [x] Salve e exclua anexos no S3.
- [x] Detecte spam e configure listas de permissão e bloqueio.
- [x] Encaminhe mensagens para um endereço global.

## Contas de usuário

- [x] Use as credenciais para acessar novamente uma caixa postal.
- [x] Cadastre-se, entre e vincule endereços à conta. O sistema obtém as credenciais JWT para alternar entre as caixas vinculadas.
- [x] Entre por OAuth2 com GitHub, Authentik ou outros provedores.
- [x] Entre sem senha usando uma chave de acesso (passkey).
- [x] Defina domínios e prefixos por função de usuário.
- [x] Filtre os e-mails da conta por endereço e palavra-chave.

## Administração

- [x] Gerencie o serviço no painel administrativo.
- [x] Crie caixas postais sem prefixo pelo painel.
- [x] Consulte no painel administrativo os endereços vinculados a cada usuário.
- [x] Agende tarefas de limpeza com critérios diferentes.
- [x] Permita nomes personalizados e configure uma lista de nomes bloqueados pelo painel administrativo.
- [x] Proteja uma instalação privada com uma senha de acesso.

## Idiomas e interface

- [x] A interface oferece seis idiomas: inglês, chinês simplificado, japonês, espanhol, português do Brasil e alemão.
- [x] As mensagens da API do Worker estão disponíveis em inglês e chinês simplificado. Para os demais idiomas, a API usa o inglês.
- [x] Layout responsivo para celulares e computadores.
- [x] Integração com o Google Ads.
- [x] O Shadow DOM isola os estilos das mensagens.
- [x] Login automático com JWT na URL.

## Integrações e extensões

- [x] Bot do Telegram, notificações e mini app do Telegram.
- [x] O proxy permite enviar por SMTP e ler por IMAP em um cliente de e-mail.
- [x] Notificações e integração com outros serviços via webhooks.
- [x] Verificação com o Cloudflare Turnstile.
- [x] Limites de requisições para evitar abusos.
- [x] Agentes de IA podem ler e enviar e-mails com [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md). Consulte [o guia](https://temp-mail-docs.awsl.uk/pt-BR/guide/feature/agent-email).
- [x] [CloudMail](https://github.com/Lur1N77777/CloudMail) é um cliente Android da comunidade, feito com Expo e React Native. Usa a API compatível para administrar endereços e consultar mensagens recebidas, enviadas e sem destinatário conhecido. Inclui cópia rápida de códigos, tema OLED e agrupamento local.
