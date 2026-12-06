# Cloudflare Email Routing {#cloudflare-email-routing}

> [!IMPORTANT] Un dominio es una condición previa indispensable para la implementación.
> La recepción de correos en este proyecto **depende completamente de** Cloudflare Email Routing. Antes de desplegar Worker / Pages, debe tener ya:
>
> - Un dominio cuyo DNS está alojado en Cloudflare.
> - Correo electrónico Routing habilitado en ese dominio en el panel Cloudflare, con el `Email DNS records` proporcionado.
>
> Después de desplegar al Worker, también debe configurar una regla de enrutamiento de tipo “Catch-all” para entregar correos a ese Worker. Sin completar ambas fases, **no se recibirá ningún correo entrante ni código de verificación**, incluso si la implementación del Worker / Pages tiene éxito.

1. En la consola CF para el dominio correspondiente bajo `Email Routing`, configure el `Email DNS records`. Si hay varios dominios, debe configurar `Email DNS records` para cada dominio.

2. Antes de asociar una dirección de correo electrónico con tu Worker, necesitas habilitar el enrutamiento de correos y tener al menos una dirección de correo electrónico verificada (dirección de destino).

3. Configure el `Catch-all address` en las reglas de enrutamiento del `Email Routing` de cada dominio para enviar a `worker`.

![email](/readme_assets/email.png)

> [!WARNING] Los subdominios deben configurarse por separado
> Si desea recibir correos en un **subdominio** (por ejemplo, `mail.example.com`), debe activar `Email Routing` en **ese subdominio** en el panel de control de CF y configurar sus registros DNS de correo y la regla Catch-all por separado. Activar el enrutamiento de correo solo en el dominio principal **no cubre los subdominios**, y un subdominio **no hereda** la configuración de enrutamiento de correo del dominio padre; los correos dirigidos a un subdominio que no ha sido habilitado individualmente **fallarán en entregar**.
