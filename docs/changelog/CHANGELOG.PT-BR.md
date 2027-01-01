<!-- markdownlint-disable-file MD004 MD024 MD033 MD034 MD036 -->
# Histórico de alterações

<p align="center">
  <a href="../../CHANGELOG.md">English</a> |
  <a href="../../CHANGELOG.ZH-CN.md">简体中文</a> |
  <a href="CHANGELOG.JA.md">日本語</a> |
  <a href="CHANGELOG.ES.md">Español</a> |
  <a href="CHANGELOG.PT-BR.md">Português (Brasil)</a> |
  <a href="CHANGELOG.DE.md">Deutsch</a> |
  <a href="CHANGELOG.AR.md">العربية</a> |
  <a href="CHANGELOG.ZH-HANT.md">繁體中文</a> |
  <a href="CHANGELOG.FR.md">Français</a> |
  <a href="CHANGELOG.RU.md">Русский</a> |
  <a href="CHANGELOG.IT.md">Italiano</a>
</p>

## v1.16.0(main)

### Novos recursos

- feat: |UI| Unificação da caixa de entrada e da central do usuário em uma única página: remoção do menu esquerdo no cabeçalho, movimentação de Administração e login/menu do usuário para a direita (oculto quando o sistema de usuários está desativado), nova barra de endereços com visão agregada de todas as caixas e abas modernas com suporte a todas as posições.
- feat: |UI| Conclui a migração e reformulação moderna de todas as telas do Painel Administrativo (Usuários, Configurações, OAuth2, Papéis, Configurações Globais, Códigos de Resgate, Worker Config, Telegram, Webhook, Extração IA, Lista Negra IP, Banco de Dados, Manutenção, Criação/Lote, Escrever, Estatísticas e Menu Móvel) com componentes próprios sem tags Naive UI.
- feat: |Interface| Abra a página Aparência pela barra superior ou pelo menu do celular. O botão de tema alterna entre os modos automático, claro e escuro. No computador, o botão mostra o modo selecionado.
- feat: |Interface| Modernização do layout do Painel Administrativo com barra lateral agrupada no desktop e menu móvel, atualizando Estatísticas, Caixas de Entrada, Criação/Criação em lote, E-mails/Enviados/Escrever e Controle de Acesso de Remetentes com cartões, diálogos e barras de pesquisa adaptados ao tema.
- feat: |UI| Modernização das páginas do Centro do Usuário (Gerenciamento de endereços, Caixa/Enviados/Compor do usuário, Configurações e diálogos Passkey, Vincular endereço e callback OAuth2) com cartões, diálogos e barras de busca adaptados ao tema.
- feat: |UI| Modernização das páginas da caixa postal (Compor e-mail, Configurações da caixa, Web Push, Resposta automática, Anexos S3, Endereços locais e Modo simples) com cartões, diálogos e controles adaptados ao tema.
- feat: |UI| Modernização dos componentes principais de e-mail (Caixa de entrada, Enviados, resumo, leitor e seletor de endereços) com barras de ferramentas, painéis divididos e diálogos adaptados ao tema.
- feat: |UI| Atualiza as telas de entrada (Login, Barra de endereço, Resgate e Sobre) com cartões adaptados ao tema, espaçamento aprimorado e modais responsivos.
- feat: |UI| Atualiza a barra superior, o rodapé e a estrutura da página com cabeçalho fixo, alternância rápida de tema e gaveta em tela cheia no celular com seletor de tema em três estados.
- feat: |UI| Adiciona os modos de tema Automático, Claro e Escuro com 5 predefinições integradas claras e escuras nas configurações de Aparência.
- feat: |E-mail| Permitir que cada canal de contingência do Resend seja limitado a domínios específicos do remetente.
- feat: |E-mail| Permite restringir o saldo inicial às caixas vinculadas e acompanhar a análise. A exclusão da caixa preserva a solicitação e desativa os envios.
- feat: |E-mail| Salve e reutilize modelos de e-mail personalizados neste navegador, separados por caixa de correio (#790).
- feat: |Web Push| Receba notificações de novos e-mails mesmo com a página fechada.
- feat: |Email| Adiciona análise opcional por IA para bloquear envios abusivos. Os e-mails de verificação do sistema contam para o limite global sem descontar saldo do endereço remetente.
- feat: |Email| Adiciona uma opção de reserva via Resend ou SMTP e uma lista suspensa de seleção múltipla para os remetentes de verificação de reserva. Envia e-mails de verificação no idioma do usuário.
- feat: |i18n| Adicionar suporte ao vietnamita (`vi`) na interface, nas mensagens do Worker, no Telegram e nos resumos e traduções de e-mails com IA.
- feat: |Frontend| Adicionar o frontend miuix_frontend.
- feat: |Administração| Defina a quantidade de letras aleatórias e um prefixo personalizado ao criar uma ou várias caixas de correio.
- feat: |Webhook| Melhorar o modelo do Bark para usar POST `/push` com `device_key` no corpo JSON em vez da URL; o conteúdo do e-mail não é mais incluído por padrão e as configurações de Webhook salvas permanecem inalteradas.
- feat: |i18n| Adicionar chinês tradicional, francês, russo e italiano à interface, ao Worker, ao Telegram e à documentação.
- feat: |i18n| Traduzir erros do Worker e a seleção de idioma do Telegram e adicionar a documentação em árabe
- feat: |Frontend| Adicione um idioma de interface em árabe (`ar`) com layout da direita para a esquerda, fontes compatíveis com árabe e tradução completa; o árabe também está disponível como idioma de destino para a tradução de e-mails.

### Correções de erros

- fix: |Frontend| Ocultar anúncios laterais abaixo de 1200 px e exibir avisos em tablets com até seis linhas e rolagem.
- fix: |Frontend| Ocultar os anúncios laterais no painel de administração em janelas com menos de 1440 px de largura para dar mais espaço às tabelas.
- fix: |Frontend| Os resultados e a paginação das permissões de envio seguem a última pesquisa enviada. No celular, o menu de ações abre no primeiro toque.
- fix: |Frontend| Alinhar o ícone e o botão de fechar do aviso com a primeira linha do texto.
- fix: |Frontend| Mantém visíveis os estados das permissões de envio e zera o total quando a pesquisa não encontra endereços.
- fix: |Frontend| Exibir as permissões de envio revogadas com um selo cinza no painel de administração.
- fix: |Frontend| O título e o botão de recolher a barra lateral permanecem visíveis ao rolar o menu de administração no computador.
- fix: |Frontend| Quando faltar espaço no cabeçalho do desktop, ocultar primeiro os rótulos de status e idioma e por último os da navegação principal.
- fix: |Frontend| A mensagem selecionada não cobre mais a barra de navegação ao rolar a página.
- fix: |Frontend| Adaptar os controles de escolha única à largura disponível e evitar que o filtro de e-mails quebre a linha antes do necessário e que a barra lateral se mova ao trocar de menu no painel de administração.
- fix: |Frontend| Manter o botão Aplicar totalmente acessível no seletor de datas das estatísticas administrativas em telas de pouca altura.
- fix: |Frontend| Evitar que as primeiras opções de idioma fiquem cortadas no menu em dispositivos móveis.
- fix: |Frontend| Abrir as mensagens recebidas e enviadas logo abaixo da barra superior do site em dispositivos móveis.
- fix: |Frontend| Evitar que o selo do painel administrativo seja cortado em telas estreitas.
- fix: |Frontend| Traduzir os nomes dos temas, substituir a aba Sobre duplicada pela página de suporte e redirecionar `/admin` para `/admin-portal` para evitar conflitos com a API.
- fix: |Frontend| Evitar o corte dos números de página ao redimensionar a janela e inverter as setas de paginação em layouts da direita para a esquerda.
- fix: |Frontend| Permitir a rolagem da página sobre os gráficos de estatísticas do painel administrativo, mantendo o zoom com Ctrl + roda do mouse.
- fix: |Frontend| Fixar as setas de paginação em uma única linha, usar toda a largura abaixo do ícone de avisos e remover o botão flutuante de voltar ao topo.
- fix: |E-mail| Itens vazios e espaços em volta das vírgulas em `BLACK_LIST` são ignorados. Uma vírgula no final não bloqueia mais todos os e-mails recebidos.
- fix: |Frontend| Exibir os detalhes e as ações das chaves de acesso sem rolagem horizontal em telas estreitas.
- fix: |Frontend| Exibir títulos longos de caixas de diálogo em várias linhas sem cortá-los em telas estreitas.
- fix: |Frontend| Indicar pastas vazias e mostrar a aba completa de configurações da caixa de e-mail mesmo em telas de 320 px. Remover as caixas excluídas da lista local.
- fix: |Frontend| Exibir o nome da caixa de e-mail e o domínio na mesma linha quando houver espaço, centralizar o Turnstile e mover o botão de atualização para o canto superior direito.
- fix: |Frontend| Voltar ao formulário de login quando não for mais possível criar uma caixa de e-mail e manter a seleção do teclado ao passar o cursor sobre opções desativadas.
- fix: |Frontend| Manter a URL de destino ao tentar novamente após uma falha no carregamento sob demanda de uma página.
- fix: |Frontend| Tentar carregar a folha de estilos principal novamente até três vezes sem recarregar a página.
- fix: |Frontend| Exibir os nomes completos dos modos e temas predefinidos na página de aparência em telas estreitas.
- fix: |Frontend| Alinhar o texto do aviso na página Sobre conforme a direção de leitura.
- fix: |API| Retornar HTTP 400 quando o corpo da requisição contiver JSON inválido.
- fix: |i18n| Exibir o chinês simplificado em primeiro lugar e o inglês em segundo nos menus de idiomas sem alterar a detecção do idioma do navegador.
- fix: |Telegram| Ao bloquear ou desbloquear o bot, a mudança de status é confirmada sem enviar mensagens ao usuário, evitando erros e novas tentativas de entrega do webhook.
- fix: |Reenvio de E-mails| Se um destino de `FORWARD_ADDRESS_LIST` falhar (por exemplo, por não estar verificado), o reenvio continua para os demais endereços.
- fix: |Frontend| Evita que o aviso do site cubra o menu de idiomas.
- fix: |Frontend| Os avisos do site com ícone de megafone cinza aparecem na parte inferior em janelas com menos de 768 px de largura e no canto superior direito a partir de 768 px.
- fix: |Frontend| Os textos de links e URLs longos extraídos pela IA agora ocupam várias linhas na leitura de e-mails no celular.
- fix: |Frontend| Se um módulo do frontend falhar ao carregar após a implantação, o carregamento será repetido 1, 3 e 8 segundos após a primeira falha, no máximo três vezes por minuto.
- fix: |Frontend| O Cloudflare Pages retorna HTTP 404 para arquivos ausentes em `/assets/`.
- fix: |Administração| Evita solicitações duplicadas ao alterar o tipo ou pesquisar códigos de resgate a partir da segunda página.
- fix: |E-mail| Registrar por que `/user_api/verify_code` rejeita uma solicitação com HTTP 400.
- fix: |E-mail| Registrar por que `/api/new_address` rejeita uma solicitação com HTTP 400.
- fix: |E-mail| Se os créditos de envio não carregarem, ainda é possível excluir modelos locais e tentar novamente em ambas as interfaces.
- fix: |E-mail| Consultar os créditos de envio separadamente para permitir o acesso à caixa de entrada antes da migração do status de aprovação.
- fix: |Web Push| Uma falha ao cancelar as notificações não impede mais a saída da caixa de correio. O miniaplicativo do Telegram oculta as configurações do Web Push e mantém as inscrições do navegador ao desvincular uma caixa de correio.
- fix: |Frontend| Ao abrir «Enviar e-mail», as credenciais expiradas da conta não são reutilizadas e a sessão da caixa de entrada permanece ativa.
- fix: |Frontend| Atualizar o Turnstile se a criação da caixa de correio falhar e aguardar um novo token antes de tentar novamente.
- fix: |Proxy IMAP| Enviar no STARTTLS a cadeia de certificados completa de `imap_tls_cert` e não apenas o certificado final, para que os clientes não falhem mais com "unable to get local issuer certificate" ao usar um PEM fullchain.
- fix: |Autenticação| Aplicar o limite de requisições por IP configurado ao login com senha de caixas de e-mail e contas de usuário e comparar as senhas em tempo constante. A comparação em tempo constante também se aplica às senhas de administração e de acesso ao site.
- fix: |Frontend| Remover espaços e quebras de linha no início e no fim da credencial antes de entrar na caixa de correio.
- fix: |Caixa postal| Caixas postais na lista de permissões podem usar um modelo personalizado no lugar do modelo padrão do site.
- fix: |Caixa postal| Basta ativar `ENABLE_CUSTOM_MAIL_PROCESSING` para usar o proxy com modelos personalizados, sem alterar o roteamento do Worker.
- fix: |Webhook| Bloquear SSRF por URLs de webhook configuradas pelo usuário: ao ativar, testar e entregar, apenas URLs http/https públicas sem credenciais incorporadas são aceitas, redirecionamentos não são mais seguidos (substitua URLs que redirecionam pelo destino final), um webhook antigo desativado ainda pode ser desligado e uma entrega com falha não suprime mais as outras.
- fix: |Frontend| Manter o menu de idiomas da interface em árabe dentro da tela em computadores e celulares.
- fix: |Configuração| Usa o valor padrão para configurações numéricas inválidas ou não finitas (como uma string vazia, `12abc` ou `Infinity`), mantendo o valor inteiro anterior de strings numéricas como `1e3`.
- fix: |Telegram| Continuar enviando notificações de e-mail pelo Telegram aos outros destinatários quando o envio para um chat falha.
- fix: |Webhook| Usar o corpo HTML como fallback quando o e-mail não tem parte de texto, para que `${parsedText}` não fique vazio em e-mails somente HTML; manter as URLs dos links ao converter HTML em texto.

### Melhorias

- perf: |Caixa de entrada| A caixa de entrada principal e o modo simples não contam os e-mails por padrão. Ative “Mostrar o total de páginas” em Aparência para usar o total na paginação.
- docs: |Docs| Adicionar uma introdução e um guia de implantação da interface de três painéis do Miuix.
- docs: |Docs| Adicionar ao README e ao guia de início rápido uma instrução copiável para implantar com um agente de IA.

## v1.15.0

### Novos recursos

- feat: |Caixa postal| Ative resumos e traduções com modelos personalizados usando `ENABLE_CUSTOM_MAIL_PROCESSING` (desativado por padrão). A conexão padrão é direta pelo navegador. Também é possível usar um proxy no servidor para endereços HTTPS públicos de modelos.
- feat: |Caixa postal| Opcionalmente ler e resumir e traduzir e-mails armazenados (desativado por padrão); ambos os modos compartilham um limite de entrada do modelo configurável, que é 24.000 caracteres por padrão.
- feat: |Caixa postal| Adicione resumos sob demanda e traduções no local, incluindo e-mails em HTML. Os leitores podem voltar para o original enquanto o resumo está carregando, e mudar entre leitores de desktop e móvel restaura o original. Ative o serviço de IA do site com `ENABLE_MAIL_PROCESSING` (desativado por padrão). Suporta Workers AI, OpenAI Chat Completions, OpenAI Responses e Claude Messages, e utiliza a lista de permissões de endereços de IA existente. A linguagem de tradução pode ser selecionada nas Configurações do Mailbox (#1243, #1244).
- feat: |Caixa postal| Adicione a bandeira de recursos `ENABLE_ADDRESS_EXPIRY` (padrão `false`); quando ativada, suporte a opcional `expiresAt` de expiração ao criar endereços via API (`/api/new_address`, `/admin/new_address`) e UI web (padrão: nunca expira); imponha a expiração na autenticação de caixas postais compartilhadas e nas verificações de usuários com um único endereço; e limpe endereços expirados em lotes cron limitados; atualize o esquema do banco de dados para `v0.0.11` (migre o banco de dados antes de ativar; a exclusão real depende do cron e do progresso da limpeza; desativar interrompe a aplicação da expiração e a limpeza sem apagar os prazos salvos; implantações existentes devem executar `Admin -> Quick Setup -> Database -> Migrate Database`, ou `db/2026-11-18-address-expires-at.sql` se já estiverem na versão `v0.0.10`).
- feat: |Armazenamento de e-mails| Adicione `ENABLE_RAW_MAIL_CHUNKS` (desativado por padrão): quando ativado, e-mails cujo conteúdo bruto (ou dados gzip) excede 1.000.000 bytes são armazenados em blocos em uma nova tabela `raw_mail_chunks`, evitando o limite de 2MB de linhas do D1; a linha do e-mail e todos os blocos são escritos em um único lote, reorganizados em ordem ao serem lidos e removidos por meio de chaves estrangeiras em cascata quando o e-mail, endereços ou e-mails expirados são excluídos; e-mails menores e e-mails novos, enquanto a bandeira estiver desativada, mantêm o formato existente, e e-mails em blocos permanecem legíveis após a desativação da bandeira; o esquema de banco de dados `v0.0.12` é necessário apenas para habilitar escrita em blocos (`Admin -> Quick Setup -> Database -> Migrate Database`, ou `db/2026-11-23-raw-mail-chunks.sql` se já estiver na versão `v0.0.11`; até então, e-mails grandes são armazenados como antes, mesmo com a bandeira ativada).

### Correções de erros

- fix: |Administração| Após recarregar, aguarda a verificação da função da conta antes de exibir a janela de senha do administrador.
- fix: |E-mails enviados| Sanitiza o HTML antes de exibir prévias de e-mails enviados no desktop e em dispositivos móveis.
- fix: |Telegram| Adiciona autenticação opcional ao webhook do Telegram e mantém a URL existente. Preserva as respostas à API do bot enviadas na resposta do webhook.
- fix: |CI| Limitar a leitura o acesso do fluxo de trabalho do PR-Agent ao conteúdo do repositório.
- fix: |Internacionalização do frontend| Escapar o caractere literal `@` como `{'@'}` nas mensagens de en, zh, de, es, ja e pt-BR, incluindo o texto de exemplo `forward@example.com` e a dica sobre o formato do endereço de e-mail no OAuth2. Isso evita o erro «Invalid linked format» do vue-i18n. O novo teste renderiza todas as mensagens de todos os idiomas.
- fix: |Envio de e-mails| `/admin/send_mail_by_binding` aceita anexos com `encoding: "base64"` e decodifica-os em bytes antes de entregá-los para `SEND_MAIL`, de modo que os destinatários não recebam o texto em base64 como arquivo; anexos sem marcação permanecem inalterados
- fix: |Worker| Registre a causa subjacente quando a criação de endereço retorna um erro genérico.
- fix: |Caixa postal| Aumente o tempo de espera compartilhado e o limite de saída do modelo para resumos e traduções de e-mails.
- fix: |Caixa postal| Renderar mensagens de formato único no formato original, evitar fundo branco para e-mails de texto simples no modo escuro, e mostrar a opção de formato apenas quando ambos os conteúdos estiverem presentes
- fix: |Caixa postal| Traduza a coluna de expiração da caixa postal nas listas de administradores e usuários para espanhol, português do brasil, japonês e alemão
- fix: |Proxy SMTP| Envie `basic_password` como `x-custom-auth` ao enviar e-mails, para que o SMTP não falhe com 401 quando o worker definir `PASSWORDS`.
- fix: |Caixa postal| Com o `ADDRESS_REGEX` padrão, os nomes de endereço fornecidos manualmente, inclusive pela API, são convertidos para minúsculas antes da filtragem, de modo que `Alice` cria `alice@...` em vez de `lice@...`; as regras personalizadas do `ADDRESS_REGEX` permanecem inalteradas.

### Melhorias

- docs: |Documentação| Corrigir os comandos de implantação, os requisitos de credenciais e bindings e os exemplos de API nos seis idiomas.
- docs: |Documentação| Resumir a arquitetura no README, incluir um link para os detalhes em `docs/architecture/` e mostrar a caixa de entrada no modo claro em cada idioma. Salvar as novas capturas da documentação em WebP sem perdas.
- docs: |Documentação| Manter a introdução e colocar os emblemas do repositório e o seletor de idioma antes dela, adiantar o histórico de estrelas e colocar os acessos à implantação, à demonstração e à comunidade abaixo do seletor de idioma e incluir links diretos para os três métodos no guia de implantação. Agrupar os botões em cinza azulado dos seis idiomas em dois SVGs, um para cada tema. Destacar o guia de implantação com o laranja da Cloudflare. Identificar o idioma ativo do README e adicionar texto alternativo aos indicadores de status do serviço. Mover a lista completa para documentos separados e as notas de DNS do Resend para o guia de envio.
- docs: |Documentação| Usar barras laterais próprias nos guias de implantação e de recursos, com os mesmos artigos. Encurtar os passos dos guias ilustrados e separar endereços de contas de usuário. Usar o mesmo commit na preparação e publicação da versão no GitHub.
- docs: |Documentação| Exibir os resumos da versão em chinês e inglês agrupados por tema. O agente redige o anúncio para o Telegram e o script envia o texto final.
- docs: |Documentação| Revisar as traduções para japonês, espanhol, português do Brasil e alemão, corrigir os links por idioma e restaurar os exemplos de implantação.
- docs: |Documentação| Faça do inglês o README e o changelog padrão. Publique READMEs completos, histórias de lançamento e guias de implantação em seis idiomas, com capturas de tela localizadas da caixa postal e explicações ilustradas das funcionalidades.
- feat: |Análise de e-mails| Exponha o formato de corpo original como `bodyFormat` em ambos os pacotes WASM, excluindo anexos e preservando a saída de corpo existente
- feat: |Caixa postal| Mostre uma etiqueta de status `Expired (Pending Deletion)` no Admin. `Mailbox Management -> Mailboxes` e listas de caixa postal do usuário para caixas postais expiradas aguardando limpeza manual ou programada.
- refactor: |Análise de e-mails| Extraia a análise de e-mails do backend para um módulo compartilhado, sem alterar o comportamento de análise ou a seleção de WASM
- refactor: |Expiração do endereço| Extraia os verificadores de expiração compartilhados, remova consultas duplicadas e as embalagens de fallback, valide o formato e o fuso horário de `expiresAt` (uma data futura válida antes de 2100 UTC), exclua `expires_at` das respostas de criação e adicione a coluna de expiração apenas durante a migração de versão.
- docs: |Configurações da conta| Distinguir o bloqueio de nomes na criação de caixas postais do bloqueio de remetentes e explicar que as mensagens correspondentes são rejeitadas e não vão para a lixeira (#983)
- docs: |Configurações da conta| Corrigir o caminho do menu para bloqueio de remetentes e documentar o requisito de KV ao salvar e a alternativa `BLACK_LIST`.

## v1.14.0

### Novos recursos

- feat: |Reenvio de E-mails| Adicione filtros de regex para endereço do destinatário nas regras de encaminhamento, reutilizando o envio interno com qualquer/ todos os correspondentes
- feat: |Login da Caixa de Correios| Manter o acesso com token de sessão com detalhes de expiração, ocultar o conteúdo das credenciais legadas e bloquear as opções de cache legadas no modo de senha única, mantendo a remoção da cache
- feat: |Sessões de Caixa de Correio| Estenda a emissão de JWT renovável de 30 dias para a criação de caixas postais e acesso de usuário autorizado, administrador e Telegram
- feat: |Sessões de Caixa de Correio| Atualize apenas a caixa postal JWT ativa durante a renovação, mantendo o cache de string existente; tokens históricos expirados exigem login; mostre colunas ou tags do método de login apenas quando ambos os tipos de token aparecem na lista.
- feat: |Admin| Mudar entre criação individual e em lotes, criar lotes de até 100 caixas postais com nomes aleatórios e exportar seus links de autenticação automática como planilha segura ou CSV sem perda de dados
- feat: |Estatísticas de Administrador| Adicione um painel de controle com total de e-mails, caixa postal, usuários e e-mails enviados, atividades da caixa postal e dos usuários nos 7 e 30 dias, e tendências em todo o site por data.
- feat: |Reenvio de E-mails| Regras de encaminhamento de rotas internamente por domínio configurado, com processamento independente de recebimento, extração e notificações, sem encaminhamento secundário e apenas uma resposta automática; opcionalmente, pode-se excluir o original no final e manter o encaminhamento global apenas externo, com seu comportamento existente.
- feat: |Sistema de Usuário| Adicione `DISABLE_USER_SYSTEM` para bloquear as APIs do usuário, desativar os tokens de administrador do usuário e ocultar as interfaces do usuário
- feat: |Sessões de Caixa de Correio| Issuem JWTs de 30 dias no login com senha quando o modo de senha única está ativo, validar acesso à caixa postal e renovar por meio das configurações abaixo de 7 dias
- feat: |Login da Caixa de Correios| Adicione uma opção de página de login que só permite acesso com senha, exigindo senhas de caixa postal; preserve as credenciais existentes, links de login, acesso à API e os períodos de vida dos JWT legados.
- feat: |Credenciais da Caixa de Correios| Mostre um código QR do link de autenticação em tempo real no diálogo de credenciais para abrir a caixa postal no celular, com um lembrete de que qualquer pessoa com o código QR pode acessar a caixa postal (problema #1189)

### Correções de erros

- fix: |CI| Aumente o tempo de espera do trabalho de teste de unidade de 5 para 15 minutos para permitir tempo para a instalação das dependências
- fix: |Autenticação do Site| Falha fechada por configurações `PASSWORDS` malformadas ou não de tipo array, mantendo o comportamento para configurações válidas e vazias
- fix: |CI| Espere o salvamento e teste as respostas na UI de teste do Webhook para evitar afirmações instáveis em relação a solicitações ausentes ou desatualizadas
- fix: |Atualização Automática| Suporta um `UPSTREAM_SYNC_TOKEN` opcional para sincronizar alterações no fluxo de trabalho, mantendo o token padrão se não definido, e declara a permissão de escrita de conteúdo necessária para a sincronização.
- fix: |Inbox| Mantenha a mensagem atual e restaure a página e o tamanho da página quando a paginação falha
- fix: |Inbox| Mostrar apenas o sucesso da atualização do inbox simples após um fetch bem-sucedido
- fix: |Leitor de E-mail| Sanitiza as visualizações de e-mails do Shadow DOM quando imagens remotas são permitidas
- fix: |Verificação de Saúde| Retorne `OK` do `/health_check` quando o Worker tiver uma associação `ASSETS` em vez da página frontend, para que os monitores de uptime possam usá-lo
- fix: |Criar Endereço| Mantemos os nomes gerados em minúsculas antes da filtragem de caracteres, então a regra padrão `[^a-z0-9]` não remove mais a primeira letra de cada parte do nome, deixando os nomes confusos ou muito curtos
- fix: |Leitor de E-mail| Visualizações regulares e em tela cheia do iframe Sandbox para bloquear scripts no corpo de e-mails
- fix: |Limpeza Programada| Identifique erros em cada tarefa de limpeza de SQL integrada e personalizada, registre falhas e continue com as tarefas seguintes
- fix: |Cabeçalho| Adicione espaçamento horizontal no cabeçalho do telefone
- fix: |Inbox| Mantenha as seleções de exclusão de lote falhas e mostre o sucesso apenas quando o lote for concluído
- fix: |Processamento de e-mails| Use o ID da linha recém-armazenado para atualizações de metadados e links do Telegram, evitando atualizações ou links incorretos quando o Message-ID é repetido ou ausente
- fix: |Leitor de E-mail| Redefinir os valores padrão da aplicação herdados no Shadow Mail e usar as cores do sistema padrão do navegador para um documento normal, mantendo as cores do remetente
- fix: |Telegram| Limpar a vinculação e o mapeamento de push do receptor atual antes da eliminação da caixa postal administrativa, liberando um espaço e evitando pushs desatualizados na recriação; falhas na limpeza do KV mantêm a caixa postal para tentativa de novo envio, enquanto falhas na eliminação do banco de dados podem deixá-la sem vinculação.
- fix: |CI| Corrija os caminhos de publicação do WASM npm para que os arquivos tar locais não sejam interpretados como repositórios do GitHub
- fix: |CI| Use as ferramentas integradas da imagem E2E para sondas de serviço, de modo que a construção não precise de espelhos de pacotes do Ubuntu
- fix: |CI| Previne falhas intermitentes no teste de limpeza de e-mails recentes quando cruza uma segunda fronteira
- fix: |CI| Espere a atualização das configurações de encaminhamento após o salvamento, para que os testes no navegador não enviem configurações desatualizadas de forma intermitente
- fix: |Analisador de E-mails| Atualize as dependências do parser WASM e use apenas valores brutos para cabeçalhos estruturados, preservando os cabeçalhos de texto decodificados, enquanto corrige os filtros do webhook `header.From` e a perda do remetente após a remoção do anexo.
- fix: |Analisador de E-mails| Suporte às semânticas do primeiro-cabeçalho do postal-mime v4: lidar com From vazio/ausente na análise de fallback e regenerar cabeçalhos de tipo MIME/codificação quando remover anexos, para preservar o corpo da mensagem armazenada.
- fix: |Telegram| Armazenar tokens de vinculação internos permanentes separados, preservar vinculações históricas expiradas e emitir credenciais de caixa postal ao acesso, enquanto rejeita tokens internos nas APIs da caixa postal.
- fix: |Worker| Processar a limpeza de e-mails desconhecidos, endereços não vinculados e endereços vazios em lotes limitados, para evitar tempos de timeout D1 em grandes acumulações
- fix: |Usuário| Vincule o botão de confirmação da transferência da caixa postal ao estado de carregamento da solicitação existente, corrigindo a variável de carregamento indefinida

### Melhorias

- perf: |CI| Reutilize imagens E2E, agende testes do navegador em paralelo, reduza recarregamentos de páginas, corrija esperas e ações do navegador repetidas, e acelerhe a instalação do ferramenta WASM
- docs: |Documentação| Adicionar orientações para os pontos de entrada de login no mailbox, User Center e Admin Console; listar o status necessário e o comportamento padrão de cada variável Worker; explicar as funções personalizadas; comparar os canais de envio; e atualizar os passos de compatibilidade do Node.js com a data de compatibilidade.
- perf: |Banco de dados| Atualize o esquema para `v0.0.10`, incluindo um índice de cobertura para a limpeza de e-mails desconhecidos e um índice composto baseado em expressões para a limpeza de domínios; compare as versões principais, secundárias e de correção numericamente para evitar erros de versão com dois dígitos e downgrades de marcadores de versão.
- docs: |Usuário| Documentação sobre APIs de vinculação de caixa postal, recuperação de credenciais de caixa postal vinculada e desvinculação, com requisitos de autenticação dupla e exemplos de solicitações

- perf: |CI| Organize os conjuntos de testes e execute um grupo dedicado de UI para Webhook junto com a API, outros testes de navegador e SMTP/IMAP, com apenas os serviços necessários de cada grupo, testes unitários/WASM separados e uma verificação agregada.

## v1.13.0

### Novos recursos

- feat: |Webhook| Adicione filtros de e-mail com nós de condição/AND/OR/NÃO, aninhamento, correspondência de string e regex nativa, edição visual/JSON e verificação de regras; preserve todos os cabeçalhos From originais, enquanto ainda remove anexos quando o From está ausente ou inválido (problema #1155)
- feat: |Usuário| Procurar caixas postais vinculadas por endereço de e-mail na gestão de endereços com paginação precisa (issue #1156)
- feat: |Extração AI| Adicione `AI_EXTRACT_MODE` para escolher explicitamente apenas regras locais (`local`) ou preferir o Workers AI (`ai`); o padrão é regras locais quando não definido, então o conteúdo da mensagem nunca é enviado ao AI. **Nota de atualização**: implantações que dependiam da associação do Workers AI para habilitar a extração de IA devem definir explicitamente `AI_EXTRACT_MODE = "ai"`

### Correções de erros

- fix: |E-mail| Verifique o remetente do envelope SMTP e cada endereço de e-mail From contra as listas negras de remetentes; analise os endereços de forma independente, de modo que falhas no parsing do corpo ou múltiplos endereços From não possam ignorar a correspondência; preserve os verificações do envelope em caso de erros no parsing dos endereços.
- fix: |Extração AI| No modo `ai`, a lista de endereços permitidos agora ignora apenas o chamado do Workers AI e ainda recorre à extração do código de verificação local
- fix: |Telegram| Retorne à conversão de HTML para texto quando o corpo de texto puro estiver vazio, evitando mensagens de "parse failed" nas notificações do Telegram

### Melhorias

- feat: |Extração AI| Melhore as regras de código de verificação local: também leia o assunto do correio; códigos de suporte antes de palavras-chave (ex. `116352（动态验证码）`, `ABC123 is your code`), prefixos `G-123456`, agrupados / espaçados / zero-largura-espaçamento / códigos de largura total, e russo, espanhol, português, francês, alemão, italiano, turco e hebraico palavras-chave; rejeite números maiores do que 8 dígitos, decimais e valores, tempos, dígitos em URLs e endereços de e-mail, rastreamento / ordem / códigos de voucher e somente letras-palavras; apenas aceite números sem palavras-chave em posições mais rigorosas; comprimento de entrada limitado e remova os riscos de retrotracking regex
- feat: |Frontend| Unifique resumos de e-mails para desktop e mobile com tópicos destacados, identidades completas do remetente e visualizações do corpo do e-mail; use botões de leitura que reconhecem o tema e emblemas de contagem de anexos, adicione ações acessíveis via teclado e um diálogo de detalhes do e-mail.

## v1.12.0

### Novos recursos

- feat: |Webhook| Suporte a IDs de e-mail aleatórios ou especificados no diálogo de teste, com validação do corpo da solicitação, verificação da propriedade da caixa postal, idiomas de interface existentes e erros em chinês/inglês
- feat: |Webhook| Suporte a URLs de anexos assinados sem S3, URLs puros e listas de links em Markdown, com assinaturas sem considerar a maiúscula/minúscula ligadas ao e-mail inserido e aos nomes de arquivo de download original; negar download de anexos quando o Webhook está desativado (problema #1142)
- feat: |Worker| Adicione `DISABLE_ADDRESS_UPDATED_AT` para desativar as atualizações ativas de endereços individual e em todo o usuário, bem como a limpeza manual/agendada de endereços inativos, reduzindo as escritas D1.
- feat: |Frontend| Adicione a variável de construção `VITE_DEFAULT_LANG` e suporte a sobreposição das configurações do frontend através da configuração em tempo de execução em `index.html`
- feat: |Códigos de resgate| Adicionar papel, envio de crédito e resgate de caixa postal personalizada com gerenciamento de administrador, proteção de concorrência e validação de formulários
- feat: |E-mail| Adicione um status opcional de lido/não lido com opção de clicar para ler e mudança de status manual
- feat: |Admin| Adicione detalhes sobre a capacidade de armazenamento D1 na página do banco de dados, com seleção persistente dos planos Gratuito e Workers Pagado e uma comparação entre o tamanho atual do banco de dados e o limite de capacidade
- feat: |Admin| Adicione a geração aleatória de nome de e-mail com um clique à página de criação de endereço (issue #1126)
- feat: |API de Administração| Adicione `ADMIN_API_IP_WHITELIST` para restringir todos os endpoints administrativos pela IP de origem
- feat: |Usuário| Adicione composição de e-mails, filtragem de itens enviados no estilo caixa de entrada por endereço vinculado e o diálogo de credenciais de endereço compartilhado ao centro de usuários, com apoio das APIs JWT do usuário para configurações de endereço, solicitações de acesso ao envio, envio e gerenciamento de itens enviados.

### Correções de erros

- fix: |Autenticação da Caixa de Correios| Corrigir credenciais de caixa postal estagnadas que mantêm acesso à API, desconectar o Telegram sem autorização, reconectar de forma ineficaz e armazenar credenciais em e-mails enviados externamente; distinguir erros de autenticação para solicitar login correto no site e no Admin; mover os endpoints de teste E2E para fora do código de produção
- fix: |Frontend| Remova os atributos `data-onload` e `data-onerror` não suportados do script do AdSense
- fix: |Admin| Evite exibir brevemente o diálogo de senha de administrador antes que as configurações de acesso sejam carregadas
- fix: |Admin| Corrija as abas secundárias que ocasionalmente perdem o item ativo, escondem o conteúdo e deixam o indicador deslocado após a mudança para as abas principais
- fix: |Envio de e-mails| Use uma ordem consistente de campos de endereço/nome e alinhe o cursor do editor de conteúdo vazio com seu placeholder
- fix: |Usuário Envia E-mail| Aplicar envio ilimitado baseado em papel para APIs de endereço de usuário

### Melhorias

- fix: |Frontend| Unificar a terminologia de caixa postal central, endereço de e-mail, conta de usuário e Consola de Administração, e preencher as strings ausentes de localização adicional para status de e-mail e imagens remotas (problema #1129).
- feat: |Envio de e-mails| Melhore a hierarquia de informações e o layout responsivo dos compositores usuários e administradores, com uma barra de ferramentas de formato de conteúdo, status de rascunho, área de ação de envio inferior e visualização isolada de HTML.

### Testes

- test: |E2E| Cubra o tamanho da resposta do banco de dados D1, a isolação da chave de configuração e a persistência da seleção da página do banco de dados entre recarregamentos
- fix: |E2E| Edição do rascunho de capa, mudança de formato de conteúdo e visualização do HTML no composer do send-mail
- fix: |E2E| Gerenciamento da propriedade do endereço de capa, redução do saldo, entrega e operações com itens enviados através da API JWT do usuário, além da exibição das credenciais no centro de usuário, mudança de remetente e filtragem de itens enviados por endereço

## v1.11.0

### Novos recursos

- feat: |Frontend| Adicione seleção de modos de subdomínio Normal, Aleatório e Personalizado dentro do escopo random-subdomain (issue #1108)

### Correções de erros

- fix: |Frontend| Reclassifique as configurações da caixa postal e as ações de exclusão como operações de endereço de e-mail, e esclareça que a permissão de envio e o saldo são gerenciados de forma independente para o endereço de e-mail atual.

### Melhorias

- docs: |Envio de e-mails| Documente as diferenças entre contas de usuário, endereços de e-mail e permissões de envio, incluindo como solicitar permissão para o endereço atualmente selecionado.

- fix: |Worker| Limitar os toques de endereço-atividade a uma escrita por dia, de modo que as configurações do usuário e o acesso à caixa postal não atualizem repetidamente os endereços recentemente ativos, reduzindo as escritas D1 (problema #1103)

- feat: |Usuário| Adicione paginação do lado do servidor para endereços vinculados, com totais consultados apenas na primeira página; valide a propriedade da lista de e-mails do usuário com um JOIN e exclua a propriedade usando `EXISTS` em vez de carregar todos os endereços vinculados para usuários grandes (issue #1103)

- feat: |Worker| Processa e-mails, e-mails enviados e limpeza de endereços baseada em criação/atividade em lotes de 3000 por padrão, configurável através de `CLEANUP_BATCH_SIZE` até 5000, reduzindo as verificações e exclusões por execução (issue #1103)

### Testes

- fix: |E2E| Adicione cobertura de regressão para garantir que as configurações do usuário não reescrevam os horários de atividade da endereço recente
- fix: |E2E| Limites de lotes de limpeza da capa, continuação em execuções posteriores, preservação de dados recentes e limpeza de dados relacionados a endereços

## v1.10.0

### Novos recursos

- feat: |Admin| Adicione `GET /admin/mails/:id` para que os administradores possam recuperar um e-mail específico por ID entre as caixas postais, incluindo suporte ao armazenamento comprimido com gzip (problema #1096).
- feat: |Frontend| Adicione um toggle para "Visualização de lista de caixas postais em toda a largura" nas configurações de Aparência. Quando ativado, a caixa postal exibe por padrão uma lista de tópicos e previews de corpo de e-mails em toda a largura; clicar em um e-mail a expande para a visualização dividida em duas telas, e clicar no mesmo e-mail novamente retorna à visualização de lista; no modo multi-seleção, clicar em um e-mail atualiza tanto seu estado marcado quanto a preview do lado direito, enquanto desativa o colapso do mesmo e-mail, e a largura dividida continua seguindo a configuração "Largura da lista esquerda na visualização de caixa postal em duas colunas". Padrão é desligado, mantendo o comportamento original de duas abas
- feat: |Frontend| Adicione "Linhas de Visualização de Conteúdo" nas configurações de Aparência para a visualização de lista de caixas postais de largura total, permitindo controle em tempo de execução sobre o limite de visualização de conteúdo. O valor padrão é 2 linhas, e 0 desativa a visualização de previews.
- feat: |Frontend| Adicione um toggle para "Carregar automaticamente imagens externas no corpo do e-mail" nas configurações de Aparência. Quando desativado, o corpo do e-mail (incluindo a visualização em tela cheia) é processado pelo DOMPurify e por uma política de lista de permissões: apenas referências que podem ser *provas* locais são mantidas (`cid:`, `data:image/`, `blob:` e caminhos relativos da mesma origem), todo o resto é bloqueado. Elementos que se carregam por conta própria ou alteram a forma como as URLs relativas são resolvidas — `base`, `meta`, `script`, `link`, `iframe`, `object`, `embed`, `noscript` — são removidos neste modo, enquanto o `<style>` é mantido, com referências remotas `url()`, `image-set()` e `@import` substituídas. O banner acima do corpo informa quantos recursos foram bloqueados e carrega-os conforme a necessidade; o padrão é "on", mantendo o comportamento anterior (issue #1073).

### Correções de erros

- fix: |Frontend| Preserve os links de navegação externos nos elementos `<a>` e `<area>` quando o carregamento automático de imagens remotas é desativado, e bloqueie recursos CSS remotos escondidos atrás de nomes de funções ou at-rule escapados
- fix: |Frontend| Sanitize anúncios HTML tanto na página "Sobre" quanto nas notificações de inicialização por meio de um helper DOMPurify compartilhado, impedindo que tags executáveis ou atributos de evento em `ANNOUNCEMENT` causem XSS.
- fix: |Worker| Alinhe o controle de e-mails indesejados com os padrões de autenticação: trate SPF, DKIM e DMARC `none` além de SPF/DKIM `neutral` como ausentes, e ignore resultados não registrados e versões de métodos não suportados; `JUNK_MAIL_FORCE_PASS_LIST` ainda requer um `pass` explicitamente suportado.
- fix: |Admin| Ao excluir um endereço no painel administrativo, exclua seus e-mails, registros de remetente, sendbox e entradas de resposta automática antes de remover a linha do endereço; anteriormente, a linha do endereço era excluída primeiro, então as subconsultas baseadas em nome não encontraram nada e os e-mails ficavam órfãos no banco de dados.
- fix: |Extração AI| Reforce o prompt para manter os domínios dos links originais do e-mail, evitando que modelos pequenos reescrevam os domínios dos links de verificação (problema #1072)
- fix: |Extração AI| Converte os corpos de e-mails que são apenas HTML em texto compacto e legível antes de enviá-los para o Workers AI, evitando que modelos longos enviem códigos de verificação além da janela de truncamento de 4000 caracteres
- fix: |Frontend| Adicione espaçamento na página de cabeçalho móvel para que o título e o botão de menu não fiquem muito próximos da borda da tela
- fix: |Proxy IMAP| Corrija o IMAP `STORE` que não marca os e-mails como lidos: as mensagens não são mais hardcoded para `\Seen`, e as alterações na bandeira do `SimpleMailbox` agora são persistidas em um arquivo SQLite local (nova configuração `imap_flag_db_path`), de modo que o estado lido/não lido sobrevive a desconexão e reconexão do cliente (por exemplo, polling do Thunderbird), em vez de ser resetado a cada nova conexão (problema #1074).
- fix: |Proxy IMAP| Corrija o erro que fazia `SEARCH UNSEEN` retornar todas as mensagens: `SimpleMailbox.search()` agora avalia `SEEN`/`UNSEEN`/`FLAGGED`/`DELETED`/`ANSWERED`/`DRAFT` e suas negações em relação às bandeiras persistidas, combinando várias chaves com AND; as chaves de busca que não podem ser avaliadas mantêm o comportamento anterior de corresponder a tudo.
- fix: |Proxy IMAP| Corrija o fetch que nunca marca o e-mail como lido: os `BODY[...]`, `RFC822` e `RFC822.TEXT` fetch agora definem `\Seen` de acordo com a RFC 3501, enquanto `BODY.PEEK[...]`, `RFC822.HEADER` e fetches de apenas metadados (por exemplo, `FLAGS`) não

### Testes

- test: |Worker| Adicione testes de regressão de junk_mail_policy (issue #1084): resultados `none`/`neutral` para SPF/DKIM/DMARC são tratados como a método não existir, resultados explícitos `fail` ainda são rejeitados, e `JUNK_MAIL_FORCE_PASS_LIST` aceita apenas um `pass` explícito.

### Melhorias

- docs: |README| Adicione um README completo em japonês e links de navegação em japonês aos READMEs em chinês e inglês
- feat: |Frontend| Reduzir o valor mínimo de "Largura da lista esquerda na visualização de caixa postal de duas colunas" de 0.25 para 0, para que a aba da lista esquerda possa fechar completamente, permitindo uma visualização de conteúdo quase em tela inteira, com a adição do valor 0; aplica-se tanto à divisão em duas abas da caixa de entrada quanto da caixa de envio, e esclarece a etiqueta da configuração de Aparência para que fique claro que o valor controla a largura da lista de e-mails esquerda.

## v1.9.0

### Novos recursos

- feat: |Extração AI| Quando não há configuração de vinculação com Workers AI, recorra a um extractor de código de verificação de regex integrado (inglês / chinês / japonês / coreano, com rejeição de data `YYYYMMDD`), de modo que implantações self-hosted sem Workers AI ainda exibem códigos nos envios do Telegram e webhooks.
- feat: |Telegram| Exibir resultados da extração de IA nas notificações de novo e-mail do Telegram e nas visualizações de histórico `/mails`, incluindo códigos de verificação, links de autenticação, links de serviço e links de assinatura
- feat: |Webhook| Suporte a placeholders de extração de IA em modelos de webhook de e-mails, incluindo `aiExtractType`, `aiExtractResult` e `aiExtractResultText`
- feat: |Frontend| Adicione `DISABLE_SHOW_GITHUB_FOR_USER` para ocultar a entrada "Header GitHub/version" para usuários normais, mantendo-a visível para usuários administrativos (issue #1041)
- feat: |Frontend| Atualize o diálogo de credenciais de endereço para "Credenciais de Endereço e Métodos de Conexão" e utilize-o tanto para usuários normais quanto para endereços criados por administradores; suporte para exibição do acesso do AI Agent por meio de `ENABLE_AGENT_EMAIL_INFO` e configurações de cliente SMTP/IMAP por meio de `SMTP_IMAP_PROXY_CONFIG`.
- docs: |Subdomínio Aleatório| Esclareça no conselho de front-end “Use Random Subdomain” e nos documentos `subdomain` / `worker-vars` (zh & en) que o recebimento de e-mails em `name@<random>.abc.com` requer um registro MX wildcard `*` sob o domínio base no DNS, pois o Cloudflare Email Routing não herda a configuração completa para subdomínios (issue #1035).

### Correções de erros

- fix: |Admin| Hashir as senhas no frontend antes de solicitações de redefinição de administrador, e faça o backend aceitar e armazenar apenas o hash em vez do texto puro
- fix: |Endereço| Pare de retornar hashes de senhas de endereços armazenados das APIs da lista de endereços administrativos e da lista de endereços vinculados por usuário, para evitar a exposição de campos sensíveis
- fix: |Endereço| Normalize o espaço em branco e as diferenças de maiúsculas e minúsculas para os domínios configurados, domínios de destinatário de entrada e prefixos em `DOMAINS`, `DEFAULT_DOMAINS`, `USER_ROLES.domains`, subdomínios aleatórios, regras de encaminhamento, SMTP e `SEND_MAIL` de correspondência de domínio; preserve as regras de encaminhamento de captura geral para domínios vazios e esclareça que os domínios `DEFAULT_DOMAINS`/de papel vazios recorrem a `DOMAINS`, a fim de evitar falhas na criação, recepção, encaminhamento ou envio causadas por configurações com uma mistura de maiúsculas e minúsculas ou domínios de destinatário de entrada (problema #926).
- fix: |Extração AI| Altere o modelo padrão do Workers AI para reconhecimento de e-mails AI para o `@cf/meta/llama-3.1-8b-instruct-fast`, compatível com o modo JSON e não deprecado, e documente as orientações de compatibilidade para saída estruturada para `@cf/zai-org/glm-4.7-flash` (issue #1029).
- fix: |CI| Atualize as imagens GitHub Actions e e2e Docker para Node.js 24 para atender aos requisitos de runtime do Wrangler 4.90.0
- fix: |Frontend| Impede que o Safari do iOS ajuste automaticamente a zoom da página quando o usuário foca nos controles de formulário móvel com tamanhos de fonte pequenos

### Melhorias

## v1.8.0

### Novos recursos

- feat: |Frontend| Adicionar suporte frontal de seis idiomas (`zh` / `en` / `es` / `pt-BR` / `ja` / `de`), manter `zh` como local padrão; rotas não prefixadas (por exemplo `/` e `/user`) renderizar em chinês por padrão enquanto ainda gravando a linguagem do navegador como a preferência armazenada. As mudanças explícitas de localização são preservadas, e a rota atual, a string de consulta e a URL de localização canônica permanecem sincronizadas durante a mudança.
- feat: |API| Adicione endpoints de análise de e-mails do lado do servidor `/api/parsed_mails` e `/api/parsed_mail/:id` que retornam diretamente os metadados `sender` / `subject` / `text` / `html` / `attachments` (reutilizando `commonParseMail`), para que os agentes de IA não precisem mais de um parser MIME do lado do cliente.
- feat: |Habilidade| Bundle a habilidade de acesso somente leitura `cf-temp-mail-agent-mail` (`skills/cf-temp-mail-agent-mail/`) para que agentes de IA como OpenClaw / Codex / Cursor possam consumir uma caixa postal com um JWT de Endereço fornecido pelo usuário + URL base da API — listar e-mails, verificar códigos de verificação, etc. — contornando o desafio do Turnstile necessário para criar uma caixa postal. Instale com `npx degit dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail`
- docs: |Documentação| Adicione o documento "Uso do AI Agent Mailbox" (`guide/feature/agent-email`) que aborda a API `parsed_mail` e um fallback local-parse usando `mail-parser-wasm` + `postal-mime` (que reflete o frontend) quando os endpoints de análise não estiverem disponíveis
- docs: |Documentação| Deve ser especificado no início de `quick-start`, `worker-vars` e `email-routing` (zh + en) que "um domínio é uma condição pré-requisito difícil", explicando que o Cloudflare Email Routing deve ser ativado com registros DNS de e-mail provisionados antes da implantação, a regra Catch-all deve ser vinculada após a implantação do Worker, e subdomínios não herdam o Email Routing do domínio pai — assim, os usuários não podem mais começar a implantar sem um domínio funcional e acabam não conseguindo receber e-mails (problema #1004).
- docs: |Solução de problemas de implantação| Melhore os documentos sobre problemas recentes de implantação e atualização da UI: documente `nodejs_compat`, a binding `DB` D1 em maiúsculas necessária, verificação de `/open_api/settings`, inserção da URL da API de backend, desafios de segurança da Cloudflare que causam `Network Error`, limites de tamanho da D1 e limpeza de Cron Trigger, requisitos de e-mail público do GitHub OAuth, a diferença entre senhas de administrador e contas de usuário, e a flag da API `enableRandomSubdomain`; mova o menu Help/FAQ diretamente após a Configuração Principal para facilitar a localização.
- docs: |Documentação| Descreva como lidar com o caso de "endereço já existente" ao recriar uma caixa postal antiga, e esclareça o fluxo de trabalho do GitHub Actions para atualizações automáticas com as Funções de Página que encaminham solicitações de backend (issues #947 #654).
- docs: |OAuth2| Documentar a configuração de login por e-mail privado no GitHub, utilizando `https://api.github.com/user/emails`, o campo de e-mail do JSONPath e o escopo `user:email` para ler o e-mail principal (issue #655).

### Correções de erros

- fix: |Frontend| Reduzir as larguras do modal de gerenciamento de endereços e manter as tabelas de endereços rolando horizontalmente dentro do modal, para evitar que listas de múltiplos endereços esticem o diálogo
- fix: |Frontend| Corrija as configurações do frontend do Bootstrap que causam um erro `undefined` quando `/open_api/settings` não retorna um array `domains`, normalizando o campo em um array vazio antes de mapeá-lo
- fix: |Frontend| Corrija todas as chamadas da API que causam travamentos no lado do cliente com o erro `Invalid character in header content ["Authorization"]` quando as credenciais do localStorage estagnadas (`jwt` / `auth` / `adminAuth` / `userJwt` / `access_token`) estão vazias, a string literal `"undefined"` está presente, ou contêm um caractere de nova linha ou outro caractere de controle (problema #1000). Adiciona os auxiliares `safeHeaderValue` / `safeBearerHeader` que validam cada cabeçalho de autenticação de acordo com a RFC 7230 e omitem o cabeçalho completamente quando não seguro, de modo que o worker retorna um 401 limpo em vez de a requisição ser rejeitada por axios/undici
- fix: |Frontend| Fixe o cabeçalho multilingue no celular, mantendo apenas o botão de menu na barra superior e movendo as ações de idioma/versão para a gaveta, para evitar superlotação horizontal ou excedência.

### Melhorias

- refactor: |Worker| Divida `mails_api/index.ts` e `admin_api/index.ts` de modo que os arquivos de index apenas conectem rotas. A lógica de negócios foi movida para arquivos dedicados `*_api.ts` (`mails_crud.ts` / `new_address.ts` / `parsed_mail_api.ts` / `address_api.ts` / `address_sender_api.ts` / `sendbox_api.ts` / `statistics_api.ts` / `account_settings_api.ts`). Caminhos e comportamento inalterados

## v1.7.0

### Mudanças incompatíveis

- breaking: |enviar e-mail| A semântica de `SEND_MAIL` mudou de um caminho de compatibilidade apenas com endereços verificados para um canal de envio de e-mail padrão. Se uma instância já estiver configurada com `SEND_MAIL` e não tiver a opção Resend/SMTP, os destinatários fora da `verifiedAddressList` também serão enviados através da conexão da Cloudflare após a atualização, alterando o comportamento de execução e o roteamento de custos.

### Novos recursos

- feat: |enviar e-mail| Recomenda-se o binding `send_email` da Cloudflare como o canal de envio padrão. Domínios adicionados ao Email Routing sem Resend/SMTP agora usam automaticamente o binding para enviar para endereços arbitrários (Workers Paid inclui 3.000 mensagens/mês, $0,35/1.000 além); as configurações existentes de `verifiedAddressList` / Resend / SMTP permanecem totalmente compatíveis (#964)

### Correções de erros

- fix: |Envio de e-mails| Autoinicializa o saldo padrão de envio para endereços que ainda não têm uma linha `address_sender` quando `DEFAULT_SEND_BALANCE > 0`, na primeira leitura das configurações de envio ou na chamada da API de envio (`ON CONFLICT DO NOTHING`). Linhas existentes — incluindo aquelas desativadas pelo administrador ou editadas por ele — nunca são sobrescritas pelo caminho de execução, então os usuários não precisam mais solicitar manualmente permissão antes de enviar (#925 #985)
- fix: |Caixa de E-mail do Usuário| Corrija um problema em que o centro de usuários ainda exibia ações de exclusão e ainda podia excluir e-mails via `/user_api/mails/:id` quando `ENABLE_USER_DELETE_EMAIL` estava desativado (#978)
- fix: |Endereço| Use letras minúsculas nos prefixos configurados ao criar endereços para evitar nomes de caixa postal com mistura de casas; os dados existentes devem ser migrados para letras minúsculas manualmente pelo usuário (#930)

### Melhorias

## v1.6.0

### Novos recursos

- feat: |Admin| Adicione **IP Whitelist (modo estrito)** às configurações de IP blacklist: quando ativado, Apenas os IPs listados na whitelist podem acessar APIs com limite de taxa (criar endereço, enviar e-mail, enviar e-mail externo, registro de usuário, verificação de código); todos os outros IPs são negados (#920)
- feat: |Endereço| Suporte para definir o limite de endereços como `0` para ilimitado (#968)

### Correções de erros

- fix: |Admin| Corrigir `D1_ERROR: LIKE or GLOB pattern too complex` em `/admin/address` e `/admin/users` ao procurar por endereço de e-mail completo (comprimento da consulta empurra o padrão SIMPLES sobre o limite D1 de 50-byte). As consultas longas agora recorrem a `instr()` para contornar o limite de comprimento do padrão LIKE (#956)

### Melhorias

- docs: |API Enviar E-mail| Esclareça as diferenças de autenticação entre `/api/send_mail` e `/external/api/send_mail`, adicione uma explicação sobre o conceito de "Endereço JWT" (#922)
- docs: |Variáveis do Worker| Adicione instruções de geração para `JWT_SECRET` (`openssl rand -hex 32`) (#932)
- docs: |Implantação CLI| Adicione uma explicação de uso para a configuração de domínio personalizado `routes` (#932)
- docs: |API de Administração| Adicione o campo `address_id` à documentação de resposta de `/admin/new_address` (#912)
- docs: |Admin| Documentação da funcionalidade de classificação da lista de contas (#918)
- docs: |Implantação de Páginas| Adicione instruções para o modo SPA para evitar 404 ao atualizar ou acessar sub-páginas diretamente (#813)
- docs: |Barra lateral| Reorganize a barra lateral da documentação em grupos como "Configuração Básica", "Notificações e Integrações", "Recursos Avançados" e "Console de Administração".
- docs: |Perguntas frequentes| Expanda significativamente as FAQ com SPA 404, envie saldo, SMTP_CONFIG, login do cliente de e-mail e mais (#919, #925, #839, #715, #921, #609)
- docs: |Enviar e-mail| Melhore a referência ao campo SMTP_CONFIG e os exemplos de múltiplos domínios, adicione a documentação sobre o mecanismo de equilíbrio de envio
- docs: |Roteamento de E-mails| Note que os subdomínios exigem que o Email Routing seja ativado separadamente; ativá-lo apenas no domínio principal não cobre os subdomínios (#969)

## v1.5.0

### Novos recursos

- feat: |Admin| A lista de contas administrativas agora suporta classificação por colunas (ID, nome, data de criação, data de atualização, contagem de e-mails, contagem de envios), e a busca reinicia automaticamente a paginação para a página 1 (#918)
- feat: |API de Administração| O endpoint `/admin/new_address` agora retorna o campo `address_id`, evitando uma consulta adicional após a criação do endereço (#912)
- feat: |Criar Endereço| Adicione o switch `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` e um toggle no painel administrativo para o correspondência de subdomínios baseada em sufixo nas APIs create-address; quando ativado, `foo.example.com` pode corresponder ao domínio base `example.com`.
- feat: |Resposta Automática| Adicione suporte a correspondência de regex para filtro de remetente usando sintaxe `/pattern/` (por exemplo, `/@example\.com$/`), compatível com versões anteriores de correspondência de prefixo
- feat: |Turnstile| Adicione o Turnstile CAPTCHA global para todos os formulários de login usando a variável de ambiente `ENABLE_GLOBAL_TURNSTILE_CHECK` (#767)
- feat: |Telegram| Suporte ao envio de anexos de e-mail no Telegram push (limite de 50MB por arquivo), vários anexos enviados por meio de `sendMediaGroup`, controlado pela variável de ambiente `ENABLE_TG_PUSH_ATTACHMENT` (#894).
- feat: |Armazenamento de e-mails| Suporte para habilitar armazenamento de e-mails comprimidos com gzip através da variável `ENABLE_MAIL_GZIP` (#823)
  - Execute a migração do banco de dados antes de ativá-lo: `Admin -> Quick Setup -> Database -> Migrate Database`, ou chame `POST /admin/db_migration`.
  - Os novos e-mails são armazenados em `raw_blob` e as leituras continuam compatíveis com `raw` / `raw_blob`; a compressão e descompressão adicionam sobrecarga de CPU, por isso recomenda-se um plano do Worker pago.

### Correções de erros

- fix: |Resposta Automática| Corrija o auto-reply que não é acionado quando `source_prefix` é uma string vazia (#459); agora o valor vazio corresponde corretamente a todos os remetentes
- fix: |OAuth2| Corrija falha no callback de login OAuth2 no Android através do navegador e outros navegadores móveis, devido à perda do sessionStorage durante o redirecionamento, adicione fallback com localStorage (#900)
- fix: |IMAP| Corrigir mojibake no e-mail de resposta aninhada, falha na análise do cabeçalho Content-Type do Gmail, ausência do cabeçalho Data e problemas de formatação de data dependente da localização

### Testes

- test: |E2E| Adicione testes de correspondência de subdomínio create-address que abrangem o comportamento de correspondência exata padrão, a correspondência habilitada para administradores e a desativação hard de prioridade com env=false
- test: |E2E| Adicione testes E2E de gatilho de resposta automática que cobrem prefixo vazio, correspondência de prefixo, correspondência com regex e estado desativado

### Documentação

- docs: |Criar Endereço| Atualize a API create-address, as variáveis do worker e os documentos de subdomínio para esclarecer a diferença entre subdomínios especificados explicitamente e subdomínios aleatórios.
- docs: |API| Adicione esclarecimentos entre Address JWT e User JWT para evitar confusão; reorganize a estrutura do menu de documentação com uma seção dedicada a endpoints da API (#910)
- docs: |Telegram| Adicionar documentação sobre push de e-mails por usuário e push global (#769)
- docs: |Webhook| Adicione exemplos de modelos de webhook para Bot do Telegram, WeChat Work, Discord e outras plataformas de push comuns
- feat: |Webhook| Adicione bot do Telegram, WeChat Work e modelos predefinidos do Discord às configurações do webhook frontend

### Melhorias

## v1.4.0

### Novos recursos

- feat: |Registro de Usuário| Adicione validação de regex de e-mail para o registro de usuários; os administradores podem configurar regras de validação do formato de e-mail.
- feat: |Frontend| Adicione um botão no menu de Status configurável através da variável de ambiente `STATUS_URL` para o link da página de monitoramento de status
- feat: |SMTP| Adicione suporte STARTTLS para o servidor proxy SMTP por meio das variáveis de ambiente `smtp_tls_cert` e `smtp_tls_key`.
- feat: |Webhook| Adicione um dropdown de modelos predefinidos na página de configurações do Webhook, permitindo preenchimento com um clique para Message Pusher, Bark e ntfy

### Correções de erros

- fix: |Telegram| Corrigir usuários de administração incapazes de ver e-mails via Telegram MiniApp devido ao erro `Auth date expired`, suporte senha de administrador para visualização de e-mails
- fix: |API de Administração| Corrija `/admin/account_settings` que lança `Cannot read properties of undefined (reading 'put')` quando o KV não está configurado e `fromBlockList` está vazio
- fix: |Banco de dados| Corrigir o índice faltante `idx_raw_mails_message_id` em `DB_INIT_QUERIES`, que causa scan completo da tabela em `UPDATE raw_mails ... WHERE message_id = ?`, sincronizar `schema.sql` com o código de inicialização e adicionar a migração v0.0.6.
- fix: |Documentação| Corrigi a documentação da API de e-mail do usuário usando incorretamente `x-admin-auth`, trocando por `x-user-token`
- fix: |Frontend| Corrigir o texto do conteúdo do e-mail que fica ilegível no tema escuro, melhorar os estilos do modo escuro para e-mails em texto simples e a renderização do Shadow DOM
- docs: |Documentação| Adicione a documentação da API de administrador para excluir e-mails, excluir endereços, limpar a caixa de entrada e limpar itens enviados
- fix: |Frontend| Corrigir resposta em e-mail HTML que perde o conteúdo original HTML, preferir mensagem HTML em vez de texto puro
- fix: |Segurança| Corrigir vulnerabilidade XSS no conteúdo de e-mails de resposta/redirecionamento, sanitizar HTML com a lista branca do DOMPurify e escapar o texto puro
- fix: |API| Corrigir erro de digitação no caminho da API `requset_send_mail_access`, renomeado para `request_send_mail_access`

### Testes

- test: |E2E| Adicione o ambiente de teste E2E Dockerizado (Playwright + Mailpit), execute com `cd e2e && npm test`
- test: |E2E| Verificar a saúde da API, endereço do ciclo de vida, envio via SMTP, interface do inbox, resposta em HTML e sanitização de XSS
- test: |Worker| Adicione o endpoint de teste `/admin/test/seed_mail`

### Melhorias

- style: |Lista de e-mail| Melhore a exibição do estado vazio para a caixa de entrada e a caixa enviada, mostre mensagens diferentes com base no número de e-mails, adicione ícones semânticos
- feat: |Admin| Adicione o link de busca ip.im para o IP de origem na lista de endereços, clique para visualizar rapidamente as informações do IP
- docs: |Documentação| Corrija o erro no caminho de comutação de idioma do VitePress i18n, use a configuração de localização com prefixo duplo
- feat: |Proxy IMAP| Refatorar o servidor IMAP em módulos separados (cliente HTTP, caixa postal, mensagem), usar `deferToThread` para HTTP assíncrono para evitar bloqueio no Twisted reactor, usar `id` como UID estável no backend, adicionar suporte a STARTTLS, cache de mensagens LRU, gerenciamento de flags locais na sessão, suporte ao comando SEARCH, métodos de login duplo com credenciais JWT e endereço+senha, e um conjunto completo de testes.
- fix: |Proxy IMAP| Corrija o filtrado de `getHeaders()` e o crash de `store()`
- fix: |Analisador de E-mails| Corrija o `parse_email.py` usando o atributo privado `_payload`, que causa erros de codificação; use `get_payload(decode=True)` para decodificar corretamente o corpo do e-mail.

## v1.3.0

### Novos recursos

- feat: |OAuth2| Adicionar suporte à transformação do formato de e-mail para OAuth2, permitindo a conversão do formato de e-mail baseada em regex de provedores de login de terceiros (por exemplo, transformar `user@domain` em `user@custom.domain`).
- feat: |OAuth2| Adicione suporte a ícones SVG para provedores OAuth2; os administradores podem configurar ícones personalizados para botões de login, ícones predefinidos para GitHub, Linux Do e modelos Authentik.
- feat: |Envio de e-mails| Ocultar automaticamente a aba sendmail, a aba sendbox e o botão de resposta quando a envio de e-mails não está configurado

### Correções de erros

- fix: |Endereço do Usuário| Corrigir falha na verificação do limite de contagem de endereços quando a criação anônima é desativada para usuários autenticados, adicionar a função pública `isAddressCountLimitReached` para unificar a lógica de limite de contagem de endereços

### Melhorias

- refactor: |Refatoração de Código| Extraia o controle do limite de contagem de endereços como uma função pública para melhorar a reutilização do código
- perf: |Desempenho| Alterar a atualização do horário de atividade do endereço nas solicitações GET para execução assíncrona usando `waitUntil`, resposta não bloqueante

## v1.2.1

### Correções de erros

- fix: |Tarefas Agendadas| Corrija o erro de limpeza da tarefa agendada `e.get is not a function`, use o chaining opcional para acesso seguro aos métodos do Context

### Melhorias

- style: |Extração de IA| Use uma cor azul mais suave (#A8C7FA) para as informações de extração de IA no modo escuro, para reduzir a fadiga ocular

## v1.2.0

### Mudanças incompatíveis

- |Banco de Dados| Adicione o campo `source_meta`. É necessário executar o arquivo `db/2025-12-27-source-meta.sql` para atualizar o banco de dados ou clicar no botão de atualização do banco de dados na página de manutenção administrativa.

### Novos recursos

- feat: |Admin| Adicione a página de conta administrativa, exiba o método de login atual e ofereça suporte para logout (apenas login com senha).
- fix: |GitHub Actions| O nome da imagem de container deve ser em letras minúsculas
- feat: |Reenvio de E-mail| Adicione reenvio de expressão regular de endereço de origem, filtragem por endereço do remetente, totalmente compatível com versões anteriores
- feat: |Endereço da Fonte| Adicione a funcionalidade de rastreamento da fonte de endereço, registre a fonte de criação do endereço (registros da Web com IP, registros do Telegram com ID de usuário, marcados no painel administrativo)
- feat: |Filtragem de E-mail| Remover o parâmetro da palavra-chave de backend, mudar para filtragem frontend dos e-mails da página atual, otimizar o desempenho da consulta
- feat: |Frontend| Unificar a mudança de endereço em um componente dropdown, suportar a mudança no modo simples, adicionar uma entrada de gerenciamento de endereços na página inicial
- feat: |Banco de dados| Adicione um índice para o campo `message_id` para otimizar as operações de atualização de e-mails. É necessário executar `db/2025-12-15-message-id-index.sql` para atualizar o banco de dados.
- feat: |Admin| Adicione uma funcionalidade personalizada de limpeza SQL na página de manutenção, suportando a execução de tarefas agendadas com instruções de limpeza personalizadas
- feat: |i18n| As mensagens de erro da API de backend agora suportam completamente a internacionalização em chinês e inglês
- feat: |Telegram| O bot suporta alternância entre chinês e inglês, adicione o comando `/lang` para definir a preferência de idioma

## v1.1.0

- feat: |Extração de IA| Adicione a funcionalidade de reconhecimento de e-mails com IA, use o Cloudflare Workers AI para extrair automaticamente códigos de verificação, links de autenticação, links de serviço e outras informações importantes dos e-mails
  - Extração de prioridade de suporte: códigos de verificação > links de autenticação > links de serviço > links de assinatura > outros links
  - O administrador pode configurar uma lista branca de endereços (suporta curingas, por exemplo `*@example.com`).
  - Páginas de lista e detalhes de frontend exibem resultados da extração
  - É necessário configurar a variável de ambiente `ENABLE_AI_EMAIL_EXTRACT` e o binding de IA.
  - É necessário executar o SQL no arquivo `db/2025-12-06-metadata.sql` para atualizar o banco de dados `D1`, ou clicar no botão de atualização do banco de dados na página de manutenção administrativa.
- feat: |Admin| Adicionar funcionalidade para limpar endereços com caixas postais vazias com mais de n dias na página de manutenção
- fix: Corrigir problema na função de senha de autenticação personalizada (erro no nome da propriedade do frontend e/ou interface open_api bloqueada)

## v1.0.7

- feat: |Admin| Adicione funcionalidade de lista negra de IPs para limitar o acesso à API de alta frequência
- feat: |Admin| Adicione a funcionalidade de lista negra de organizações ASN, suportando filtragem de solicitações com base no nome da organização ASN (suporta correspondência de texto e regex).
- feat: |Admin| Adicione a funcionalidade de lista negra de impressões de navegador, suporte ao filtragem de solicitações com base nas impressões de navegador (suporta correspondência exata e regex)

## v1.0.6

- feat: |DB| Atualizar esquema do banco de dados, adicionar índice
- feat: |Endereço Senha| Adicione a funcionalidade de login com senha de endereço, ativada por meio da configuração `ENABLE_ADDRESS_PASSWORD`. É necessário executar um SQL no arquivo `db/2025-09-23-patch.sql` para atualizar o banco de dados `D1`.
- fix: |GitHub Actions| Corrija a configuração do modo de depuração: ative apenas o modo de depuração quando DEBUG_MODE for 'true'.
- feat: |Admin| A página de gerenciamento de contas adiciona operações em lotes de seleção múltipla (excluir em lote, limpar caixa de entrada em lote, limpar caixa de saída em lote)
- feat: |Admin| A página de manutenção adiciona uma funcionalidade para limpar endereços de usuários não vinculados
- feat: Suporte à configuração de diferentes limites de quantidade de endereços vinculados para diferentes papéis, configurável na página de administração

## v1.0.5

- feat: Adicione a configuração `DISABLE_CUSTOM_ADDRESS_NAME`: desative a funcionalidade de nome de endereço de e-mail personalizado
- feat: Adicione a configuração `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST`: priorize o primeiro domínio ao criar endereços
- feat: |UI| Adicione um botão para entrar no modo minimalista na página inicial
- feat: |Webhook| Adicione a funcionalidade de switch de lista branca, suporte ao controle de acesso flexível

## v1.0.4

- feat: |UI| Otimize a página inicial do modo minimalista, adicione todas as funcionalidades da página de e-mails (delete/download/attachments/...), comutável em `Appearance`
- feat: Página de configurações da conta do administrador adiciona configuração `Email Forwarding Rules`
- feat: A página de configurações do conta administrativa adiciona a configuração `Reject Unknown Address Emails`.
- feat: A página de e-mail adiciona botões Anterior/Próximo

## v1.0.3

- fix: Corrigir problema no deploy do GitHub Actions
- feat: telegram /new quando o domínio não é especificado, use endereço aleatório

## v1.0.2

- fix: Corrigir problema de falha no login do oauth2

## v1.0.1

- feat: |UI| Adicione a página inicial do modo minimalista, que pode ser ativada em `Appearance`
- fix: Corrija o problema de o papel padrão do login Oauth2 não funcionar

## v1.0.0

- fix: |UI| Corrigir a visualização do inbox do usuário, quando o endereço não é selecionado e a busca por palavra-chave não funciona
- fix: Corrige a tarefa de limpeza automática para que o tempo configurado como 0 seja aplicado corretamente.
- feat: A função de limpeza adiciona a limpeza de endereços criados há n dias e a limpeza de endereços inativos há n dias
- fix: |Proxy IMAP| Solução para o problema do servidor Proxy IMAP que não consegue visualizar e-mails novos

## v0.10.0

- feat: Suporte à visualização do inbox do usuário, interface `/user_api/mails`, suporte a filtros por `address` e `keyword`
- fix: Corrija a recuperação do token de login Oauth2; algumas versões exigem o parâmetro `redirect_uri`.
- feat: Quando o usuário acessa a página web, se o `user token` expira dentro de 7 dias, ele é atualizado automaticamente
- feat: Adicionar funcionalidade de inicialização do banco de dados ao portal administrativo
- feat: Adicione a variável `ALWAYS_SHOW_ANNOUNCEMENT` para configurar se os anúncios serão sempre exibidos

## v0.9.1

- feat: |UI| Suporte a anúncios do Google
- feat: |UI| Use Shadow DOM para evitar poluição de estilos
- feat: |UI| URL de suporte: parâmetro jwt para autenticação automática na caixa postal; o parâmetro jwt substitui o jwt do navegador.
- fix: |LIMPEZA| Corrija e-mails de limpeza quando o tempo de limpeza excede 30 dias – erro bug
- feat: Página de gerenciamento de usuários administrativos: adicionar funcionalidade de visualização do endereço do usuário
- feat: | Anexos S3| Adicionar funcionalidade de exclusão de anexos S3
- feat: | API de Administração| Adicionar usuário de bind administrativo e endereço da API
- feat: | Oauth2 | Quando o Oauth2 obtém informações do usuário, suporta expressões `JSONPATH`.

## v0.9.0

- feat: |Worker| Suporte a múltiplos idiomas
- feat: |Worker| A configuração `NO_LIMIT_SEND_ROLE` suporta vários papéis, separados por vírgulas
- feat: | Ações | Adicione `worker-with-wasm-mail-parser.zip` na build para suportar a implantação da UI com o worker `wasm`.

## v0.8.7

- fix: |UI| Corrigir problema no exibição de data no dispositivo móvel
- feat: |Worker| Suporte ao envio de e-mails via `SMTP`, utilizando [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

## v0.8.6

- feat: |UI| Anúncios suportam formato HTML
- feat: |UI| `COPYRIGHT` suporta formato html
- feat: |Doc| Otimize a documentação de implantação, suplemento `Github Actions Deployment Documentation`, adicione `Worker Variable Description`

## v0.8.5

- feat: |mail-parser-wasm-worker| Corrigir o aviso do parâmetro `deprecated` ao chamar a função `initSync`
- feat: Cabeçalhos rpc convertidos e erros de digitação (#559)
- fix: Página de e-mail do Telegram usa iframe para exibir e-mail (#561)
- feat: |Worker| Adicione `REMOVE_ALL_ATTACHMENT` e `REMOVE_EXCEED_SIZE_ATTACHMENT` para remover anexos de e-mails, pois a análise dos e-mails pode causar perda de algumas informações, como imagens.

## v0.8.4

- fix: |UI| Corrigir erro da API de exclusão no portal administrativo quando não há e-mail de destinatário
- feat: |Bot do Telegram| Adicionar comando de limpeza de bot do Telegram para endereços inválidos e credenciais
- feat: Adicione a configuração `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` para desativar a criação de e-mails para usuários anônimos, permitindo apenas que usuários autenticados criem endereços de e-mail
- feat: Adicione a configuração `ENABLE_ANOTHER_WORKER` e `ANOTHER_WORKER_LIST` para chamar outras interfaces RPC do worker (#547)
- feat: |UI| Atualização automática da configuração salva no navegador, com intervalo de atualização configurável
- feat: A detecção de spam adiciona a lista de verificação quando-existente `JUNK_MAIL_CHECK_LIST` na configuração
- feat: |Worker| Adicione a classe `ParsedEmailContext` para armazenar em cache o conteúdo do e-mail parseado, reduzindo o tempo de processamento
- feat: |Ação do GitHub| A implantação do Worker adiciona o log de saída `DEBUG_MODE` e a configuração `BACKEND_USE_MAIL_WASM_PARSER` para determinar se o WASM será usado para analisar e-mails.

## v0.8.3

- feat: |Ação do GitHub| Adicione a funcionalidade de atualização automática e deploy
- feat: |UI| Configurações do usuário administrativo, suporte à exclusão da configuração oauth2
- feat: Adicione a lista de detecção de spam obrigatória `JUNK_MAIL_FORCE_PASS_LIST` na configuração

## v0.8.2

- fix: |Doc| Corrija alguns erros na documentação
- fix: |Ação do GitHub| Corrigir o problema de erro na ramificação de implantação frontend
- feat: Recurso de envio de e-mail pelo administrador
- feat: Backend administrativo, página de configuração de conta adiciona uma lista ilimitada de endereços de e-mail para envio

## v0.8.1

- feat: |Doc| Atualize a documentação de instalação do UI
- feat: |UI| Ocultar o ID do conta de caixa postal para os usuários
- feat: |UI| Adicione o botão `Forward` na página de detalhes do e-mail

## v0.8.0

- feat: |UI| Geração aleatória de endereço não excede o comprimento máximo
- feat: |UI| Exibição do horário por e-mail no fuso horário do navegador; é possível mudar para exibição do horário UTC nas configurações
- feat: Suporte para transferir e-mails para outros usuários

## v0.7.6

### Mudanças incompatíveis

O Worker de implantação do UI precisa clicar em Configurações -> Runtime, modificar as bandeiras de compatibilidade e adicionar `nodejs_compat`.

![worker-runtime](../../vitepress-docs/docs/public/ui_install/worker-runtime.png)

### Alterações

- feat: Suporte para definir previamente as informações do bot para reduzir a latência do callback no Telegram (#441)
- feat: Adicione o arquivo de construção da mini app do Telegram
- feat: Adicione se deseja ativar a verificação de spam `ENABLE_CHECK_JUNK_MAIL` configuração

## v0.7.5

- fix: Corrigir a verificação de validação do `name`

## v0.7.4

- feat: Página da lista de UI adiciona largura mínima
- fix: Corrigir a verificação de validação do `name`
- fix: Corrija o problema de configuração `DEFAULT_DOMAINS` vazia que não funciona

## v0.7.3

- feat: O Worker adiciona `ADDRESS_CHECK_REGEX`, um regex para o nome do endereço, apenas para verificação; a correspondência passará no teste
- fix: Correção de UI: ícone ativo da aba da página de login não alinhado corretamente
- fix: Correção de UI: problema com o pop-up de atualização da página administrativa e entrada de senha
- feat: Suporte ao login `OAuth2`, pode fazer login via `Github`, `Authentik` e outras partes terceiras. Veja os detalhes [OAuth2 Third-party Login](https://temp-mail-docs.awsl.uk/pt-BR/guide/feature/user-oauth2.html)

## v0.7.2

### Mudanças incompatíveis

A estrutura `webhook` adiciona o campo `enabled`; as configurações existentes precisam ser reativadas e salvas na página.

### Alterações

- fix: O Worker adiciona a configuração `NO_LIMIT_SEND_ROLE`, causando problema de falha de carregamento
- feat: O Worker adiciona a configuração `# ADDRESS_REGEX = "[^a-z.0-9]"` para uma regex que substitui símbolos ilegais. Se não estiver definida, o padrão é [^a-z0-9]. Use com cuidado, pois alguns símbolos podem causar problemas na recepção.
- feat: O Worker otimiza a lógica do webhook, suporta configuração global do webhook por administradores e adiciona um exemplo de integração `message pusher`.

## v0.7.1

- fix: Corrigir problema de falha no carregamento do papel de usuário
- feat: Configurações de conta administrativa adicionam configuração de lista negra de endereços de e-mail de origem

## v0.7.0

### Mudanças incompatíveis

Mudanças no DB: Adicionar tabela `passkey` para usuários, é necessário executar `db/2024-08-10-patch.sql` para atualizar o banco de dados `D1`.

### Alterações

- Docs: Atualizar new-address-api.md (#360)
- feat: O Worker adiciona a configuração `ADMIN_USER_ROLE`, para configurar o papel de usuário administrativo. Usuários com esse papel podem acessar a página de gerenciamento administrativo (#363).
- feat: O Worker adiciona a configuração `DISABLE_SHOW_GITHUB`, para definir se o link do GitHub será exibido.
- feat: O Worker adiciona a configuração `NO_LIMIT_SEND_ROLE`, para configurar papéis que podem enviar e-mails ilimitadamente
- feat: O usuário adiciona o método de login `passkey`, para o login do usuário, não é necessário senha
- feat: O Worker adiciona a configuração `DISABLE_ADMIN_PASSWORD_CHECK`, para definir se a verificação da senha do console administrativo será desativada. Se o seu site for acessível apenas de forma privada, você pode desativar essa verificação.

## v0.6.1

- páginas github actions && fix limpeza de e-mails dias 0 não entrando em vigor por @tqjason (#355)
- fix: O servidor proxy IMAP não suporta senha por @dreamhunter2333 (#356)
- O worker adiciona a configuração `ANNOUNCEMENT`, para configurar informações de anúncio por @dreamhunter2333 (#357)
- fix: Criar bot do Telegram com novo endereço: padrão é o primeiro domínio por @dreamhunter2333 (#358)

## v0.6.0

### Mudanças incompatíveis

Mudanças no DB: Adicionar tabela de papéis de usuário, é necessário executar `db/2024-07-14-patch.sql` para atualizar o banco de dados `D1`.

### Alterações

O arquivo de configuração do Worker adiciona `DEFAULT_DOMAINS`, `USER_ROLES` e `USER_DEFAULT_ROLE`. Veja a documentação [configuração do worker](https://temp-mail-docs.awsl.uk/pt-BR/guide/cli/worker.html).

- Remova o código relacionado a `apiV1` e as tabelas do banco de dados relacionadas
- Atualize a API `admin/statistics`, adicione informações de estatísticas de usuário
- Atualize as regras de endereço: permita apenas letras minúsculas e números. Para endereços históricos, o processamento em `lowercase` será realizado ao consultar e-mails.
- Adicione a funcionalidade de papel de usuário: `admin` pode definir papéis de usuário (atualmente é possível configurar domínio e prefixo para cada papel).
- Optimização de busca na página administrativa, busca automática ao digitar, corte automático de conteúdo de entrada

## v0.5.4

- Clique no logo 5 vezes para entrar na página de administração
- Correção: 401 não pode redirecionar para a página de login (autenticação de administrador e site)

## v0.5.3

- Corrija alguns bugs no servidor proxy SMTP IMAP
- Melhore a funcionalidade de exclusão de caixa de entrada/saída para usuários/administradores
- O administrador pode excluir os registros de permissão de envio
- Adicione a configuração do alias de e-mail chinês `DOMAIN_LABELS` [documentação](https://temp-mail-docs.awsl.uk/pt-BR/guide/cli/worker.html)
- Remova o código relacionado a `mail channels`
- O GitHub Actions adiciona a variável `FRONTEND_BRANCH` para especificar a ramificação de implantação (#324)

## v0.5.1

- Adicione `mail-parser-wasm-worker` para a análise de e-mails no worker, [documentação](https://temp-mail-docs.awsl.uk/pt-BR/guide/feature/mail_parser_wasm_worker.html)
- Adicione configurações de validação do comprimento do e-mail do usuário: `MIN_ADDRESS_LEN` e `MAX_ADDRESS_LEN`
- Corrigir `pages function` não encaminhando `telegram` problema api

## v0.5.0

- UI: Adicione cache local para gerenciamento de endereços
- Adicione `FORWARD_ADDRESS_LIST` endereço global de e-mail (equivalente a `catch all`)
- UI: Multilíngue utiliza roteamento para mudar idioma
- Adicione o salvamento de anexos à funcionalidade S3
- UI: Adicione as listas de e-mails recebidas `batch delete` e `batch download`

## v0.4.6

- O arquivo de configuração do Worker adiciona `TITLE = "Custom Title"`, pode personalizar o título do site
- Corrigir problema de KV não vinculado, impossível de excluir o endereço

## v0.4.5

- Carregamento lento do UI
- O bot do Telegram adiciona a funcionalidade de notificação global para usuários (usuários administradores)
- Adicionar suporte para usuários verificados da Cloudflare enviando e-mails
- Adicione `resend` para enviar e-mails. `resend` oferece APIs HTTP e SMTP, mais fácil de usar. Documentação: https://temp-mail-docs.awsl.uk/pt-BR/guide/config-send-mail.html

## v0.4.4

- Adicione a mini app do Telegram
- O bot do Telegram adiciona comandos `unbind` e `delete`
- Corrigir problema de texto multilinha no webhook

## v0.4.3

### Mudanças incompatíveis

Arquivo de configuração `main = "src/worker.js"` alterado para `main = "src/worker.ts"`

### Alterações

- Configuração da whitelist do `telegram bot`
- `ENABLE_WEBHOOK` adicionar webhook
- UI: a página de administração usa abas de dois níveis
- UI: pode alternar diretamente os endereços na página inicial após o login
- UI: o outbox também usa exibição de visualização dividida (semelhante ao inbox)
- `SMTP IMAP Proxy` adiciona visualização de caixa de saída

* feat: Bot do Telegram TelegramSettings && webhook por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/244>
* Corrigir a construção por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/245>
* feat: Mudanças no UI feitas por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/247>
* feat: SMTP IMAP Proxy: adicione sendbox && UI: sendbox usa visualização dividida por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/248>

## v0.4.2

- Corrija alguns bugs no servidor proxy SMTP IMAP
- Corrija erros no texto da interface do UI, a interface adiciona o número da versão
- Adicione a documentação do bot do Telegram: https://temp-mail-docs.awsl.uk/pt-BR/guide/feature/telegram.html

* fix: Servidor IMAP por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/227>
* fix: Manutenção de rótulo incorreto por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/229>
* feat: Adicione a versão para frontend e backend por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/230>
* feat: Adicione funções de página proxy para acelerar a resposta por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/234>
* feat: Adicione a página sobre por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/235>
* feat: remover mailV1Alert && corrigir mobile showSideMargin por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/236>
* feat: Bot do Telegram por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/238>
* fix: Remover o endereço de limpeza porque muitas tabelas precisam ser limpas por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/240>
* feat: docs: Bot do Telegram por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/241>
* fix: smtp_proxy: não é possível decodificar 8bit && bot do tg com novo endereço aleatório por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/242>
* fix: smtp_proxy: atualize o erro imap4.NoSuchMailbox por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/243>

### v0.4.1

- O nome de usuário é limitado a no máximo 30 caracteres
- Corrija o `/external/api/send_mail` não retornar o bug (#222)
- Adicione o serviço `IMAP proxy`, suporte à visualização de e-mails via `IMAP`
- A interface de usuário adiciona exibição do número da versão

* feat: use a função comum handleListQuery quando a consulta é por página por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/220>
* fix: Erros de digitação por @lwd-temp em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221>
* fix: nome max 30 && /external/api/send_mail não retorna resultado por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/222>
* fix: O smtp_proxy_server suporta decodificação do charset de e-mails por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/223>
* feat: Adicione o servidor proxy IMAP por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/225>
* feat: A interface mostra a versão de @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/226>

### Novos colaboradores

* @lwd-temp fez sua primeira contribuição em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221>

## v0.4.0

### Alterações no banco de dados e incompatibilidades

Adicionadas tabelas relacionadas a usuários para armazenar informações de usuário

- `db/2024-05-08-patch.sql`

### Mudanças na configuração

Ativar a verificação de e-mail para registro de usuários requer `KV`

```toml
# kv config for send email verification code
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"
```

### alterações na função

- Adicione funcionalidade de registro de usuário, permita vinculação de endereços de e-mail e obtenha automaticamente as credenciais JWT de e-mail após a vinculação
- Adicione exibição de texto padrão para e-mails, botão de alternar modo de exibição de texto e HTML para e-mails
- Corrija o `BUG`: nomes de e-mails gerados aleatoriamente são inválidos #211
- A página de e-mail `admin` suporta busca de conteúdo de e-mail #210
- Corrija o bug em que e-mails não são apagados ao excluir endereços #213
- A UI adiciona configuração de posição de abas globais e configuração de margem lateral.

* feat: Atualize os documentos por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/204>
* feat: Adicione o botão “Deploy to Cloudflare Workers” por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/205>
* feat: Adicione os documentos sobre Deploy para Cloudflare Workers por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/206>
* feat: Adicione o UserLogin por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/209>
* feat: admin busca caixa postal && fixar generateName multi dot && user jwt exp em 30 dias && UI globalTabplacement && usarSideMargin por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/214>
* feat: Verifique a UI de openSettings na página de Login por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/215>
* feat: Mudar o UI de AdminContact para comum por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/217>
* feat: docs por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/218>

## v0.3.3

- Corrigir erro de exclusão de e-mail no administrador
- UI: Botão de responder e-mail, texto original do e-mail #186
- Adicionar lista negra de endereços de e-mail para envio
- Adicione a configuração do CAPTCHA `CF Turnstile`
- Adicione `/external/api/send_mail` para a API de envio de e-mails, use a verificação do corpo do e-mail #194

## v0.3.2

## Alterações

- UI: Adicionar botão de e-mail de resposta
- Adicione uma funcionalidade de limpeza programada, configurável na página de administração (é necessário habilitar a tarefa programada no arquivo de configuração)
- Corrigir problema de exclusão de conta sem resposta

* feat: UI: O @dreamhunter2333 adicionou o botão de resposta no MailBox em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/187>
* feat: Adicione o cron para limpeza automática por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/189>
* fix: Excluir conta por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/190>

## v0.3.1

### Alterações no banco de dados

Adicionada tabela `settings` para armazenar informações de configuração gerais

- `db/2024-05-01-patch.sql`

### Alterações

- `ENABLE_USER_CREATE_EMAIL` se permite que usuários criem e-mails
- Permita que o administrador crie e-mails sem prefixo
- Adicione `SMTP proxy server`, suporte ao envio de e-mails via SMTP
- Corrija alguns casos em que os navegadores não conseguem carregar `wasm`, usando js para analisar e-mails
- O rodapé adiciona `COPYRIGHT`
- A interface do usuário permite que os usuários mudem o modo de exibição do e-mail `v-html` / `iframe`
- Adicione a página de configuração do conta `admin`, suportando a configuração de lista negra de nomes de registro de usuários

* feat: Suporte administrativo: crie endereço && adicione ENABLE_USER_CREATE_EMAIL… por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/175>
* feat: Adicione o servidor proxy SMTP por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/177>
* fix: cf ui var é uma string criada por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/178>
* fix: Caixa de mensagens UI de 100vh a 80vh por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/179>
* fix: smtp_proxy_server hostname && adicionar imagem do Docker para linux/arm64 por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/180>
* fix: Alguns navegadores não suportam WASM por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/182>
* feat: Adicione a COPYRIGHT por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/183>
* feat: UI: adicionar página de usuário: useIframeShowMail && mailboxSplitSize por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/184>
* feat: Adicione endereço_block_list para novo endereço por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/185>

## v0.3.0

### Mudanças incompatíveis

O prefixo da tabela `address` será migrado do código para o banco de dados. Por favor, substitua `tmp` no SQL abaixo pelo seu prefixo e então execute.
Se seus dados são importantes, por favor faça um backup do seu banco de dados primeiro.

**Nota: Substitua o prefixo**

```sql
update
    address
set
    name = 'tmp' || name;
```

### Alterações

- Migrar o prefixo da tabela `address` do código para o banco de dados
- A página de conta `admin` adiciona os números de envio/recebimento de e-mails
- A página de "outbox" do `admin` tem como padrão exibir tudo
- A página de permissões do `admin` suporta busca por endereço
- A página de e-mail `admin` utiliza uma interface de visualização dividida.

* feat: Remover a lógica PREFIX no db por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/171>
* feat: Página administrativa: adicionar conta, contar e-mails, enviar via Sendbox padrão para tudo, sen… por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/172>
* feat: Todos os e-mails usam o MailBox Component desenvolvido por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/173>

**Changelog Completo**: https://github.com/dreamhunter2333/cloudflare_temp_email/compare/0.2.10...v0.3.0

## v0.2.10

- `ENABLE_USER_DELETE_EMAIL` se permite que usuários apaguem contas e e-mails
- `ENABLE_AUTO_REPLY` se ativar resposta automática
- Melhorar a mensagem de erro de fetchAddressError
- O atualização automática mostra o contador regressivo

* feat: Atualização dos documentos por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/165>
* feat: Adicionar ENABLE_USER_DELETE_EMAIL e ENABLE_AUTO_REPLY, corrigir a tradução de fetchAddressError e exibir o intervalo de atualização automática · @dreamhunter2333 <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/169>

## v0.2.9

- Adicione editor de texto rico
- Informações de contato do administrador; não será exibida se não estiver configurada. Pode ser configurada qualquer string `ADMIN_CONTACT = "xx@xx.xxx"`
- O saldo padrão para envio de e-mails, se não definido, será 0 `DEFAULT_SEND_BALANCE = 1`

## v0.2.8

- Permitir que os usuários excluam e-mails
- O administrador notifica o usuário por e-mail quando modifica as permissões de envio.
- A permissão padrão é 1
- Adicione o rate limiting do RATE_LIMITER para envio de e-mails e criação de novos endereços
- Algumas correções de bugs

- feat: Permitir que o usuário apague e-mails && notificar quando o acesso ao envio foi alterado por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/132>
- feat: Definir o saldo padrão de request_send_mail_access como 1 · @dreamhunter2333 <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/143>
- fix: O RATE_LIMITER não chama jwt por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/146>
- fix: delete_address não delete address_sender por @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/153>
- fix: O send_balance não é atualizado quando clicar em sendmail pelo @dreamhunter2333 em <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/155>

## v0.2.7

- Adicionada documentação de instalação da interface do usuário
- E-mail de suporte DKIM
- Configuração de limite de taxas para `/api/new_address`

## v0.2.6

- Adicionada página de saída de consulta de administrador
- Adicionar página de limpeza de dados administrativos

## 2024-04-12 v0.2.5

- Suporte para enviar e-mail

Mudanças no DB:

- `db/2024-04-12-patch.sql`

## 2024-04-10 v0.2.0

### Mudanças incompatíveis

- remover a configuração `ENABLE_ATTACHMENT`
- use o Rust WASM para analisar e-mails no frontend
- A API obsoleta foi movida para `/api/v1`

### Analisador de e-mails em Rust

Devido a alguns problemas com a biblioteca de análise de e-mails do nodejs, esta versão passa a usar o Rust WASM para chamar a biblioteca de análise de e-mails do Rust.

- Velocidade maior, bom suporte para anexos, pode exibir imagens de anexos em e-mails
- A análise suporta mais especificações RFC

### Alterações no banco de dados

A tabela `mails` será descartada, e o texto `raw` do novo `mail` será armazenado diretamente na tabela `raw_mails`.

## Passo de Atualização

```bash
git checkout v0.2.0
cd worker
wrangler d1 execute dev  --file=../db/2024-04-09-patch.sql --remote
pnpm run deploy
cd ../frontend
pnpm run deploy
```

Nota: Para mensagens históricas, use a página web “Deploy New” para visualizar dados antigos.

```bash
git checkout feature/backup
cd frontend
# Create a new pages for accessing old data
pnpm run deploy --project-name temp-email-v1
```

## 2024-04-09 v0.0.0

lançamento v0.0.0

## 2024-04-03

Mudanças no DB

- `db/2024-04-03-patch.sql`

Alterações:

- adicionar excluir conta
- adicionar busca no painel administrativo

## 2024-01-13

Mudanças no DB

- `db/2024-01-13-patch.sql`
