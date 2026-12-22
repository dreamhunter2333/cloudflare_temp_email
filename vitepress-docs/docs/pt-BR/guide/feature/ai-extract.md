# Reconhecimento de e-mail com IA {#ai-email-recognition}

> [!NOTE]
> Esta funcionalidade é suportada a partir da versão v1.1.0
>
> Esta funcionalidade é inspirada no [projeto Alle](https://github.com/bestruirui/Alle/blob/62e74629ded0c7966c12d4e1c54f0bcc2e54f12c/src/lib/email/extract.ts#L54)

## Novos recursos {#features}

A função de reconhecimento de e-mails analisa automaticamente o conteúdo dos e-mails recebidos e extrai informações importantes. Ela suporta dois modos exclusivos:

| Modo | Extratos | Privacidade | Requer |
| ---- | -------- | ------- | -------- |
| `local` (padrão) | **Códigos de verificação** (auth_code) apenas | Regras integradas são executadas dentro do Worker; o conteúdo da mensagem **nunca é enviado para nenhum modelo de IA**. | Nada, zero custo |
| `ai` | Códigos de verificação, links de autenticação, links de serviço, links de assinatura, outros links | O conteúdo do e-mail é enviado para o modelo Workers AI no seu conta Cloudflare | Bind do Workers AI |

Tipos reconhecidos no modo `ai`:

- **Código de Verificação** (auth_code) - OTP, código de segurança, código de confirmação, etc.
- **Link de Autenticação** (auth_link) - Links para login, verificação, ativação e redefinição de senha
- **Link de Serviço** (service_link) - GitHub, GitLab, notificações de implantação e outros links relacionados a serviços
- **Link de Assinatura** (subscription_link) - Desinscrever-se, gerenciar links de assinatura
- **Outro Link** (other_link) - Outros links valiosos

Os resultados da extração são salvos automaticamente no campo `metadata` do banco de dados; o frontend pode exibir diretamente os códigos de verificação ou links extraídos, e os placeholders de push do Telegram e webhook reutilizam os mesmos resultados.

## Variáveis de Configuração {#configuration-variables}

| Nome da Variável              | Tipo      | Descrição                                                                                                                      | Exemplo                          |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `ENABLE_AI_EMAIL_EXTRACT`  | Texto/JSON | Se ativar o reconhecimento de e-mails (chave principal, necessária em ambos os modos)                                                        | `true`                           |
| `AI_EXTRACT_MODE`          | Texto      | Modo de reconhecimento: `local` usa apenas regras integradas; `ai` prefere o Workers AI. Por padrão é `local` quando não definido; qualquer outra valor gera um erro e omite o reconhecimento. | `local` |
| `AI_EXTRACT_MODEL`         | Texto      | Só no modo `ai`. Nome do modelo de IA, escolha entre [modelos que suportam o modo JSON](https://developers.cloudflare.com/workers-ai/features/json-mode/#supported-models) | `@cf/meta/llama-3.1-8b-instruct-fast` |

> [!WARNING] Atualizando de versões mais antigas
> Versões mais antigas usavam automaticamente o reconhecimento de IA sempre que uma associação de IA para Workers era configurada. Agora, quando `AI_EXTRACT_MODE` não está definido, as regras locais são usadas por padrão. Para continuar usando o reconhecimento de IA, defina explicitamente `AI_EXTRACT_MODE = "ai"`.

Os dois modos se comportam da seguinte forma:

- No modo `local`, a IA nunca é chamada, mesmo quando há configuração de vinculação de IA para os Workers
- No modo `ai`, o log registra um erro e omite o reconhecimento da mensagem quando a vinculação do Workers AI está ausente ou a chamada do modelo falha; ele não muda para as regras locais.
- No modo `ai`, a lista de endereços permitidos ignora apenas a chamada do Workers AI; as regras locais continuam sendo executadas para tentar extrair códigos de verificação

## Modo Regra Local (local) {#local-rule-mode-local}

- Extrair apenas os **códigos de verificação** (`auth_code`); os links não são extraídos
- Zero dependência, zero custo, funciona localmente dentro do Worker; o conteúdo da mensagem nunca sai do Worker
- Lê o **Assunto** e o corpo, então códigos no assunto (por exemplo, `123456 is your verification code`) são extraídos também.
- Suporta formatos comuns em chinês, inglês, japonês e coreano, além de russo, espanhol, português, francês, alemão, italiano, turco e hebraico, por exemplo:
  - Primeira palavra-chave: `验证码：123456`, `Apple ID代码为：724818`, `認証コードは 123456 です`, `인증번호 [123456]`, `Ваш код: 123456`
  - Código primeiro: `123456 是您的验证码`, `116352（动态验证码）`, `G-123456 is your Google verification code`, `123456 est votre code de sécurité`
  - Palavras entre palavra-chave e código: `Your OTP for payment of Rs 5000 is 482913`
- Suporta códigos com separadores, espaços, caracteres de largura zero ou dígitos de largura completa (por exemplo, `123-456`, `8 4 9 2 0 1`, `K9X-4B2`, `１２３４５６`); separadores e prefixos de letras como `G-` são removidos do resultado.
- Os códigos alfanuméricos devem conter um dígito; códigos apenas com letras (por exemplo, `QGFDAE`) não são reconhecidos, então palavras como `EXPIRED` nunca são consideradas como códigos.
- Rejeita automaticamente anos e datas `YYYYMMDD`, números com mais de 8 dígitos (por exemplo, números de telefone), decimais e valores, horários, dígitos em URLs e endereços de e-mail, além de códigos de promoção / rastreamento / pedido / referência / vale.
- Sem uma palavra-chave explícita, um número é reconhecido apenas em um e-mail de verificação quando está **sozinho em uma linha** ou imediatamente após "use / enter / 输入", portanto, números de ordem, linhas diretas e códigos de endereço postal não são confundidos com códigos.
- O assunto (até os primeiros 1000 caracteres) e o corpo são combinados, e apenas os primeiros 20000 caracteres do texto combinado são analisados, mantendo o tempo do CPU previsível para e-mails grandes

## Modo AI (ai) {#ai-mode-ai}

Recomendamos `@cf/meta/llama-3.1-8b-instruct-fast` como o modelo padrão, pois suporta o modo JSON usado por esta funcionalidade, e a Cloudflare diz que as variantes `-fast` permanecerão ativas. O modelo mais barato `@cf/meta/llama-3.1-8b-instruct-fp8-fast` não está listado atualmente como um modelo compatível com modo JSON, então não é recomendado para esta funcionalidade. O novo modelo recomendado da Cloudflare `@cf/zai-org/glm-4.7-flash` é adequado para cenários multilíngues, mas confirme o suporte à saída JSON estruturada no seu conta/região antes de usá-lo para esta funcionalidade. O modelo padrão anterior `@cf/meta/llama-3.1-8b-instruct` foi descontinuado pela Cloudflare em 2026-05-30 e não é mais recomendado.

### Limite de Comprimento do Conteúdo {#content-length-limit}

Para evitar os limites de tokens do modelo de IA, o comprimento máximo do conteúdo do e-mail para processamento é **4000 caracteres**. O conteúdo do e-mail que ultrapassar este limite será truncado antes da análise por IA.

### Bind de Workers AI {#workers-ai-binding}

Configure o binding do Workers AI em `wrangler.toml`:

Configure `AI_EXTRACT_MODE` na seção `[vars]` existente e o binding de IA na seção `[ai]` de nível superior.

```toml
[vars]
AI_EXTRACT_MODE = "ai"

[ai]
binding = "AI"
```

Ou adicione nas configurações do Worker do Dashboard da Cloudflare:
- **Nome da variável**: `AI`
- **Tipo**: Workers AI

## Endereço Lista Permitida (Opcional) {#address-allowlist-optional}

Para controlar custos e uso de recursos, você pode configurar uma lista de permissões de endereços na página **Configurações de Extração de IA** do console de administração. Quando ativado, apenas endereços de caixas postais correspondentes podem usar a extração do código de verificação do Workers AI ou os resumos e traduções [on-demand](#mail-processing) do site, inclusive quando o provedor configurado é a OpenAI ou o Claude. As regras de código de verificação local não são restritas; no modo `ai`, endereços fora da lista de permitidos ainda recorrem às regras locais.

### Configuração {#configuration}

- **Lista de Permissão Desativada**: A extração de IA do Worker pode processar todos os endereços de e-mail
- **Lista de Permissão Ativada**: O Workers AI é chamado apenas para endereços na lista de permissão; endereços fora dela ignoram o Workers AI e recorrem à extração do código de verificação local.

### Formato da Lista Permitida {#allowlist-format}

Uma endereço por linha, com wildcard `*` para corresponder a qualquer caractere:

- **Correspondência Exata**: `user@example.com` - Apenas corresponde a este e-mail específico
- **Domínio Wildcard**: `*@example.com` - Corresponde a todos os e-mails sob o domínio example.com
- **Wildcard de Usuário**: `admin*@example.com` - Corresponde a e-mails que começam com admin
- **Wildcard Anywhere**: `*test*@example.com` - Encontra e-mails que contêm test
- **Múltiplos Wildcards**: `admin*@*.com` - Corresponde a e-mails que começam com admin em qualquer domínio .com

### Exemplo de Configuração {#configuration-example}

```text
user@example.com
*@mydomain.com
admin*@company.com
```

Esta configuração chamará apenas o Workers AI para:
- `user@example.com` (correspondência exata)
- Todos os e-mails sob `@mydomain.com` (por exemplo, `test@mydomain.com`, `admin@mydomain.com`)
- Todos os e-mails começando com `admin` sob `@company.com` (por exemplo, `admin@company.com`, `admin123@company.com`)

## Resumos e traduções sob demanda {#mail-processing}

Defina `ENABLE_MAIL_PROCESSING = true` e configure um `MAIL_PROCESSING_PROVIDER` válido para exibir **Resumir** e **Traduzir** nas ações de e-mail. Os resumos podem ser descartados. A tradução substitui o tópico e o corpo no leitor. O modelo deve preservar o layout HTML e os links, mas os resultados podem variar. Selecione **Ver original** para voltar ao estado anterior. Ambos seguem o idioma da interface por padrão. Expanda **Mail AI Assistant** na parte inferior de **Configurações da caixa de correio** para escolher um idioma de tradução diferente; apenas este navegador salva a preferência. Abrir uma mensagem nunca chama o modelo. Os resultados não são salvos, a mensagem original permanece inalterada e não é necessária nenhuma migração de banco de dados.

| Provedor | Valor | Configuração |
| --- | --- | --- |
| Workers AI | `workers-ai` | Associe `AI` ao Worker. O modelo padrão é `@cf/meta/llama-3.1-8b-instruct-fast`. |
| OpenAI Chat Completions | `openai-chat` | Defina `MAIL_PROCESSING_MODEL` e o segredo `MAIL_PROCESSING_API_KEY`. |
| Respostas da OpenAI | `openai-responses` | Defina `MAIL_PROCESSING_MODEL` e o segredo `MAIL_PROCESSING_API_KEY`. |
| Mensagens de Claude | `claude-messages` | Defina `MAIL_PROCESSING_MODEL` e o segredo `MAIL_PROCESSING_API_KEY`. |

`ENABLE_MAIL_PROCESSING` controla apenas o serviço de resumo e tradução de IA do site. É desativado por padrão e não afeta `ENABLE_AI_EMAIL_EXTRACT`. Para um provedor externo, você pode, opcionalmente, definir `MAIL_PROCESSING_BASE_URL` como um prefixo de API HTTPS, como `https://api.openai.com/v1`; o Worker adiciona a caminho específico do protocolo.

Opcionalmente defina `MAIL_PROCESSING_SUMMARY_PROMPT` e `MAIL_PROCESSING_TRANSLATION_PROMPT` no Worker para substituir as instruções de estilo padrão de cada ação. A ação e a linguagem alvo ainda vêm da requisição.

Por padrão, o navegador fornece o assunto e o corpo do e-mail. Defina `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER = true` para que o Worker leia e analise a mensagem original após verificar a propriedade da caixa postal. O modelo recebe apenas o conteúdo necessário para a ação, não a mensagem bruta ou anexos separados. O HTML pode incluir links e conteúdo inline. Ambos os modos usam `MAIL_PROCESSING_MAX_INPUT_LENGTH` (24.000 caracteres por padrão); os limites de contexto e saída do modelo ainda são aplicados. Use a lista de permissões de endereço e o limiter de taxa do Worker nas implantações públicas; Solicitações de IA não contam para o limite diário compartilhado de IP existente.

O modelo do site usa a lista de endereços permitidos das configurações de extração por IA. Com a lista ativa, apenas as caixas postais correspondentes podem usá-lo. Com a lista inativa, todas podem usá-lo. Configure o modelo e as instruções do site no Worker.

### Modelos configurados no navegador {#custom-mail-models}

Defina `ENABLE_CUSTOM_MAIL_PROCESSING = true` para exibir o modelo personalizado em **Configurações da caixa de correio → Assistente de e-mail com IA**. As caixas postais com acesso ao modelo do site usam esse modelo por padrão. Ao salvar um modelo personalizado, ele passa a ser usado nos resumos e nas traduções. Ao removê-lo, o modelo do site volta a ser usado. A opção vem desativada e funciona mesmo quando o site não tem um modelo. Se o Worker não conseguir verificar o acesso ao modelo do site, o modelo personalizado fica indisponível até uma nova verificação bem-sucedida. A lista de endereços permitidos e a extração automática de códigos continuam funcionando normalmente.

Abra a configuração do modelo, selecione OpenAI Chat Completions, OpenAI Responses ou Claude Messages e informe a URL base HTTPS da API, o nome do modelo e uma chave de API dedicada. Inclua o prefixo de versão quando o provedor exigir. O navegador salva o perfil por caixa postal e guarda a chave apenas durante a sessão da aba. Use um provedor confiável e evite chaves principais de longa duração.

Por padrão, **Resumir** e **Traduzir** enviam o assunto e o corpo diretamente do navegador. O provedor precisa autorizar a origem do site e os cabeçalhos do protocolo via CORS. A tradução de HTML usa o leitor existente e pede ao modelo que preserve os links e o layout. O resultado depende do modelo.

O proxy do servidor exige HTTPS, mas não requer uma opção extra de compatibilidade. As solicitações dentro da mesma zona da Cloudflare seguem o roteamento atual do Worker e podem ir diretamente ao servidor de origem.

Informe um nome de host HTTPS público. O proxy não aceita endereços IP literais nem nomes de host locais. O navegador verifica a URL e a disponibilidade do proxy com `GET /api/mails/custom-model?baseUrl=...` antes de enviar o conteúdo e a chave para `POST /api/mails/:mail_id/custom-model`. O Worker valida a URL e a titularidade da caixa postal. Ele não segue redirecionamentos nem salva, armazena em cache ou registra o conteúdo ou a chave. Se o proxy estiver indisponível, desative a opção e salve para usar a conexão direta. A aplicação não alterna de modo automaticamente.

## Análise de saída por IA {#send-review}

O Worker impede o envio em caso de suspeita de phishing, falsidade ideológica, fraude ou spam, sem usar canais alternativos nem descontar saldo. Mensagens de administradores e códigos do sistema são isentos.

O provedor recebe nomes de exibição, assunto e corpo. A análise inclui o texto HTML oculto que permanece após a remoção das imagens. O texto dentro das imagens SVG é removido com elas. O Clef sinaliza pontuações ≥ 0,8. Falhas, tempo limite da solicitação ao modelo (15 s), excesso de solicitações ou JSON com mais de 24.000 caracteres também impedem o envio.

A análise se aplica a envios iniciados por usuários e exclui respostas automáticas. O Worker remove imagens HTML e mantém os links antes de verificar o tamanho. Rejeita mensagens sem texto nem links e entrega as aprovadas sem alterações. Falhas temporárias retornam HTTP 503 (SMTP 451).

[`AI_SEND_REVIEW_*`](../worker-vars) · `workers-ai` (`AI`) · `openai-chat` · `openai-responses` · `claude-messages`

Mantenha o modo de extração de e-mails recebidos (`AI_EXTRACT_MODE`) inalterado. Adicione estas variáveis à seção `[vars]` existente em `wrangler.toml`.

```toml
ENABLE_AI_SEND_REVIEW = true
AI_SEND_REVIEW_PROVIDER = "workers-ai"
AI_SEND_REVIEW_MODEL = "@cf/cloudflare/clef-flash"
```

Para o Workers AI, reutilize a vinculação chamada `AI`. Se ela não existir, adicione esta seção `[ai]` separada no nível superior.

```toml
[ai]
binding = "AI"
```
