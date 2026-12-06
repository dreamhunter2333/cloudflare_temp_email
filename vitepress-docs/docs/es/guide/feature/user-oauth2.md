# Inicio de sesión con OAuth2 de terceros {#oauth2-third-party-login}

> [!WARNING] Nota
> El inicio de sesión de terceros registrará automáticamente una cuenta utilizando el correo electrónico del usuario (los correos con la misma dirección se considerarán la misma cuenta).
>
> Esta cuenta es la misma que una cuenta registrada y también puede establecer una contraseña a través de la función de olvidar contraseña.

## Registrar OAuth2 en plataformas de terceros {#register-oauth2-on-third-party-platforms}

### GitHub {#github}

- Por favor, primero cree una aplicación OAuth, y luego obtenga el `Client ID` y el `Client Secret`.
- El plantilla predeterminada de GitHub utiliza `https://api.github.com/user` como el punto de acceso para la información del usuario y lee
  El campo `email` del JSON devuelto. Si la cuenta de GitHub oculta su correo público, este campo
  es `null`, y vuelve a iniciar sesión `[400]: Failed to get user email from OAuth2 provider`.
- Arreglélo haciendo el correo electrónico público en el perfil de GitHub, o utilizando un proveedor/API que devuelva
  un campo de correo electrónico. Si el valor devuelto no es un correo electrónico estándar, utilice el "Formato de Correo".
  Sección “Transformación” a continuación.

Si no desea exponer su correo electrónico público en GitHub, utilice la API de la lista de correos de GitHub en su lugar:

| Campo | Valor |
|-------|-------|
| URL de información de usuario | `https://api.github.com/user/emails` |
| Clave de correo electrónico de usuario | `$[?(@.primary==true)].email` |
| Alcance | `user:email` |

Cuando se selecciona un `Public email` en el perfil GitHub, el `https://api.github.com/user` predeterminado
El endpoint con `User Email Key = email` todavía puede utilizarse. Basta con cambiar el correo de privado a
Es visible sin seleccionarlo, ya que el correo público aún puede hacer que la API `/user` devuelva `email: null`.

Referencia: [Crear una aplicación OAuth](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### Linux Hacer {#linux-do}

- Crea una aplicación en [Linux Do Connect](https://connect.linux.do/) para obtener `Client ID` y `Client Secret`.
- Linux Do devuelve un ID de usuario en lugar de un correo electrónico, por lo que necesitas activar la función de formato de correo.

### Authentik {#authentik}

- [Proveedor de Authentik OAuth2](https://docs.goauthentik.io/docs/providers/oauth2/)

## Configurar OAuth2 en el Admin Backend {#configure-oauth2-in-admin-backend}

![oauth2](/feature/oauth2.png)

### Campos de configuración {#configuration-fields}

| Campo | Descripción |
|-------|-------------|
| Nombre | Nombre del proveedor OAuth2, mostrado en la página de inicio de sesión |
| ID de cliente | ID de aplicación OAuth2 |
| Secreto del cliente | Secreto de la aplicación OAuth2 |
| URL de autorización | Point de acceso de autorización OAuth2 |
| URL del Token de Acceso | Punto de acceso para obtener Token de acceso |
| Formato de parámetros de Token de acceso | Formato de solicitud de token: `json` o `urlencoded` |
| URL de información de usuario | Punto de acceso para obtener información del usuario |
| Clave de correo electrónico de usuario | Clave para el campo de correo en la información del usuario, soporta JSONPath (p. ej., `$[0].email`) |
| URL de redirección | URL de llamada de callback OAuth2 |
| Alcance | Ámbito de permisos OAuth2 |

`Redirect URL` debe coincidir exactamente con el callback URL configurado en la aplicación OAuth de terceros.
El camino de callback del frontend por defecto es:

```text
https://your-frontend-domain/user/oauth2/callback
```

Incluso si su sitio utiliza rutas con prefijos de idioma, se recomienda aún configurar OAuth.
Proveedor con la URL de callback sin prefijo de idioma para evitar desajustes en la llamada de callback
idiomas.

### Transformación de formato de correo electrónico {#email-format-transformation}

Cuando OAuth2 devuelve un formato de correo electrónico no estándar (por ejemplo, devuelve un ID de usuario), puede activar la función de Formato de Correo.

| Campo | Descripción |
|-------|-------------|
| Activar Formato de Correo Electrónico | Activar la transformación de formato de correo electrónico |
| Patrón de expresiones regulares de correo electrónico | Expresión regular para coincidir con el valor original, utiliza grupos de captura `()` |
| Reemplazar Plantilla | Plantilla de reemplazo: utilice `$1`, `$2`, etc. para referenciar los grupos de captura. |

**Ejemplos:**

| Escenario | Valor original | Patrón de expresiones regulares | Reemplazar Plantilla | Resultado |
|----------|---------------|---------------|------------------|--------|
| ID a Correo Electrónico | `12345` | `^(.+)$` | `linux_do_$1@oauth.linux.do` | `linux_do_12345@oauth.linux.do` |
| Cambiar dominio | `john@old.com` | `^(.+)@old\.com$` | `$1@new.com` | `john@new.com` |
| Extraer nombre de usuario | `john@corp.com` | `^(.+)@.*$` | `$1@mymail.com` | `john@mymail.com` |

### Lista de permisos para direcciones de correo electrónico {#email-address-allow-list}

Cuando esté activado, solo los correos electrónicos de dominios especificados pueden iniciar sesión.

## Página de inicio de sesión de usuario de prueba {#test-user-login-page}

![Inicio de sesión OAuth2](/feature/oauth2-login.png)
