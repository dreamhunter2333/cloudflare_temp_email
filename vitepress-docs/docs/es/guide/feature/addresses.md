# Direcciones de correo {#mailbox-addresses}

## Crear y volver a abrir una bandeja de correo {#create-and-reopen-a-mailbox}

- En el punto de entrada de la bandeja de correo, elija un dominio permitido y genere o ingrese un nombre.
- Dependiendo de la política del sitio, también puede elegir un subdominio o un tiempo de expiración.
- Guarde las credenciales o establezca una contraseña de buzón para volver a abrir la dirección.
- Los administradores pueden crear direcciones de forma individual o en lotes.

[Métodos de inicio de sesión](../login) · [Subdominios](./subdomain) · [API de creación de direcciones](./new-address-api)

La contraseña del buzón está disponible con `ENABLE_ADDRESS_PASSWORD`. En el modo de contraseña obligatoria, el token caduca a los 30 días si no se renueva. Guarda la contraseña del buzón para volver a entrar cuando caduque.

[![Acceso a un buzón individual o creación de una dirección](/screenshots/mailbox-login-es.webp)](/screenshots/mailbox-login-es.webp)

[![Creación de direcciones en la consola de administración](/screenshots/create-es.webp)](/screenshots/create-es.webp)

## Configuración del buzón {#mailbox-settings}

- Abre **Configuración del buzón** para ver las credenciales disponibles, cambiar la contraseña de la bandeja de correo, borrar los correos recibidos o enviados, o eliminar la dirección si es posible.
- Limpiar el correo y eliminar una dirección afectan los datos almacenados.

[API de buzón y renovación de sesión](./mail-api) · [Eliminación de dirección](./delete-address)

[![Credenciales de la bandeja de correos, contraseña y acciones de limpieza](/screenshots/mailbox-settings-es.webp)](/screenshots/mailbox-settings-es.webp)
