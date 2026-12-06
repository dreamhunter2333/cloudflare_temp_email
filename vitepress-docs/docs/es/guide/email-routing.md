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

3. En un dominio raíz, dirige la dirección Catch-all al Worker desplegado.

![email](/readme_assets/email.png)

Para un subdominio fijo, activa Email Routing en ese subdominio y crea una regla por cada dirección exacta. Cloudflare ofrece Catch-all en el dominio raíz. Para subdominios aleatorios, consulta la [configuración con MX comodín y Catch-all en la raíz](./feature/subdomain).

[Cloudflare Email Routing](https://developers.cloudflare.com/email-service/configuration/subdomains/)
