# Administração de usuários {#admin-user-management}

## Página de Gerenciamento de Usuários {#user-management-page}

![admin-user-management](/feature/admin-user-management.png)

## Configurações do Usuário {#user-settings}

Configure o registro de usuários e a verificação de e-mail aqui. Desativar o registro não desativa o login para usuários existentes.

![página de usuário administrativo](/feature/admin-user-page.png)

## Desativar o Sistema do Usuário {#disable-the-user-system}

Defina `DISABLE_USER_SYSTEM = true` no Worker para desativar todo o sistema de usuários: todos os endpoints `/user_api/*` retornarão 403 por meio de um middleware compartilhado, os tokens de administrador de usuários existentes não autorizarão mais solicitações de administração, e o frontend ocultará as interfaces de usuários, incluindo o centro de usuários, gerenciamento de usuários e configurações de usuários. Deixar sem definir preserva o comportamento existente.

Caixas de correio anônimas e login com senha de administrador continuam disponíveis. Não habilite também `DISABLE_ANONYMOUS_USER_CREATE_EMAIL`, ou a criação de caixas de correio por meio de autoatendimento ficará indisponível. Desabilitar o sistema de usuários não apaga os usuários ou caixas de correio existentes.
