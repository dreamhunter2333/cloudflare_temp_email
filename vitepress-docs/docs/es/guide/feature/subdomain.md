# Configurar correo en subdominios {#configure-subdomain-email}

::: warning Nota
Los correos electrónicos del subdominio podrían no poder enviar correos. Se recomienda utilizar los correos electrónicos del dominio principal para enviar correos y los del subdominio únicamente para recibirlos.

El canal de correo ya no está soportado. La referencia a continuación se limita únicamente a la parte de recepción.
:::

Referencia

- [Configurar correo con subdominio](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/164#issuecomment-2082612710)

## Crear direcciones de subdominio de segundo nivel aleatorias {#create-random-second-level-subdomain-addresses}

Si el enrutamiento de correo del dominio base ya está configurado, también se puede permitir que los usuarios creen buzones.
direcciones con un subdominio secundario aleatorio generado automáticamente, por ejemplo:

- Dominio base: `abc.com`
- Dirección creada: `name@x7k2p9q1.abc.com`

Esto es útil para la aislación de buzones y reducir los intentos repetidos en la misma dirección.

Añada estas variables de trabajador:

```toml
RANDOM_SUBDOMAIN_DOMAINS = ["abc.com"]
RANDOM_SUBDOMAIN_LENGTH = 8
```

- `RANDOM_SUBDOMAIN_DOMAINS`: dominios base que permiten subdominios aleatorios o ingresados manualmente
- `RANDOM_SUBDOMAIN_LENGTH`: longitud de la cadena aleatoria, rango `1-63`, valor por defecto `8`

Las API de create-address solo generan un subdominio aleatorio cuando la solicitud pasa explícitamente
`enableRandomSubdomain: true`. El frontend envía este campo cuando se activa "habilitar subdominio aleatorio".
La opción está marcada. Si llamas a `/api/new_address` o `/admin/new_address` tú mismo, inclúyela.
Cuerpo de la solicitud:

```json
{
  "name": "test",
  "domain": "abc.com",
  "enableRandomSubdomain": true
}
```

`domain` debe ser el dominio base configurado en `RANDOM_SUBDOMAIN_DOMAINS`, como `abc.com`.
Si desea crear una dirección bajo un subdominio específico como `team.abc.com`, no pase
`enableRandomSubdomain: true`; utilice el flujo de subdominio directo a continuación en su lugar.

Para los dominios base en `RANDOM_SUBDOMAIN_DOMAINS`, las páginas web y de administración ofrecen **Dominio Normal**,
Usa **Random Subdomain** y **Usa Custom Subdomain** como modos de selección única. En el modo personalizado,
Introduzca solo `team`; el frontend lo combina como `team.abc.com`.

> [!NOTE]
> Esta función solo añade un subdominio secundario aleatorio cuando se crea la bandeja de correo.
>
> Actualmente no existe un interruptor de backend que fuerce globalmente subdominios aleatorios; llamadas de API que lo hacen
> Si no se pasa `enableRandomSubdomain: true`, no se realizará el aleatorio automáticamente.

> [!IMPORTANT] Se requiere un registro MX DNS de wildcard para subdominios aleatorios
> El trabajador solo genera direcciones como `name@<random>.abc.com` — **ya sea que el correo realmente
> La llegada depende completamente de que el enrutamiento de DNS/Email esté configurado para `*.abc.com`**, y
> El enrutamiento de correos de Cloudflare **no** propaga la configuración del dominio base a los subdominios.
> Ver Cloudflare's [Correo electrónico Routing — Subdomains](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> documentación.
>
> Hay dos formas de hacer que `*.abc.com` sea entregable:
>
> 1. **DNS-sólo comodín MX (función más grande)** — En su DNS, copiar **todos los MX existentes
>    Registro en `abc.com`** para alojar `*`, preservando la **prioridad** y el valor de destino de cada registro.
>    Esto hace que `*.abc.com` se resuelva a los mismos destinos MX que el apex, de modo que los correos fluyen hacia
>    La misma zona de enrutamiento de correo electrónico de Cloudflare, y es recogida por la regla Catch-all de apex que apunta a
>    en el Trabajador. No se necesita ninguna acción adicional por parte de Cloudflare.
> 2. **Panel de control de Cloudflare "Añadir subdominio"** — Agrega el subdominio específico en el Enrutamiento de Correos
>    El panel de control y la configuración de su regla de enrutamiento DNS + Catch-all se realizan por separado. Esto abarca únicamente
>    El subdominio específico que agregas, por lo que no es adecuado para subdominios aleatorios arbitrarios.
>
> Para buzones de correo de subdominio aleatorio, la opción **(1)** es el camino recomendado. Sin ella,
> La función de subdominio aleatorio parecerá funcionar en la interfaz, pero los correos entrantes nunca llegarán al
> Trabajador.
>
> Problema de referencia: [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035)

## Deje que las API especificen otros subdominios directamente {#let-apis-specify-other-subdomains-directly}

Si un dominio base no está en `RANDOM_SUBDOMAIN_DOMAINS`, pero los llamadores de la API aún necesitan crear
Direcciones como `team.abc.com` directamente, habilitar:

```toml
ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH = true
```

Cuando esta se activa, siempre que `abc.com` esté en la lista de dominios base permitidos, lo siguiente
Las direcciones pueden crearse a través de `/api/new_address` o `/admin/new_address`:

- `name@team.abc.com`
- `name@dev.team.abc.com`

> [!NOTE]
> Este switch solo relaja la validación del dominio de la API create-address. No cambia el frontend.
> Ámbito del dominio o cree rutas de correo de subdominio de Cloudflare para usted.
>
> Si el panel de administrador ya ha guardado una sobrerregla una vez, puede volver a seleccionar **Seguir Variable de Entorno** para eliminarla y volver al comportamiento de fallback del entorno.
