# Guia da caixa postal {#mailbox-walkthrough}

## Leia e procure e-mails {#read-and-find-mail}

- Abra **Caixa de correio → Caixa de entrada** e selecione uma mensagem.
- O remetente, o assunto e a visualização prévia ajudam a distinguir mensagens semelhantes.
- A caixa de busca filtra a página atual.
- Use a paginação para e-mails mais antigos, ative a atualização automática para mensagens recebidas, ou selecione várias mensagens para ações em lote.
- Quando o rastreamento de leitura está ativado, o menu de mensagens permite marcar e-mails como lidos ou não lidos.

[![Lista de entrada, mensagem selecionada e controles de leitura](/screenshots/inbox-pt-BR.webp)](/screenshots/inbox-pt-BR.webp)

- Abra **Mais** para ver as ações de mensagem disponíveis.
- Quando ativado, **Resumir** produz um resumo e **Traduzir** traduz a mensagem no local.
- Use **Ver original** para voltar à fonte.
- A extração automática de códigos e links é configurada separadamente.

[Extração de IA, resumos e tradução](./ai-extract)

## Notificações de novos e-mails {#web-push}

A permissão só é solicitada ao ativar as notificações nas configurações da caixa via HTTPS. No iOS/iPadOS 16.4 ou posterior, adicione o site à tela de início e abra-o por lá. Apenas o último dispositivo ativado em cada caixa recebe os avisos. O assunto, o remetente e o código extraído ou uma prévia podem aparecer na tela de bloqueio. Toque para abrir a mensagem. Avisos não entregues expiram após uma hora.

Atualize o D1 para `v0.0.13`. Gere as chaves com `npx web-push generate-vapid-keys` e salve a chave privada com `wrangler secret put VAPID_PRIVATE_KEY`. `ENABLE_WEB_PUSH=true` · `VAPID_PUBLIC_KEY` · `VAPID_SUBJECT=mailto:admin@example.com`

O vínculo dura até 180 dias, limitado pela validade da caixa e da assinatura do navegador. Acesse a caixa nos últimos 30 dias para renovar automaticamente. Desativar os avisos não afeta as outras caixas.

## Escrever, responder e enviar {#compose-reply-and-forward}

- Antes de atualizar, copie os rascunhos que deseja manter. As versões anteriores não registravam a qual caixa de correio pertenciam, por isso o editor não pode restaurá-los automaticamente com segurança.
- Use **Enviar e-mail** para escolher o remetente, inserir o destinatário e o assunto, e depois escreva em texto simples ou HTML.
- Abra **Modelos**, digite um nome e selecione **Salvar modelo**. Use o mesmo nome para atualizar um modelo. Ao aplicá-lo, o remetente e o destinatário são mantidos.
  - As ações com modelos exigem verificação de permissão online. Se o envio estiver desativado em todo o site, exclua os modelos nas configurações da caixa de correio ou na linha correspondente na central do usuário.
  - O assunto, a mensagem e o formato são salvos apenas neste navegador, separadamente para cada caixa de correio. Uma caixa recriada com o mesmo endereço não herda os modelos antigos. Os modelos do painel administrativo ficam separados.
  - Se o modelo mudar em outra aba enquanto você confirma a substituição ou exclusão, confira a lista atualizada e tente novamente.
  - As cópias locais permanecem após sair da conta ou excluir a caixa de correio do servidor. Use **Excluir modelo** para remover uma delas. Limpar os dados deste site no navegador remove todos os modelos, inclusive os das caixas excluídas, e os demais dados locais do site.
- Use **Responder** ou **Encaminhar** no leitor para começar com a mensagem selecionada.
- Verifique **Caixa de saída** após o envio.
- O site precisa de um método de envio configurado e a caixa postal precisa de acesso de envio.

[Configuração de envio](../config-send-mail) · [API de envio](./send-mail-api)

[![Formulário de composição mostrando o remetente, créditos restantes e editor](/screenshots/compose-pt-BR.webp)](/screenshots/compose-pt-BR.webp)

## Anexos {#attachments}

- Abra uma mensagem para visualizar seus anexos e prever imagens suportadas.
- Se o administrador configurou S3 ou R2, salve o anexo da mensagem e abra **Anexo S3** para baixar ou excluir a cópia armazenada.

[Configuração de armazenamento e exemplo ilustrado](./s3-attachment)

[![Anexo armazenado com controles de download e excluir](/screenshots/attachments-pt-BR.webp)](/screenshots/attachments-pt-BR.webp)

## Respostas automáticas {#automatic-replies}

- Abra **Resposta automática**, ative a regra, insira o nome de exibição, assunto e resposta, e salve.
- Deixe o filtro de remetente vazio para corresponder a todos os remetentes, ou insira o prefixo ou expressão regular necessário.
- Mensagens novas que se encaixam acionam a resposta.

Ative `ENABLE_AUTO_REPLY` no Worker antes de configurar a regra. Delimite expressões regulares com barras, por exemplo `/@example\.com$/`.

A resposta automática exige um Message-ID. Cópias encaminhadas internamente não acionam a resposta automática no destino.

[![Formulário de resposta automática e filtro de remetente](/screenshots/auto-reply-pt-BR.webp)](/screenshots/auto-reply-pt-BR.webp)

## Aparência e layout de leitura {#appearance-and-reading-layout}

- Use o cabeçalho da interface para trocar o tema ou o idioma.
- **Aparência** controla a largura da janela dividida, o modo de lista de tamanho completo, as linhas de visualização e o intervalo de atualização.
- A caixa de entrada principal e o modo simples usam «Anterior» e «Próximo» por padrão. Ative **Mostrar o total de páginas** em **Aparência** para solicitar o total exato. A caixa principal mostra botões de página numerados no desktop ou um campo de número da página e o total de páginas no celular; o modo simples mantém os botões e mostra a posição e o total quando há mais de um e-mail. O mesmo vale se uma versão anterior do Worker retornar `count`. A preferência fica salva neste navegador.
- **Modo simples** abre um leitor compacto.
- Os e-mails HTML são exibidos separadamente dos estilos da página.

[![Layout da caixa postal, visualização e controles de atualização](/screenshots/appearance-pt-BR.webp)](/screenshots/appearance-pt-BR.webp)

[![Uma mensagem no modo compacto](/screenshots/simple-pt-BR.webp)](/screenshots/simple-pt-BR.webp)
