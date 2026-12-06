# Acceso y credenciales {#login-entry-points-and-credentials}

El frontend tiene tres puntos de entrada para diferentes objetos, y no comparten las mismas credenciales:

| Punto de entrada | Propósito | Credenciales |
|-------------|---------|-------------|
| `/` (o `/:lang/`) | Abre una bandeja de correo y accede a su bandeja de entrada, correos enviados y configuraciones de la bandeja de correo. | Token de sesión de buzón de correo (Dirección JWT). Habilitar `ENABLE_ADDRESS_PASSWORD` también permite el inicio de sesión con contraseña del buzón; habilitar `ADDRESS_PASSWORD_LOGIN_ONLY` al mismo tiempo hace que la página de inicio de sesión permita únicamente con contraseña. |
| `/user` (o `/:lang/user`) | Inicie sesión en el Centro de Usuarios y gestione múltiples buzones vinculados a un único cuenta de usuario | Disponible cuando `DISABLE_USER_SYSTEM` no está activado; utiliza el correo electrónico y la contraseña del usuario, la clave de paso o un proveedor OAuth2 configurado. |
| `/admin` (o `/:lang/admin`) | Abre la Consola Administrativa | `ADMIN_PASSWORDS`; cuando `DISABLE_USER_SYSTEM` no está activado, un cuenta de usuario cuya función coincida con `ADMIN_USER_ROLE` también funciona |

El correo electrónico de la cuenta utilizada para iniciar sesión en el Centro de Usuarios no es automáticamente una dirección de envío o recepción. Después de iniciar sesión, puede ver los correos en la pestaña **Bandeja de entrada**; para abrir directamente una bandeja de correo, seleccione **Abrir Bandeja de Correo** en la lista de bandejas. Ingresar a una bandeja de correo tampoco permite acceder al Centro de usuarios.
