# Códigos de resgate {#redemption-codes}

Defina `ENABLE_REDEEM_CODE = true` para ativar a página `/redeem` independente para validação de códigos e concessão de benefícios. Pagamentos, pedidos, estoque e emissão de cartões ficam fora deste projeto. Os códigos gerados no Admin podem ser exportados para uma plataforma de vendas externa. Quando desativado, a entrada da página, o menu de Administrador e as APIs relacionadas ficam indisponíveis.

Opcionalmente, defina `REDEEM_CODE_URL` para a página externa onde os usuários obtêm os códigos. A página de resgate oculta esse link quando a variável não está definida.

## Resgate o código {#redeem-a-code}

- Abra a página de resgate do site, insira o código e verifique-o.
- Analise os benefícios e o destino antes de confirmar.
- Um código pode conceder um papel, enviar créditos para uma caixa postal ou uma caixa postal personalizada.

[![Formulário de resgate mostrando os três tipos de benefícios disponíveis](/screenshots/redeem-user-pt-BR.webp)](/screenshots/redeem-user-pt-BR.webp)

## Banco de dados {#database}

Execute a migração do banco de dados a partir da página de banco de dados administrativo após a atualização. Os arquivos de migração e `db/schema.sql` são a fonte de verdade para a estrutura das tabelas.

Quando o Admin cria códigos, o Worker usa `crypto.randomUUID()` para gerar códigos UUID v4 sem prefixo fixo. `code` armazena o código de resgate em texto puro com distinção entre maiúsculas e minúsculas, para que as exportações do Admin contenham códigos utilizáveis. `redeem_type` seleciona o processador de negócios, e `value` é uma string simples processada por esse processador. O sistema mantém `redeemed`, `result` e o data e hora do resgate. `result` armazena o resultado do resgate em JSON criptografado com AES-256-GCM, usando uma chave derivada de `JWT_SECRET`. Cada código requer um `expires_at` futuro; após o vencimento, o código não pode ser resgatado nem seu resultado consultado. Alterar `JWT_SECRET` invalida tanto as credenciais de endereço existentes quanto os resultados de resgate armazenados.

A plataforma externa vende e distribui apenas códigos exportados pelo Admin. Este projeto não lida com pagamentos, pedidos ou estoque.

## Benefícios suportados {#supported-benefits}

### Benefícios do papel {#role-benefits}

```text
redeem_type = role
value = vip
```

O papel deve existir em `USER_ROLES` e não pode ser igual a `ADMIN_USER_ROLE`. A recompensa aplica todos os privilégios de prefixo, domínio, contagem de endereços e envio configurados para aquele papel. Configure um papel com `prefix: ""` para endereços sem prefixo permanentes.

O resgate preserva um papel existente que difere tanto do papel padrão quanto do papel alvo, deixando o código disponível para uso. Esta verificação também se aplica a resgates concorrentes de diferentes papéis. Quando usuários autenticados resgatam para si mesmos, a página atualiza a configuração de papel e o token de acesso.

### Créditos de envio {#sending-credits}

```text
redeem_type = send_balance
value = 100
```

Isso adiciona ao `address_sender.balance` para o endereço de destino inserido na página de resgate. Caixas postais sem registro do remetente recebem primeiro `DEFAULT_SEND_BALANCE`, seguido pelos créditos resgatados; registros existentes não recebem créditos padrão novamente. Os créditos pertencem a um endereço de e-mail. O resgate não reativa um endereço desativado por um administrador.

### Caixa postal personalizada {#custom-mailbox}

```text
redeem_type = address_prefix_once
value = vip
```

`value` aceita letras minúsculas e dígitos, ou pode estar vazio, e deve deixar pelo menos um caractere abaixo de `MAX_ADDRESS_LEN` para entrada do usuário. O resgate acrescenta o valor ao início do nome digitado pelo usuário, e depois cria o endereço com o prefixo do sistema desativado; a regex e a lista de bloqueio do nome de endereço configurados ainda são aplicados. Portanto, um valor vazio cria um endereço sem prefixo. O primeiro resgate cria um endereço e escreve a resposta completa para `result` em formato criptografado. A página exibe apenas o endereço e as credenciais; não muda para ou vincula a caixa postal automaticamente. Mais resgates antes da expiração retornam o mesmo resultado completo. Se a limpeza do endereço temporário remover sua linha, o resultado não estará mais disponível e o sistema não criará novamente o endereço.

## Admin {#admin}

A página do código de resgate do Admin filtra por um tipo de cada vez e exibe colunas de negócios específicas para cada tipo. A geração em lote e a exportação usam o tipo atualmente selecionado. Os códigos de um lote compartilham seu valor de benefício, estado ativo e data de expiração, com um limite de 500 códigos UUID v4 por lote. Após a geração, a página baixa um CSV contendo apenas aquele lote.

A exportação em CSV também é limitada a um único tipo por operação e contém códigos em texto puro utilizáveis. A caixa de diálogo de exportação requer um limite de linhas, limitado a 10.000.

A exportação CSV normal pode conter o JWT ou a senha de uma caixa postal resgatada. Compartilhe externamente apenas o CSV baixado ao gerar um lote novo.

## API {#api}

| Endpoint | Propósito |
| --- | --- |
| `POST /redeem_api/query` | Pergunte sobre o tipo, valor e status do código |
| `POST /redeem_api/result` | Recuperar o resultado de um código resgatado que não expirou |
| `POST /redeem_api/redeem` | Crie um endereço, atualize um papel ou adicione créditos de envio |

Os endpoints de resgate voltados para usuários contornam a autenticação de endereço, usuário e Administrador; o código em si é a credencial para o resgate. A senha de acesso ao site configurada ainda tem prioridade. Os endpoints também utilizam limitação de taxa de IP e controles de acesso. As escritas de papéis e créditos são consumidas atomicamente uma vez. A primeira solicitação de endereço especial bem-sucedida registra o resultado completo, que permanece recuperável até a expiração.

O limite de solicitações por IP se aplica quando há um binding `RATE_LIMITER` e a Cloudflare fornece o IP do cliente.

Consulte o resultado com `POST /redeem_api/result` enquanto o código estiver ativo e no prazo. Cada resposta inclui `type` e os campos abaixo.

- `role`: `user_email`, `role`.
- `send_balance`: `address`, `amount`.
- `address_prefix_once`: `address`, `jwt`, `password` (se configurada). A caixa postal ainda deve existir. Se ela for removida, o endpoint de consulta retorna HTTP 400.

Repetir `POST /redeem_api/redeem` retorna a resposta completa salva apenas para uma caixa postal personalizada que ainda exista. Códigos de função ou créditos de envio já utilizados retornam HTTP 400 ao serem resgatados novamente.

## Adicionar tipos de benefício {#adding-benefit-types}

Para adicionar um benefício, registre um novo manipulador `redeem_type` com validação rigorosa de `value`, uma visualização segura e sua lógica de negócios. A tabela `redeem_codes` não precisa ser alterada.
