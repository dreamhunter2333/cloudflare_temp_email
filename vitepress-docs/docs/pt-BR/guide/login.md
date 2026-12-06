# Acesso e credenciais {#login-entry-points-and-credentials}

O frontend tem três pontos de entrada para diferentes objetos, e eles não compartilham as mesmas credenciais:

| Ponto de entrada | Propósito | Credenciais |
|-------------|---------|-------------|
| `/` (ou `/:lang/`) | Abra uma caixa de correio e acesse sua caixa de entrada, e-mails enviados e configurações da caixa de correio | Token de sessão da caixa de correio (Endereço JWT). Ativar `ENABLE_ADDRESS_PASSWORD` também permite login com senha da caixa de correio; ativar `ADDRESS_PASSWORD_LOGIN_ONLY` ao mesmo tempo torna a página de login apenas para senha. |
| `/user` (ou `/:lang/user`) | Faça login no Centro de Usuários e gerencie várias caixas de correio vinculadas a uma conta de usuário | Disponível quando `DISABLE_USER_SYSTEM` não está ativado; utiliza o e-mail e senha do usuário, chave pass, ou um provedor OAuth2 configurado. |
| `/admin` (ou `/:lang/admin`) | Abra a Consola de Administração | `ADMIN_PASSWORDS`; quando `DISABLE_USER_SYSTEM` não estiver ativado, uma conta de usuário cujo papel corresponde a `ADMIN_USER_ROLE` também funciona |

O e-mail da conta usado para entrar no Centro de Usuários não é automaticamente um endereço de envio ou recebimento. Após fazer login, você pode visualizar e-mails na aba **Inbox**; para abrir diretamente uma caixa de correio, selecione **Abrir Caixa de Correio** na lista de caixas de correio. Entrar em uma caixa de correio não faz com que você entre também no Centro de Usuários.
