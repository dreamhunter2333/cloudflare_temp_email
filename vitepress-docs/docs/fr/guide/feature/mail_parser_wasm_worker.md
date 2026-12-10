# Worker d’analyse des e-mails avec WASM {#mail-parser-wasm-worker}

> [!NOTE]
> Si vous utilisez webhook redirectioning ou télégramme bot pour recevoir des emails, mais le contenu de l'email est garbled ou ne peut pas être analysé, et vous avez des exigences plus élevées pour l'analyse, vous pouvez utiliser cette fonctionnalité.

## Déploiement depuis le tableau de bord {#ui-deployment}

1. Télécharger [travailleur-avec-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)

2. Retournez à `Overview`, trouver l'ouvrier que vous venez de créer, cliquez `Edit Code`, supprimer les fichiers originaux, télécharger `worker.js` et fichiers avec `wasm` extension, cliquez sur `Deploy`

    > [!NOTE]
    > Pour télécharger, cliquez d'abord sur Explorer dans le menu de gauche,
    > Faites un clic droit dans la fenêtre de la liste des fichiers et trouvez `Upload` dans le menu contextuel,
    > Veuillez consulter la capture d'écran ci-dessous
    >
    > Référence: [numéros156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![travailleur2](/ui_install/worker-2.png)
    ![main-d'œuvre en charge](/ui_install/worker-upload.png)

## Déploiement CLI {#cli-deployment}

### Modifier le code {#modify-code}

Depuis la racine du dépôt, appliquez le même patch d'analyseur utilisé par le flux de travail de publication.

```bash
git apply .github/config/mail-parser-wasm-worker.patch
```

Appliquer le patch une fois par checkout. Depuis la racine du dépôt, exécutez le deuxième bloc pour installer les dépendances. Si l'installation échoue après que le patch réussisse, renouvelez seulement le second bloc.

```bash
(
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
)
```

### Déploiement {#deploy}

```bash
cd worker && pnpm run deploy
```
