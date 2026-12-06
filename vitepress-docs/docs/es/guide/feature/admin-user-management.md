# Administración de usuarios {#admin-user-management}

## Página de Gestión de Usuarios {#user-management-page}

![Administración de usuarios](/feature/admin-user-management.png)

## Configuración de usuario {#user-settings}

Configure el registro de usuarios y la verificación de correo electrónico aquí. Deshabilitar el registro no deshabilita el inicio de sesión para los usuarios existentes.

![Página de usuario administrador](/feature/admin-user-page.png)

## Deshabilitar el Sistema de Usuario {#disable-the-user-system}

Establezca `DISABLE_USER_SYSTEM = true` en el Worker para desactivar todo el sistema de usuarios: todos los endpoints `/user_api/*` devuelven 403 a través de un middleware compartido, los tokens de administrador de usuarios ya no autorizan solicitudes de administración, y el frontend oculta las interfaces de usuarios, incluyendo el centro de usuarios, la gestión de usuarios y las configuraciones de usuarios. Dejarlo sin establecer preserva el comportamiento existente.

Los buzones anónimos y el inicio de sesión con la contraseña de administrador siguen disponibles. No active también `DISABLE_ANONYMOUS_USER_CREATE_EMAIL`, ya que la creación de buzones por autocreación no estará disponible. Desactivar el sistema de usuarios no elimina a los usuarios o buzones existentes.
