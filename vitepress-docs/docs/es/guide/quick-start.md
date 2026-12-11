# Inicio rápido {#quick-start}

## Desplegar con un agente de IA {#deploy-with-an-ai-agent}

Copia esta instrucción en tu agente de IA:

```text
Ayúdame a desplegar dreamhunter2333/cloudflare_temp_email siguiendo la guía oficial:
https://temp-mail-docs.awsl.uk/es/guide/quick-start
Primero confirma mi cuenta de Cloudflare, el dominio de correo y si es un despliegue nuevo o una actualización.
Muéstrame el plan y los recursos que cambiarías, y espera mi confirmación antes de hacer cambios. No expongas secretos en el chat ni en commits de Git.
Tras el despliegue, verifica el frontend y el backend y dame sus URL.
```

## Antes de comenzar {#before-you-begin}

> [!IMPORTANT] Se necesita un dominio primero
> Este proyecto depende de Cloudflare Email Routing para recibir correos electrónicos, por lo que **un dominio es una condición indispensable para la implementación**.
> Activa Cloudflare Email Routing y configura los registros DNS necesarios. Tras desplegar el Worker, enruta el correo hacia él. Consulta [Email Routing](./email-routing) para dominios raíz y subdominios.
> Vea [Cloudflare Email Routing](/es/guide/email-routing) para la configuración completa.

Necesitas un `good network environment` y un `Cloudflare account`. Abre el [Cloudflare Dashboard](https://dash.cloudflare.com/)

Por favor, elige uno de los tres métodos de despliegue siguientes:

- [Desplegar mediante línea de comandos](/es/guide/cli/pre-requisite)
- [Desplegar a través de Interfaz de Usuario](/es/guide/ui/d1)
- [Desplegar mediante Github Actions](/es/guide/actions/pre-requisite)

### También puede consultar los tutoriales detallados proporcionados por la comunidad {#you-can-also-refer-to-detailed-tutorials-provided-by-the-community}

- [【Tutorial】Guía amigable para principiantes para crear tu propio correo temporal de Cloudflare (correo de dominio)](https://linux.do/t/topic/316819/1)

## Proceso de actualización {#upgrade-process}

Primero, confirme su versión actual, luego visite la [página de lanzamiento](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) y la [página de CHANGELOG](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md) para encontrar su versión actual.

> [!WARNING] Advertencia
> Preste atención a `Breaking Changes` que requieren `database SQL execution` o `configuration changes`.

A continuación, revise todos los cambios de su versión actual en adelante. Tenga en cuenta que `Breaking Changes` requiere `database SQL execution` o `configuration changes`, mientras que otras actualizaciones de funciones se pueden configurar según sea necesario.

Luego, consulte la documentación a continuación para utilizar `CLI` o `UI` para redeployar `worker` y `pages` sobre la implementación anterior.

La actualización no significa editar el código antiguo que ya está en funcionamiento en la consola de Cloudflare. Significa desplegar los artefactos de la nueva versión sobre el despliegue existente del Worker y Pages:

- Si utiliza la implementación de UI, descargue la versión más reciente `worker.js` y `frontend.zip`, y luego vuelva a subirlas utilizando el mismo método de implementación.
- Si utiliza GitHub Actions, sincronice su fork primero y vuelva a ejecutar el flujo de trabajo correspondiente.
- Si el changelog enumera cambios en la base de datos, ejecute la actualización en `Admin -> Quick Setup -> Database`, o ejecute el SQL correspondiente según la guía D1.
- Si el frontend sigue mostrando un error antiguo después de la actualización, pruebe en una ventana incógnita o limpie la caché del navegador para que deje de cargar los recursos del frontend antiguo.

### Despliegue CLI {#cli-deployment}

- [Actualizar D1 mediante línea de comandos](/es/guide/cli/d1)
- [Implementar Worker mediante línea de comandos](/es/guide/cli/worker)
- [Implementar Páginas mediante Línea de Comandos](/es/guide/cli/pages)

### Despliegue de UI {#ui-deployment}

- [Actualizar D1 a través de la interfaz de usuario](/es/guide/ui/d1)
- [Implementar Worker a través de interfaz de usuario](/es/guide/ui/worker)
- [Implementar Páginas a través de la Interfaz de Usuario](/es/guide/ui/pages)

### Despliegue con Github Actions {#github-actions-deployment}

- [Cómo configurar la actualización automática con Github Actions](/es/guide/actions/auto-update)
