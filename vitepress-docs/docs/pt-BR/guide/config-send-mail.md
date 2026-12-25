
# Configurar o envio de e-mails {#configure-email-sending}

Receber e-mails não requer um canal de envio. Para enviar e-mails deste projeto, configure pelo menos um dos métodos a seguir. Os métodos podem coexistir; o sistema seleciona um canal para cada solicitação usando a prioridade na próxima seção.

| Método | O melhor para | Configuração necessária | Características |
|--------|----------|------------------------|-----------------|
| Cloudflare `send_email` binding | Implantações que já utilizam o Cloudflare Email Service e desejam menos dependências de terceiros | Bindagem `SEND_MAIL` e um domínio remetente inserido no Serviço de E-mail; um `SEND_MAIL_DOMAINS` não vazio restringe os domínios remetentes apenas para o canal de fallback | Integração com Direct Worker; o envio para destinatários arbitrários requer Workers Paid |
| Reenviar API | Adotando rapidamente um serviço de envio gerenciado | `RESEND_TOKEN` ou um `RESEND_TOKEN_<DOMAIN>` específico de domínio, além de um domínio de envio verificado no Resend | Configuração simples; cotas e restrições dependem do plano Resend |
| SMTP | Serviços SMTP existentes ou infraestrutura de envio autogestionada | `SMTP_CONFIG` | Muito personalizável; você mantém o serviço, as credenciais e a conectividade |

::: tip Recomendado
Use o binding `send_email` da Cloudflare como o canal padrão de envio. Em Workers Paid, ligue `SEND_MAIL` e conecte o domínio do remetente ao Email Service; assim, os domínios do remetente permitidos podem enviar diretamente para qualquer endereço externo. Com apenas o encaminhamento de e-mails, você pode enviar gratuitamente apenas para endereços de destino verificados na conta.

Workers Paid inclui 3.000 mensagens/mês, seguido por $0,35 por 1.000 mensagens.
:::

## Prioridade do Canal de Envio {#send-channel-priority}

Cada solicitação `/api/send_mail` corresponde a canais em ordem; **o primeiro hit envia**:

| Ordem | Condição | Canal | Deduz o saldo |
|-------|-----------|---------|----------------|
| 1 | `SEND_MAIL` vinculado **E** destinatário em `verifiedAddressList` | Vinculação Cloudflare (modo compatível) | Não se a entrega for direta |
| 2 | `RESEND_TOKEN` ou `RESEND_TOKEN_<DOMAIN>` definido | Reenviar API | Sim |
| 3 | O `SMTP_CONFIG` possui um registro para o domínio atual | worker-mailer SMTP | Sim |
| 4 | `SEND_MAIL` vinculado e domínio do remetente permitido por `SEND_MAIL_DOMAINS`, ou a lista está desativada/vazia (nenhum dos anteriores) | **Cloudflare ligando (recomendado primário)** | Sim |
| — | Nenhum dos acima | Lança exceção | — |

> [!NOTE]
> Defina o segredo `SEND_MAIL_FALLBACK_PROVIDERS` do Worker como um array JSON ordenado, por exemplo `[{"provider":"resend","resendToken":"re_..."},{"provider":"smtp","smtpConfig":{"example.com":{"host":"smtp.example.com","port":465,"secure":true,"authType":["plain","login"],"credentials":{"username":"...","password":"..."}}}}]`. Cada entrada usa um token próprio do Resend ou a configuração SMTP por domínio no formato de `SMTP_CONFIG`. Se o envio falhar, a próxima opção será tentada até que uma tenha sucesso. Se o tempo de resposta expirar após o aceite, a entrega poderá ser duplicada. Envios de reserva bem-sucedidos seguem as regras normais de débito do saldo.
>
> Adicione `"domains":["example.com"]` a uma entrada de contingência do Resend para exigir uma correspondência exata do domínio do remetente, ignorando diferenças entre maiúsculas e minúsculas e espaços no início e no fim. Sem `domains`, todos os domínios são aceitos. Com `[]`, a entrada é ignorada.
>
> Nas configurações de usuário da administração, mantenha o remetente principal e adicione os endereços em ordem em **Remetentes de verificação de reserva**. Use um domínio de envio configurado para cada endereço. Todas as tentativas usam o mesmo código de verificação. Quem tiver acesso à pasta de enviados da conta usada poderá ler o código. Os e-mails de verificação do sistema contam para o limite global sem descontar saldo do endereço remetente.

## Usando o binding `send_email` da Cloudflare (Recomendado) {#using-the-cloudflare-send-email-binding-recommended}

Disponível apenas ao implantar via CLI. Adicione a `wrangler.toml`:

```toml
# Send emails via the Cloudflare send_email binding
send_email = [
   { name = "SEND_MAIL" },
]
```

> [!warning] Importante
> O nome da binding deve ser `SEND_MAIL` — diferente do exemplo oficial `SEND_EMAIL` da Cloudflare.

Após os passos seguintes, você pode enviar diretamente para qualquer endereço externo:

1. Incluir o domínio remetente no Serviço de E-mail no Painel de Controle da Cloudflare (envio para destinatário arbitrário requer Workers Pagado)
2. Adicione o binding `send_email` mostrado acima em `wrangler.toml`
3. Implantar o Worker

Não é necessário nenhum variável de ambiente adicional por padrão. Para restringir o canal de fallback, defina `SEND_MAIL_DOMAINS` em um array JSON válido, como `["example.com"]`. Um array não vazio permite apenas os domínios do remetente listados; deixá-lo desativado ou vazio permite todos os domínios. Um valor JSON inválido é parseado como uma lista vazia e, portanto, permite todos os domínios, então não use um valor simples como `example.com`.

## Enviar E-mails Usando Resend {#send-emails-using-resend}

Registe-se em `https://resend.com/domains` e adicione registros DNS de acordo com as instruções.

> [!WARNING] Status do proxy de registro DNS no Cloudflare
> Reenviar registros CNAME de verificação de domínio **deve ser definido como apenas DNS** (nuvem cinza).
> O painel de controle do DNS da Cloudflare. Os registros de proxy (nuvem laranja) impedirão a Resend de
> concluindo a verificação, e uma única tentativa falha pode levar várias horas antes
> O Retry está disponível novamente. Veja [#515](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515).

Se o provedor DNS acrescentar automaticamente o nome da zona, informe o nome relativo. Para criar `a.b.example.com` na zona `b.example.com`, informe `a`. Após adicionar um registro MX, verifique o nome publicado:

```bash
nslookup -qt="mx" a.b.example.com 1.1.1.1
```

Crie uma `api key` na página `API KEYS`.

Em seguida, execute o comando a seguir para adicionar `RESEND_TOKEN` aos segredos:

> [!NOTE]
> Se você achar isso problemático, também pode colocar diretamente em texto simples sob `[vars]` em `wrangler.toml`, mas isso não é recomendado.

Se você implantou através da UI, você pode adicioná-lo sob `Variables and Secrets` na interface Cloudflare UI.

```bash
# Switch to worker directory
cd worker
wrangler secret put RESEND_TOKEN
```

Se você tem vários domínios com `api keys` diferentes, você pode adicionar vários segredos em `wrangler.toml`, chamado `RESEND_TOKEN_` + `<UPPERCASE DOMAIN WITH . REPLACED BY _>`, por exemplo:

```bash
wrangler secret put RESEND_TOKEN_XXX_COM
wrangler secret put RESEND_TOKEN_DREAMHUNTER2333_XYZ
```

## Enviar e-mails usando SMTP {#send-emails-using-smtp}

O formato de `SMTP_CONFIG` é o seguinte. **A chave deve ser o seu próprio domínio de envio**, e o valor é a configuração SMTP.

Para detalhes sobre o formato de configuração SMTP, consulte [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md).

> [!warning] Importante
> A chave JSON (por exemplo, `your-domain.com` no exemplo abaixo) deve ser substituída pelo **seu próprio domínio** — o domínio configurado na variável `DOMAINS`.
> Esta é uma das erros de configuração mais comuns. Não copie o domínio de exemplo diretamente.

```json
{
    "your-domain.com": {
        "host": "smtp.example.com",
        "port": 465,
        "secure": true,
        "authType": [
            "plain",
            "login"
        ],
        "credentials": {
            "username": "your-smtp-username",
            "password": "your-smtp-password"
        }
    }
}
```

**Referência de Campo:**

| Campo | Descrição |
|-------|-------------|
| chave (por exemplo, `your-domain.com`) | O domínio de envio deve corresponder a um domínio configurado em `DOMAINS`. |
| `host` | Endereço do servidor SMTP, por exemplo `smtp.mailgun.org`, `smtp.gmail.com`, ou seu servidor SMTP autohospedado |
| `port` | Porta SMTP, geralmente `465` (SSL) ou `587` (STARTTLS) |
| `secure` | Usar SSL/TLS ou não. Defina `true` para o porto 465 e `false` para o porto 587. |
| `authType` | Método de autenticação, geralmente `["plain", "login"]` |
| `credentials.username` | Nome de usuário para login no servidor SMTP |
| `credentials.password` | Senha de login do servidor SMTP |

Se você tiver **vários domínios** usando serviços SMTP diferentes, adicione várias chaves no mesmo JSON:

```json
{
    "domain-a.com": {
        "host": "smtp.mailgun.org",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@domain-a.com", "password": "xxx" }
    },
    "domain-b.com": {
        "host": "smtp.gmail.com",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@gmail.com", "password": "app-password" }
    }
}
```

Em seguida, execute o comando a seguir para adicionar `SMTP_CONFIG` aos segredos:

> [!NOTE]
> Se você achar isso problemático, também pode colocar diretamente em texto simples sob `[vars]` em `wrangler.toml`, mas isso não é recomendado.

Se você implantou através da UI, você pode adicioná-lo sob `Variables and Secrets` na interface Cloudflare UI.

```bash
# Switch to worker directory
cd worker
wrangler secret put SMTP_CONFIG
```

## Contas de Usuário, Caixas de Correio, Endereços de E-mail e Permissão para Enviar {#user-accounts-mailboxes-email-addresses-and-send-permission}

Esses conceitos estão relacionados, mas identificam objetos diferentes:

| Conceito | Descrição |
|---------|-------------|
| Conta de usuário | Acesse o centro de usuários e possa vincular e gerenciar várias caixas postais. O e-mail da conta não é automaticamente uma endereço de envio ou recebimento. |
| Caixa postal | O objeto visível para o usuário que contém uma caixa de entrada, e-mails enviados, capacidade de envio e configurações da caixa postal |
| Endereço de e-mail | O valor concreto que identifica uma caixa postal, como `name@example.com`. A caixa postal atual é autenticada por seu JWT de endereço. |
| Enviar permissão e saldo | Os registros de permissão e saldo em `address_sender` são gerenciados de forma independente **por endereço de e-mail**; os papéis do usuário configurados por `NO_LIMIT_SEND_ROLE` podem contornar os verificações de saldo de endereço. |

Várias endereços de e-mail vinculados ao mesmo conta de usuário, portanto, não compartilham permissão de envio ou saldo. Para solicitar permissão para um endereço:

1. Mudar para a caixa postal que precisa enviar e-mails
2. Abra a página **Enviar e-mail**
3. Clique em **Solicitar Acesso**

O pedido afeta apenas o endereço selecionado naquela hora. Após mudar para outro endereço, verifique o saldo desse endereço e solicite permissão separadamente, se necessário. Um endereço de e-mail também pode ter permissão para enviar sem estar vinculado a uma conta de usuário.

## Mecanismo de Envio de Saldo {#send-balance-mechanism}

Um endereço de e-mail precisa de seu próprio saldo de envio para enviar e-mails. O mecanismo de saldo funciona da seguinte forma:

D1 `v0.0.14` · `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE = true` · `DEFAULT_SEND_BALANCE = 5`

Com essa configuração, uma caixa vinculada recebe 5 créditos uma única vez se não houver registro de permissão de envio. Solicitações pendentes também impedem a concessão. Créditos automáticos constam como revisados e solicitações manuais ficam pendentes. Ao excluir a caixa, o registro existente é mantido como revogado, o envio é desativado e o saldo é zerado. Ao recriar a caixa, é possível solicitar nova análise com saldo zero. Só a exclusão do registro por um administrador restabelece o direito aos créditos iniciais.

1. **Auto-inicializa Quota Padrão**: Quando `DEFAULT_SEND_BALANCE > 0`, o sistema inicializa automaticamente a quota padrão quando o usuário abre a página de envio ou chama a API send-mail pela primeira vez.
2. **Solicitação de Manual**: Se `DEFAULT_SEND_BALANCE = 0`, altere para o endereço de e-mail de destino no frontend e clique em **Request Access** para criar um registro de acesso pendente para o endereço atual.
3. **Envio Ilimitado**: Os métodos a seguir podem contornar os verificações de saldo:
   - Adicione o endereço à "Lista de Endereços de Enviamento Sem Limite" no console administrativo
   - Configure a variável de ambiente `NO_LIMIT_SEND_ROLE` para especificar os papéis que podem enviar sem limites

> [!NOTE]
> O código adiciona créditos à caixa de destino. Uma caixa elegível sem registro recebe primeiro os créditos iniciais. Se a exclusão revogou um registro existente, após a recriação apenas os créditos resgatados são ativados. Somente um administrador pode reativar uma caixa desativada manualmente.
>
> O envio direto pelo canal de compatibilidade conta para os limites sem consumir saldo. Para remetentes sujeitos à verificação de saldo, envios bem-sucedidos pelos níveis 2 a 4 ou por um canal de reserva consomem saldo.
>
> Os limites de envio se aplicam a **todos** os canais de envio, incluindo os endpoints de envio administrativos.
>
> As janelas diária e mensal são calculadas em **UTC**.
>
> A implementação atual do limite é uma **proteção suave**. É adequada para o controle rotineiro de quotas, mas não deve ser considerada uma barreira de custo de bloqueio rigoroso em caso de erros de banco de dados ou alta concorrência.

## Envie e-mails para endereços de encaminhamento autenticados na Cloudflare {#send-emails-to-authenticated-forwarding-addresses-on-cloudflare}

Caso de uso típico: domínios não integrados ou usuários do plano gratuito do Workers.

Neste modo de compatibilidade, o correio é enviado via `SEND_MAIL` somente quando o destinatário está no administrador `Verified Address List`.
