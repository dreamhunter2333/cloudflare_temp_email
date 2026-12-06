# mail-parser-wasm-worker {#mail-parser-wasm-worker}

> [!NOTE]
> Si está utilizando el reenvío de webhook o un bot de Telegram para recibir correos electrónicos, pero el contenido del correo está corrupto o no puede ser procesado, y tiene requisitos más estrictos para el procesamiento, puede utilizar esta función.

## Despliegue de UI {#ui-deployment}

1. Descarga [worker-with-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)

2. Volver a `Overview`, encontrar el worker que acabas de crear, hacer clic en `Edit Code`, eliminar los archivos originales, subir `worker.js` y los archivos con extensión `wasm`, hacer clic en `Deploy`.

    > [!NOTE]
    > Para subir, primero haga clic en Explorador en el menú izquierdo.
    > Haga clic derecho en la ventana de lista de archivos y encuentre `Upload` en el menú contextual,
    > Por favor, consulte la captura de pantalla a continuación
    >
    > Referencia: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker2](/ui_install/worker-2.png)
    ![worker-upload](/ui_install/worker-upload.png)

## Despliegue CLI {#cli-deployment}

### Modificar Código {#modify-code}

Desde la raíz del repositorio, aplica el mismo parche del analizador que usa el flujo de publicación.

```bash
git apply .github/config/mail-parser-wasm-worker.patch
```

Aplica el parche una vez por copia de trabajo. Ejecuta el segundo bloque desde la raíz del repositorio para instalar las dependencias. Si falla la instalación después de aplicar el parche, repite solo el segundo bloque.

```bash
(
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
)
```

### Desplegar {#deploy}

```bash
cd worker && pnpm run deploy
```
