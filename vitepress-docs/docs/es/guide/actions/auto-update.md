# Cómo configurar la actualización automática para la implementación en GitHub Actions {#how-to-configure-auto-update-for-github-actions-deployment}

::: warning Atención
Si encuentra algún problema, por favor reportelo a través de `GitHub Issues`. Gracias.
La actualización automática no ejecutará archivos SQL para la base de datos D1. Cuando el esquema de la base de datos cambie, será necesario ejecutarlo manualmente.
:::

1. Abre la página `Actions` del repositorio, busca `Upstream Sync` y haz clic en `enable workflow` para activar el `workflow`.
2. (Opcional) Para sincronizar automáticamente los commits que cambian `.github/workflows/*`, crear un acceso personal fino agrainado token con alcance sólo a su tenedor con `Contents: Read and write` y `Workflows: Read and write`. Agregue como un secreto del repositorio llamado `UPSTREAM_SYNC_TOKEN` en `Settings → Secrets and variables → Actions` de su fork. No coloque el token en los archivos de configuración ni lo commita en el repositorio.
3. Cuando no está establecido, el flujo de trabajo utiliza el `GITHUB_TOKEN` predeterminado y solicita explícitamente `contents: write` para sincronizar los commits ordinarios. Si reporta `workflow scope or permission to merge`, el token no puede sincronizar los cambios de flujo de trabajo. Configure `UPSTREAM_SYNC_TOKEN` como se describe arriba, o utilice `Sync fork` en la página inicial del repositorio para sincronizar manualmente.
4. Puede personalizar el intervalo de actualización modificando la configuración `schedule` en `Upstream Sync`, consulte [expresiones cron](https://crontab.guru/).

Si usas `Sync fork` en GitHub, ejecuta manualmente los flujos de despliegue del backend y del frontend que uses.
