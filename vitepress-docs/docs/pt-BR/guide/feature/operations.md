# Guia de administração {#admin-walkthrough}

Abra a Consola de Administração em `/admin` usando uma senha de administrador ou uma conta com o papel de administrador. [Acesso e permissões de administrador](./admin)

## Caixas postais, usuários e papéis {#mailboxes-users-and-roles}

- Em **Gerenciamento de caixas de correio**, faça consultas ou classifique endereços, verifique o número de e-mails neles, crie endereços em lotes e gerencie caixas postais existentes.
- Use a seção **E-mails** para inspecionar e-mails recebidos, de endereço desconhecido e enviados.
- Use as configurações de acesso do remetente para conceder ou limitar o envio.

[Gerenciamento de caixa postal e exportação em lotes](./admin) · [Configuração de envio](../config-send-mail)

[![Lista de caixas postais administrativa com operações por endereço](/screenshots/addresses-pt-BR.webp)](/screenshots/addresses-pt-BR.webp)

- Em **User**, examine os endereços vinculados de uma conta, atribua seu papel ou gerencie o acesso.
- Os limites por papel controlam quantos endereços um usuário pode associar.
- As configurações do Worker também podem restringir domínios e prefixos por papel.

[Administração de usuários](./admin-user-management) · [Variáveis do Worker](../worker-vars)

[![Lista de contas no console de administração](/screenshots/users-pt-BR.webp)](/screenshots/users-pt-BR.webp)

[![Limites de endereço para duas funções de exemplo](/screenshots/roles-pt-BR.webp)](/screenshots/roles-pt-BR.webp)

Use as configurações **OAuth2** em **User** para registrar um provedor e configurar seu callback.

[Guia OAuth2](./user-oauth2)

[![Configurações do provedor OAuth2](/screenshots/oauth-pt-BR.webp)](/screenshots/oauth-pt-BR.webp)

## Controles de abuso e IA {#abuse-controls-and-ai}

- A administração do Mailbox inclui restrições de IP e ASN, bloqueio de impressões digitais, limites de solicitações e acesso do remetente.
- Os operadores também podem configurar senhas do site, regras de spam e encaminhamento.

[Controles de acesso de administrador](./admin) · [Configuração do Worker](../worker-vars) · [Lista de bloqueio de remetentes](./admin#received-email-sender-blocklist)

[![Configurações de IP e limite de solicitações](/screenshots/access-pt-BR.webp)](/screenshots/access-pt-BR.webp)

- A lista de seleção de extração de IA define quais caixas postais podem processar códigos e links recebidos.
- A extração suporta regras locais ou um modelo de IA configurado.
- Resumos e traduções sob demanda têm configurações separadas.

[Configuração de IA](./ai-extract)

[![Lista de endereços permitidos para extração de IA](/screenshots/ai-pt-BR.webp)](/screenshots/ai-pt-BR.webp)

## Códigos de resgate {#redemption-codes}

- Escolha um tipo de benefício, genere códigos em lotes, depois busque, desative ou exporte os códigos conforme necessário.
- Os usuários podem procurar um código antes de reivindicá-lo.

[Guia de código de resgate](./redeem-code)

[![Tipos de código de resgate e ações de lote](/screenshots/redeem-pt-BR.webp)](/screenshots/redeem-pt-BR.webp)

## Banco de dados, estatísticas e limpeza {#database-statistics-and-cleanup}

- **Configuração rápida → Banco de dados** exibe as versões de esquema em execução e esperadas.
- Use esta página para inicializar ou migrar o banco de dados, quando necessário.
- Selecione o plano D1 para comparar o uso com sua capacidade.
- Recursos opcionais como expiração de endereços ou e-mails brutos em blocos podem exigir uma migração de esquema.

[Configuração D1](../ui/d1) · [Bandeiras de recursos do Worker](../worker-vars)

[![Versões do esquema e capacidade de armazenamento D1](/screenshots/database-pt-BR.webp)](/screenshots/database-pt-BR.webp)

- **Estatísticas** exibe o total de e-mails, endereços e contas, além das tendências diárias.
- Selecione um período para analisar mudanças no e-mail recebido, e-mail enviado, registros e novos endereços.

[Detalhes das estatísticas](./admin#statistics)

[![Estatísticas de administração com tendências diárias de dados de amostra](/screenshots/statistics-pt-BR.webp)](/screenshots/statistics-pt-BR.webp)

- Em **Manutenção**, selecione uma categoria de limpeza e o limite de idade.
- Revisar antes de executar a limpeza ou ativar a tarefa agendada.
- A limpeza agendada requer um gatilho do cron do Worker.
- As políticas cobrem e-mails antigos, caixas postais inativos ou não vinculadas e endereços expirados.

[Configuração do Cron](../worker-vars)

[![Controles de manutenção para limpeza programada ou manual](/screenshots/cleanup-pt-BR.webp)](/screenshots/cleanup-pt-BR.webp)
