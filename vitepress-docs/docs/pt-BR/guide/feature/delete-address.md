# API de exclusão de endereços {#delete-address-api}

## API de Excluir Endereço do Administrador {#admin-delete-address-api}

Excluir um endereço por ID de endereço. Este endpoint requer autenticação de administrador e exclui os dados relacionados (e-mails, configurações do remetente, vinculações, etc.).

```bash
DELETE /admin/delete_address/:id
```

Cabeçalho:

- `x-admin-auth: <admin_password>`

Exemplo de resposta:

```json
{ "success": true }
```

## API de Excluir Endereço do Usuário {#user-delete-address-api}

Excluir caixa de correio por endereço JWT. A solicitação requer permissão do token de endereço e exclui os dados relacionados (e-mails recebidos, itens enviados, dados de resposta automática, vinculações de remetente, vinculações de usuário e registros de vinculação do Telegram).

```bash
DELETE /api/delete_address
```

Cabeçalhos:

- `Authorization: Bearer <address_jwt>`

Notas:

- `ENABLE_USER_DELETE_EMAIL` deve estar ativado.
- A credencial de endereço pode ser obtida em `/api/new_address` ou `/admin/new_address`.

Exemplo de resposta:

```json
{ "success": true }
```
