# Login de Terceiros OAuth2 {#oauth2-third-party-login}

> [!WARNING] Nota
> O login de terceiros registrará automaticamente uma conta usando o e-mail do usuário (e-mails com o mesmo endereço serão considerados a mesma conta).
>
> Este conta é a mesma que uma conta registrada e também pode definir uma senha através da função de esquecer senha

## Registre OAuth2 em plataformas de terceiros {#register-oauth2-on-third-party-platforms}

### GitHub {#github}

- Por favor, crie primeiro um app OAuth, e depois obtenha o `Client ID` e o `Client Secret`.
- O modelo padrão do GitHub usa `https://api.github.com/user` como o endpoint de informações do usuário e lê
  o campo `email` do JSON retornado. Se a conta do GitHub esconde seu e-mail público, este campo
  é `null`, e login retorna `[400]: Failed to get user email from OAuth2 provider`.
- Solucione isso tornando o e-mail público no perfil do GitHub, ou usando um provedor/API que retorne
  um campo de e-mail. Se o valor retornado não for um e-mail padrão, use o "Formato de E-mail"
  Seção "Transformação" abaixo.

Se você não quiser exibir um e-mail público no GitHub, use a API da lista de e-mails do GitHub:

| Campo | Valor |
|-------|-------|
| URL da Informação do Usuário | `https://api.github.com/user/emails` |
| Chave de E-mail do Usuário | `$[?(@.primary==true)].email` |
| Escopo | `user:email` |

Quando um `Public email` é selecionado no perfil GitHub, o padrão `https://api.github.com/user`
O endpoint com `User Email Key = email` ainda pode ser usado. Basta mudar o e-mail de privado para
Visível sem selecioná-lo, pois o e-mail público ainda pode fazer a API `/user` retornar `email: null`.

Referência: [Criando um App OAuth](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### Linux Do {#linux-do}

- Crie um aplicativo em [Linux Do Connect](https://connect.linux.do/) para obter `Client ID` e `Client Secret`.
- O Linux Do retorna um ID de usuário em vez de um e-mail, então você precisa ativar a funcionalidade de Formato de E-mail

### Authentik {#authentik}

- [Provedor Authentik OAuth2](https://docs.goauthentik.io/docs/providers/oauth2/)

## Configurar OAuth2 no Admin Backend {#configure-oauth2-in-admin-backend}

![oauth2](/feature/oauth2.png)

### Campos de Configuração {#configuration-fields}

| Campo | Descrição |
|-------|-------------|
| Nome | Nome do provedor OAuth2, exibido na página de login |
| ID do cliente | ID da aplicação OAuth2 |
| Segredo do Cliente | Segredo da aplicação OAuth2 |
| URL de Autorização | Endpoint de autorização OAuth2 |
| URL do Token de Acesso | Ponto de terminação para obter Token de Acesso |
| Formato de Parâmetros do Token de Acesso | Formato de solicitação de token: `json` ou `urlencoded` |
| URL da Informação do Usuário | Ponto de extremidade para obter informações do usuário |
| Chave de E-mail do Usuário | Chave para o campo de e-mail nas informações do usuário, suporta JSONPath (por exemplo, `$[0].email`) |
| URL de redirecionamento | URL de callback OAuth2 |
| Escopo | Escopo de permissões OAuth2 |

`Redirect URL` deve exatamente corresponder à chamada URL configurada no aplicativo OAuth de terceiros.
O caminho de callback do frontend padrão é:

```text
https://your-frontend-domain/user/oauth2/callback
```

Mesmo que seu site use rotas com prefixo de localização, ainda é recomendado configurar o OAuth
Provedor com o URL de callback sem prefixo de localização, para evitar discrepâncias no callback entre
línguas.

### Transformação de Formato de E-mail {#email-format-transformation}

Quando o OAuth2 retorna um formato de e-mail não padrão (por exemplo, retorna um ID de usuário), você pode ativar a funcionalidade Formato de E-mail.

| Campo | Descrição |
|-------|-------------|
| Ativar Formato de E-mail | Ativar transformação de formato de e-mail |
| Padrão de Expressão Regular de E-mail | Expressão regular para corresponder ao valor original, use grupos de captura `()` |
| Substituir Modelo | Modelo de substituição: use `$1`, `$2`, etc. para referenciar os grupos de captura |

**Exemplos:**

| Cenário | Valor Original | Padrão de Expressão Regular | Substituir Modelo | Resultado |
|----------|---------------|---------------|------------------|--------|
| ID para E-mail | `12345` | `^(.+)$` | `linux_do_$1@oauth.linux.do` | `linux_do_12345@oauth.linux.do` |
| Alterar domínio | `john@old.com` | `^(.+)@old\.com$` | `$1@new.com` | `john@new.com` |
| Extrair Nome de Usuário | `john@corp.com` | `^(.+)@.*$` | `$1@mymail.com` | `john@mymail.com` |

### Lista de Permissão de Endereço de E-mail {#email-address-allow-list}

Quando ativado, apenas e-mails de domínios especificados podem ser usados para login.

## Página de Login do Usuário de Teste {#test-user-login-page}

![Login OAuth2](/feature/oauth2-login.png)
