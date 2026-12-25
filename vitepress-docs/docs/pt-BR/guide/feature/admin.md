# Painel administrativo {#admin-console}

> [!NOTE]
> É necessário configurar `ADMIN_PASSWORDS` ou `ADMIN_USER_ROLE` para acessar o console administrativo
> Configuração do papel de administrador: se o papel do usuário for igual a ADMIN_USER_ROLE, eles podem acessar a consola de administrador

Após implantar o aplicativo frontend, clique no logotipo no canto superior esquerdo 5 vezes ou acesse a rota `/admin` para entrar no Console de Administração.

É necessário configurar `ADMIN_PASSWORDS` no backend ou garantir que o papel do usuário atual seja `ADMIN_USER_ROLE`; caso contrário, o acesso à consola será negado.

## Exportação de Link de Criação e Login do Correio de Batida {#batch-mailbox-creation-and-login-link-export}

Em **Painel administrativo → Gerenciamento de caixas de correio → Criar endereço de e-mail**, mude o modo de criação de **Criação individual** padrão para **Criação em lote**. Selecione o domínio, o prefixo e o subdomínio aleatório/personalizado opcional, depois insira um número de lote de **1 a 100** (padrão 10) e clique em **Criar lote**. Cada caixa postal recebe um nome aleatório gerado pelo navegador. Modo único exibe o campo de nome; modo em lote exibe o campo de contagem. Ambos os modos compartilham as configurações de domínio.

A criação é realizada sequencialmente e exibe o progresso concluído/solicitado. Se a solicitação falhar, a criação é interrompida sem tentar novamente e preserva os sucessos confirmados. Uma solicitação interrompida pode já ter criado uma caixa postal com um resultado desconhecido; verifique a lista de caixas postais antes de iniciar outro lote. Sair da visualização interrompe futuros pedidos.

Clique em **Exportar CSV** para abrir o diálogo de exportação, escolha um formato e, em seguida, clique em **Baixar CSV** para baixar um arquivo CSV em UTF-8 contendo apenas `address` e `login_url`. Cada link abre a caixa postal criada neste frontend. Linhas bem-sucedidas se acumulam entre os lotes e permanecem quando mudamos os modos de criação, até que o **Limpar resultados** seja clicado ou você saia da visualização; elas são mantidas apenas na memória. Comutação de modos, configurações compartilhadas, exportação e limpeza não estão disponíveis durante a criação.

- **CSV seguro para planilhas** (`mailbox-login-links.csv`): para Excel ou Google Sheets. Uma célula que começa com `=`, `+`, `-`, `@`, tabulação ou retorno de carroca (por exemplo, um endereço de um `PREFIX`) é escrita com um `'` inicial, para que as planilhas a mantenham como texto. Os programas que lêem este arquivo veem o `'` como parte do valor.
- **CSV sem perda** (`mailbox-login-links-raw.csv`): para scripts e programas. Apenas citações padrão em CSV, então um parser de CSV retorna os endereços e links de login originais inalterados. Não abra em uma planilha se o endereço começar com um dos caracteres acima.

Qualquer pessoa que tenha um link de login pode acessar aquela caixa postal. Trate o CSV como credenciais de acesso à caixa postal e compartilhe-o de forma privada. As implantações privadas ainda exigem as credenciais de acesso ao site existentes; estas não estão incluídas na exportação.

## Senhas de Administrador vs Contas de Usuário {#admin-passwords-vs-user-accounts}

`ADMIN_PASSWORDS` é a senha para a Consola Administrativa. Não é uma conta de usuário do site.
e não corresponde a nenhum correio. Entrar com uma senha de administrador permite acesso
A consola, mas o próprio login não pode receber e-mails.

As contas de usuário do site são armazenadas na tabela `users` e utilizam o fluxo de login de usuário. Se um usuário pode
Receber e-mails depende se eles criaram ou configuraram uma caixa postal. Criar um usuário normal
Quem tem o e-mail de conta `admin@example.com` não recebe automaticamente permissões de administrador.

Se você deseja um conta de usuário para acessar o console de administração, configure `ADMIN_USER_ROLE` e atribua
Mesma função para aquele usuário na gestão de usuários.

![admin](/feature/admin.png)

## Estatísticas {#statistics}

A página de Estatísticas mostra os totais em todo o site para e-mails recebidos, caixas postais, usuários e e-mails enviados, além de caixas postais e usuários ativos nos últimos 7 e 30 dias. A atividade é baseada no horário da última atualização de cada registro.

Use o seletor de data para visualizar tendências de e-mails recebidos e enviados, criação de caixas postais e registros de usuários. Os gráficos contam registros mantidos por data UTC, e intervalos personalizados podem abranger até 30 dias.

## Ordenação da Lista de Caixa de E-mails {#mailbox-list-sorting}

**Admin Console → Mailbox Management → Mailboxes** suporta classificação de colunas. Clique no cabeçalho da coluna para alternar o ordenamento ascendente/descendente para:

- ID
- Endereço de e-mail
- Criado em
- Atualizado em
- Contagem de E-mails
- Enviar Contagem

Ao buscar endereços de e-mail, a paginação é automaticamente restaurada à página 1.

## Lista de bloqueio de remetentes {#received-email-sender-blocklist}

Abra **Gerenciamento de caixas de correio → Configurações globais de caixas de correio** e encontre **Palavras bloqueadas para receber e-mail**.

Digite o endereço do remetente ou parte dele, como `@example.com`. O Worker procura esse trecho no remetente do envelope SMTP e em todos os endereços do cabeçalho `From`. Ele diferencia maiúsculas de minúsculas e ignora nomes de exibição. Por padrão, recusa as mensagens correspondentes antes de analisar ou armazenar o corpo.

As palavras bloqueadas para nomes de caixa postal são verificadas separadamente na criação de endereços.

Para salvar uma lista de remetentes com pelo menos uma entrada pelo painel administrativo, é necessário um binding `KV`. Sem ele, a API retorna HTTP 400. Em uma implantação sem KV, configure a variável de ambiente [`BLACK_LIST`](../worker-vars#email-reception-related-variables) do Worker com palavras-chave separadas por vírgulas. As regras de correspondência são as mesmas.

Atualize todos os Workers que compartilham esse banco D1 e todas as interfaces conectadas. Para guardar mensagens que correspondam a qualquer uma das listas, atualize o D1 para `v0.0.15` no painel administrativo em **Configuração rápida → Banco de dados → Migrar banco de dados**. Após a migração, `GET /admin/account_settings` retorna `junkFolderAvailable: true`.

Bancos anteriores à versão `v0.0.4` sem a coluna `metadata` continuam recebendo mensagens na caixa de entrada. Até a migração, o encaminhamento mantém a mensagem original porque o Worker não consegue identificá-la com segurança para excluí-la.

Se um banco existente não tiver `db_version`, siga o [guia de atualização do D1](../ui/d1#update-database-schema). Confira o esquema, aplique os patches pendentes na ordem de lançamento e execute `POST /admin/db_migration`. Não inicialize um banco atualizado apenas parcialmente.

Se você executou `db/2026-12-24-mail-junk.sql` manualmente na versão `v0.0.14`, ainda precisa clicar em **Migrar banco de dados** para registrar a nova versão. O arquivo SQL atualiza apenas o esquema.

Em **Configurações globais de caixas de correio**, ative **Mover mensagens bloqueadas para Spam** (`emailRuleSettings.moveBlockedToJunk`) e clique em **Salvar** no topo da página.

Se endereços desconhecidos forem permitidos, somente administradores poderão ler o spam recebido antes do cadastro.

Para limpar as palavras-chave dos remetentes, consulte as configurações com `GET /admin/account_settings`. Preserve os outros valores, incorpore `{"fromBlockList": [], "clearFromBlockList": true}` às configurações completas e envie tudo com `POST /admin/account_settings`. Um array vazio por si só mantém as palavras-chave.

Omita `emailRuleSettings.moveBlockedToJunk` se não houver alteração. Isso protege apenas o valor atual dessa opção. Combine as demais mudanças com os outros administradores para evitar sobrescrever as atualizações com valores antigos. Se `verifiedAddressList` contiver valores e a vinculação `SEND_MAIL` tiver sido removida, restaure-a antes de salvar para evitar o erro HTTP 400.

As verificações configuradas de destinatários desconhecidos e autenticação do remetente continuam valendo. As mensagens em **Spam** não acionam encaminhamento, respostas automáticas, extração por IA nem notificações. Consulte a pasta na visualização completa da caixa de correio, na central do usuário ou no painel administrativo. A limpeza agendada inclui a caixa de entrada e a pasta Spam.

::: warning Retorno a uma versão sem a pasta Spam
Workers antigos podem exibir spam na caixa de entrada, enviá-lo durante um teste de webhook ou excluí-lo ao esvaziar a caixa de entrada de um endereço. Interfaces antigas podem abrir a prévia e carregar imagens externas automaticamente.

Desative a opção, clique em **Salvar** e aguarde a conclusão das entregas em andamento. Mantenha as novas versões ativas enquanto faz o backup de todas as mensagens de spam e as remove do D1, incluindo os fragmentos correspondentes em `raw_mail_chunks`. Volte à versão anterior somente após confirmar que não restam dados dessas mensagens.
:::

## Se o seu site é apenas para acesso privado, você pode desativar esta verificação {#if-your-website-is-for-private-access-only-you-can-disable-this-check}

`DISABLE_ADMIN_PASSWORD_CHECK = true`

Antes de ativar esta opção, aplique controles independentes de acesso a todas as rotas administrativas. A senha de administrador deixa de ser verificada. Qualquer pessoa com acesso às rotas, inclusive apenas com a senha do site, pode executar ações administrativas.

## Lista Negra / Lista Branca de IPs {#ip-blacklist-whitelist}

Configure o controle de acesso no Admin Console → **Configurações da Lista Negra de IPs**. Aplica-se a: criação de endereços, envio de e-mails, API de envio de e-mails externos, registro de usuários e endpoints de verificação de código.

### Lista de IPs Permitidas (Modo Estrito) {#ip-whitelist-strict-mode}

Quando ativado, **apenas** os IPs na lista branca podem acessar os endpoints protegidos; todos os outros recebem 403.

- Entradas simples: correspondência exata (sem subtexto), por exemplo `1.2.3.4`
- Entradas de Regex: use padrões ancorados, por exemplo `^192\.168\.1\.\d+$`
- IPs listadas em branco ignoram os checks de lista negra
- Se a whitelist estiver ativada, mas a lista estiver vazia, o servidor ignora a opção (fail-open para evitar bloqueio).

### Lista Negra de IPs {#ip-blacklist}

Quando ativado, IPs correspondentes recebem 403. Suporta correspondência de texto com subtexto ou regex.

### Lista Negra da Organização ASN {#asn-organization-blacklist}

Bloco pelo nome do ISP/proveedor, sem considerar maiúsculas ou minúsculas. Suporta correspondência de texto ou regex.

### Lista Negra de Impressões do Navegador {#browser-fingerprint-blacklist}

Bloqueie solicitações pelo cabeçalho `x-fingerprint`, com uma substring que diferencia maiúsculas de minúsculas ou uma expressão regular.

### Limite de Solicitações Diárias {#daily-request-limit}

O contador diário por IP requer um binding `KV`. Ele reinicia à meia-noite UTC e retorna 429 ao atingir o limite configurado (1 a 1.000.000). Solicitações simultâneas podem exceder esse limite.
