# Configurar webhooks {#configure-webhook}

> [!NOTE]
> Se você quiser usar webhook, por favor conecte `KV` primeiro e configure a variável `worker` como `ENABLE_WEBHOOK = true`.
>
> Se você deseja que o webhook tenha capacidades mais fortes de análise de e-mails, consulte [Configurar o worker para usar WASM para análise de e-mails](./mail_parser_wasm_worker).

## Restrições de URL de webhook

As URLs de webhook devem ser endereços públicos `http`/`https` sem credenciais incorporadas. Localhost, endereços privados, de link local (incluindo metadados de nuvem) e outros IPs de uso especial são rejeitados ao ativar, testar ou entregar. Redirecionamentos não são seguidos: se uma URL existente depender de um redirecionamento, substitua-a pelo destino final. Um webhook desativado com uma URL antiga bloqueada ainda pode ser salvo (desligado), mas reativá-lo é rejeitado até a URL ser corrigida. Uma entrega com falha não impede o envio de outros webhooks do mesmo e-mail.

## Pré-requisitos {#prerequisites}

Você precisa configurar seu próprio `webhook service` ou usar um `third-party platform`, este serviço precisa ser capaz de receber pedidos `POST` e processar dados `json`.

Este projeto utiliza [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher) como um serviço de webhook de exemplo.

- Você pode usar o serviço oferecido pelo [msgpusher.com](https://msgpusher.com)
- Você também pode hospedar o serviço `message-pusher` em seu próprio servidor, consulte [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher).

## Admin Configurar Webhook Global {#admin-configure-global-webhook}

![Telegram](/feature/admin-mail-webhook.png)

## Admin Permitir que o e-mail use Webhook {#admin-allow-email-to-use-webhook}

![Telegram](/feature/admin-webhook-settings.png)

## Configurar Webhook para um E-mail Específico {#configure-webhook-for-a-specific-email}

![Telegram](/feature/address-webhook.png)

## Filtros de e-mail {#mail-filters}

![Editor de filtro de Webhook](/feature/webhook-filter.webp)

Adicione condições nas configurações do webhook de e-mail administrativo ou do webhook da caixa postal. Cada webhook avalia seu próprio filtro de forma independente. A incompatibilidade ignora apenas esse webhook; o armazenamento de e-mails, as listas negras, o encaminhamento e as notificações do Telegram não são afetados. Nenhuma nova variável de ambiente ou migração de banco de dados é necessária.

A expressão é armazenada em uma propriedade opcional `filter` junto com `url`, `headers` e `body`, e não dentro do template Body. Filtros ausentes ou `null` preservam o comportamento existente: enviar todas as mensagens. Os editores visual e JSON usam a mesma estrutura:

```json
{
  "filter": {
    "operator": "and",
    "children": [
      { "field": "from", "operator": "regex", "value": "@example\\.com>$", "options": { "flags": "i" } },
      {
        "operator": "and",
        "children": [
          {
            "operator": "or",
            "children": [
              { "field": "subject", "operator": "contains", "value": "ALERT" },
              { "field": "subject", "operator": "regex", "value": "^DOWN\\b", "options": { "flags": "i" } }
            ]
          },
          {
            "operator": "not",
            "children": [{ "field": "text", "operator": "contains", "value": "maintenance" }]
          }
        ]
      }
    ]
  }
}
```

No editor JSON da página, insira apenas a expressão dentro de `filter`, sem o invólucro `filter` externo.

A raiz e todos os filhos compartilham o mesmo seletor de tipo de regra: Condição, E, OU, NÃO. AND/OR tem exatamente dois espaços e NOT tem um; as crianças podem ser aninhadas. Os nós lógicos começam com slots vazios e regras incompletas não podem ser salvas. Remover um filho limpa seu espaço; remover a raiz desativa a filtragem. Mudar para AND/OR preserva as crianças; mudar para outro tipo inicia um novo nó.

Desativar o webhook preserva o filtro salvo anteriormente, ou nenhum filtro se nenhum existisse. A alteração não apaga o JSON ou os rascunhos visuais na página atual; reativar permite corrigir e salvar o rascunho.

### Campos e operadores {#fields-and-operators}

| Campo | Significado |
| --- | --- |
| `from` | Remetente analisado, idêntico a `${from}` no corpo, por exemplo `GitHub <notifications@github.com>`; use “contains” para corresponder a um nome ou endereço de e-mail |
| `to` | Endereço de entrega atual, não o cabeçalho "Para" |
| `subject` | Assunto processado |
| `text` / `html` | Texto simples/HTML processado; o conteúdo ausente é uma string vazia. Não busca conteúdo de MIME bruto ou anexos. |
| `header.List-ID`, etc. | Todos os valores de um cabeçalho nomeado; os nomes dos cabeçalhos são case-insensitive. Digite campos personalizados no seletor de campos |

- `and` / `or` exigem exatamente dois filhos; `not` exige exatamente um. Os filhos podem ser aninhados, e a raiz também pode ser uma condição de campo único. Os filhos não podem ser `null`; use o aninhamento para combinar três ou mais condições.
- O `regex` utiliza o `RegExp` nativo do JavaScript, com sensibilidade a maiúsculas por padrão. Opcional `options.flags`: `i` (ignorar maiúsculas/minúsculas), `m` (ancoras em múltiplas linhas), `s` (padrões de ponto correspondem a nova linha). São suportados referências de olhar à frente e de volta do JavaScript; o backend compila e valida expressões ao salvar. Os scripts do usuário nunca são executados.
- A regex nativa não garante um tempo de execução linear; o tamanho das regras e os limites de nós não eliminam os riscos de backtracking. Use expressões simples e evite repetições aninhadas ou outros padrões caros que possam consumir a CPU do Worker.
- Para cabeçalhos repetidos, qualquer valor correspondente satisfaz a condição; envolvê-lo em `not` exige que todos os valores não correspondam. Cabeçalhos ausentes são listas vazias e não correspondem a nenhum valor. O filtrado não inclui autenticação do remetente e não substitui SPF/DKIM/DMARC.
- Limitações: 8 níveis, 100 nós, 100 caracteres por nome de campo, 500 caracteres por valor. A interface frontend verifica apenas a estrutura, campos e chaves de opção suportados pelo editor; ela não compila expressões regulares. O backend valida a sintaxe de regex e as flags ao salvar ou verificar regras. Os erros são exibidos na página, sem substituir as configurações salvas. A ação de teste existente não é afetada pelos rascunhos de filtros.
- Falhas de parsing/avaliação ignoram o webhook e registram um erro; `not` não pode transformar falhas em correspondências. Configurações sem filtros mantêm o caminho antigo. Variáveis e renderização do corpo existentes permanecem inalteradas.

A remoção do anexo faz a reconstrução do e-mail usando o fluxo existente, e então restaura todos os cabeçalhos From originais na ordem original, em vez de substituir o remetente do envelope SMTP. Se a mensagem original não tiver um cabeçalho "De", a linha gerada é removida. Desaparecidos ou inválidos não impedem a remoção de anexos, e o filtro de entrega e os cheques de e-mail armazenados usam o mesmo `from` e `header.From`. Outros cabeçalhos, tópicos e corpo de codificação mantêm seu processamento existente, sem garantir igualdade byte a byte antes e depois da remoção; `to` sempre significa o endereço de entrega real.

### Operadores de texto e sensibilidade a casos {#text-operators-and-case-sensitivity}

Escolha o comportamento correspondente diretamente no seletor de operador do filtro; não há caixa de seleção separada para sensibilidade a maiúsculas/minúsculas:

| Invisível a maiúsculas (padrão) | Case-sensitive | Significado |
| --- | --- | --- |
| Igual a `equals` | Igual (Case sensitive) `equalsCaseSensitive` | corresponde ao campo inteiro |
| Contém `contains` | Contém (case sensitive) `containsCaseSensitive` | Encontre o texto em qualquer lugar no campo |
| Começa com `startsWith` | Começa com (caso sensível) `startsWithCaseSensitive` | Corrija o início do campo |
| Termina com `endsWith` | Termina com (caso sensível) `endsWithCaseSensitive` | Corrija o final do campo |

Por exemplo, um assunto de `DOWN service` corresponde ao valor `down` com **Contém**, mas não com **Contém (sensível ao caso)**. Alterar o valor para `DOWN` atende a ambos. Use **Verificar apenas → Especificar ID → Verificar apenas** na área de filtros para verificar sem enviar um request de webhook.

JSON e o seletor usam os mesmos operadores, sem opção de sensibilidade de caso adicional. Cole esta condição **Inclui (Sensível a caso)** diretamente no editor JSON:

```json
{ "field": "subject", "operator": "containsCaseSensitive", "value": "DOWN" }
```

Operadores de texto não aceitam `options`. Valores vazios são permitidos; por exemplo, **Equals** com uma string vazia corresponde a um corpo vazio. Expressões regulares usam `options.flags`; insira `i` para ignorar diferenças entre maiúsculas e minúsculas.

### Testes e reutilização {#testing-and-reuse}

**Check only** abre um diálogo dedicado na área de filtros, com seleção aleatória de e-mails ou ID especificados. Ele avalia o rascunho atual sem enviar um webhook. É necessário um e-mail real, e as verificações de propriedade da caixa postal se aplicam aos IDs selecionados.

O botão e o diálogo **Test** original mantêm seu comportamento: selecionar e enviar e-mails de forma independente usando o webhook configurado **sem aplicar filtros**, mesmo quando o filtro não corresponde ou seu rascunho é inválido. Use-o para testar a conectividade e a renderização do corpo. As duas ações têm estado independente de seleção de e-mail e carregamento. A e-mail recebida atualmente ainda usa o filtro salvo para decidir a entrega.

Os POST dedicados `/api/webhook/check_filter` e `/admin/mail_webhook/check_filter` aceitam apenas `{ "filter": expression, "mail_id": optionalMailId }` e retornam `{ "success": true, "matched": true/false }`. Nenhum URL, cabeçalhos ou corpo é necessário; nenhuma solicitação é enviada e nenhum link de anexo é gerado. Omitir o `filter` corresponde a todos os e-mails. É necessário um e-mail real, e as verificações de caixa postal só podem ler os e-mails dessa caixa postal.

Erros de análise JSON nos salvamentos de configurações, verificações de regras e testes de entrega utilizam o processador de erros global existente e retornam 500. JSON válido com estrutura de solicitação inválida retorna 400. Os salvamentos e verificações também rejeitam filtros inválidos, sem substituir as configurações salvas.

Os endpoints `/api/webhook/test` e `/admin/mail_webhook/test` existentes aceitam configurações, além do `mail_id` opcional, e mantêm suas consultas originais e fluxo de entrega, sem ler ou validar o `filter`. Sucesso retorna `{ "success": true }`; as respostas de falha de entrega permanecem inalteradas. Não existe o parâmetro `check_only`. Testes aleatórios sem e-mail mantêm o conteúdo original da amostra; `${to}` nos testes de administração permanece como `admin@test.com`.

O módulo de back-end genérico `worker/src/utils/filter.ts` expõe `compileFilter(expression, isFieldAllowed, operators)`, validando e compilando uma expressão em uma função que aceita campos de string/array de strings. Registre um compilador de parâmetros para expandir operadores. O mapeamento específico para e-mails e a filtragem da lista de entrega estão disponíveis ao lado das funções de processamento do webhook existentes em `common.ts`; os manipuladores de verificação estão nos arquivos de API de configuração do webhook existentes e são referenciados diretamente pelas rotas. O frontend genérico `FilterEditor.vue` aceita `v-model`, `fields` e `operators` (incluindo definições de editor de opções), sem depender de APIs de webhook. O `WebhookComponent.vue` existente configura campos, operadores e seu diálogo de verificação independente diretamente, sem um wrapper de filtro específico para webhooks. A função e o diálogo de entrega-test existentes permanecem inalterados. Outras funcionalidades podem fornecer sua própria configuração para reutilizar o editor.

## Exemplos de Modelo de Webhook {#webhook-template-examples}

### Bot de Push do Telegram {#telegram-bot-push}

Envie notificações por e-mail chamando diretamente a API do Bot do Telegram via webhook. Adequado para cenários em que você não deseja implementar a integração completa do Bot do Telegram ou precisa de um formato de push personalizado.

- **URL**: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage`
- **Método**: `POST`
- **Cabeçalhos**:

```json
{
    "Content-Type": "application/json"
}
```

- **Corpo**:

```json
{
    "chat_id": "YOUR_CHAT_ID",
    "text": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

> [!TIP]
> Para obter seu `chat_id`: envie uma mensagem para o Bot, depois acesse `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates` e procure o campo `chat.id` na resposta.

### Bot de Push do WeChat Work {#wechat-work-bot-push}

- **URL**: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=YOUR_KEY`
- **Método**: `POST`
- **Cabeçalhos**:

```json
{
    "Content-Type": "application/json"
}
```

- **Corpo**:

```json
{
    "msgtype": "text",
    "text": {
        "content": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
    }
}
```

### Push de Webhook do Discord {#discord-webhook-push}

- **URL**: `https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN`
- **Método**: `POST`
- **Cabeçalhos**:

```json
{
    "Content-Type": "application/json"
}
```

- **Corpo**:

```json
{
    "content": "**New Email**\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

## Formato de Dados Webhook {#webhook-data-format}

Insira os links de anexos diretamente no texto final:

- `${attachmentLinks}`: URLs simples para todos os anexos, uma por linha, sem filtragem de tipo de arquivo.
- `${attachmentMarkdownLinks}`: Links Markdown `[filename](URL)` para todos os anexos, um por linha, sem filtragem tipo arquivo.

Por exemplo, `{"content":"Attachments:\n${attachmentMarkdownLinks}"}`. As listas expandidas ficam vazias sem anexos ou um URL de back-end. A renderização do link é determinada pela plataforma que recebe o conteúdo. Os botões de teste do Webhook também suportam essas variáveis, usando os anexos do e-mail de teste selecionado.

`${attachments}` fornece um array JSON com todas as anexos, cada um com `filename`, `mimeType` e `url`. Insira este espaço reservado diretamente como um valor JSON, **sem aspas**:

```json
{"attachments": ${attachments}}
```

`{"attachments":[{"filename":"a.png","mimeType":"image/png","url":"https://temp-email-api.example.com/open_api/a/123/0/..."}]}`. E-mails sem anexos geram `[]`. As URLs de anexos usam BACKEND_URL e podem ser usadas diretamente. Os índices de anexos estão incluídos na assinatura, portanto, modificar um índice não permite o acesso a outro anexo. Os links são credenciais de acesso temporários: use HTTPS e evite compartilhá-los publicamente.

Para obter a URL, você precisa configurar o `FRONTEND_URL` do worker para o endereço do frontend, ou você pode criar a URL por conta própria usando `id` = `FRONTEND_URL + "?mail_id=" + id`

```json
{
    "id": "${id}",
    "url": "${url}",
    "from": "${from}",
    "to": "${to}",
    "subject": "${subject}",
    "raw": "${raw}",
    "parsedText": "${parsedText}",
    "parsedHtml": "${parsedHtml}",
    "attachments": ${attachments},
    "aiExtractType": "${aiExtractType}",
    "aiExtractResult": "${aiExtractResult}",
    "aiExtractResultText": "${aiExtractResultText}"
}
```

Quando a extração de e-mails com IA estiver ativada, os modelos de webhook podem usar os placeholders `aiExtractType`, `aiExtractResult` e `aiExtractResultText`. Eles são strings vazias quando nenhum resultado de extração está disponível.

Clique em **Teste** para escolher um e-mail aleatório (padrão) ou especificar um ID de e-mail. E-mails especificados ausentes retornam um erro sem recorrer a um e-mail aleatório. Os testes de caixa postal só podem usar os e-mails dessa caixa postal; os administradores podem selecionar qualquer e-mail. Os endpoints existentes `/api/webhook/test` e `/admin/mail_webhook/test` aceitam um inteiro positivo opcional `mail_id` no corpo da requisição. Ignorá-lo preserva a seleção aleatória. A UI envia este campo apenas para teste, sem salvá-lo na configuração do Webhook.

Cada `url` acessa diretamente o endpoint de anexo do backend. É assinado com `JWT_SECRET` e expira após 24 horas. As assinaturas utilizam 52 caracteres em minúsculas Base32, com verificação de assinatura sem considerar a casas do alfabeto e sem truncamento HMAC-SHA256. Arquivos que não sejam imagens PNG, JPEG, GIF ou WebP são disponibilizados para download. O endpoint não pode recuperar anexos após o e-mail ser excluído ou quando a configuração os remove antes do armazenamento.

Defina `BACKEND_URL = "https://temp-email-api.example.com"` no Worker para sua URL base pública (um slash final é suportado). Não é necessário um proxy frontend. As URLs de anexos ficam vazias quando não definidas; os links da página de e-mail continuam a usar `FRONTEND_URL`.

Quando `ENABLE_WEBHOOK` está desativado, o download de anexos retorna 403 mesmo que a assinatura não tenha expirado. As solicitações não chegam aos passos de busca ou análise no banco de dados de e-mails. O download de anexos não requer KV; a salvação e leitura da configuração de Webhook ainda requer KV.
