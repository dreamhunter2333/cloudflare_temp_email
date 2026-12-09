# Configurer Telegram Bot {#configure-telegram-bot}

Essaie-le ici. [@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning Remarque
Le certificat de domaine `worker.dev` par défaut pour travailleur n'est pas pris en charge par Telegram . Veuillez utiliser un domaine personnalisé lors de la configuration de Telegram Bot .
:::

> [!NOTE]
> Si vous souhaitez utiliser Telegram Bot , veuillez d'abord lier `KV`
>
> Si vous n'avez pas besoin de Telegram Bot , vous pouvez sauter cette étape
>
> Si tu veux Telegram pour avoir des capacités d'analyse d'email plus fortes, se référer à [Configurer le travailleur à utiliser étaitm pour l'analyse par courriel](./mail_parser_wasm_worker)

## Configuration Telegram Bot {#telegram-bot-configuration}

Veuillez d'abord créer un Telegram Bot , obtenir le `token` , puis exécuter la commande suivante pour ajouter le `token` aux secrets

> [!NOTE]
> Si vous trouvez cela gênant, vous pouvez aussi le mettre en texte simple sous `[vars]` dans `wrangler.toml` , mais ce n'est pas recommandé

Si vous avez déployé via l'interface utilisateur, vous pouvez l'ajouter sous `Variables and Secrets` dans l'interface interface utilisateur Cloudflare

```bash
# Switch to worker directory
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### Authentification Webhook {#webhook-authentication}

Enregistrez une valeur dédiée sous le nom `TELEGRAM_WEBHOOK_SECRET` dans les secrets du Worker. Elle doit contenir de 1 à 256 caractères parmi les lettres ASCII (`A–Z`, `a–z`), les chiffres, le tiret bas (`_`) et le trait d’union (`-`). Une valeur aléatoire de 32 octets encodée en hexadécimal convient. Pour un nouveau bot, définissez le secret avant de cliquer sur **Initialiser**.

Les bots existants continuent de fonctionner sans secret. Pour activer la vérification, définissez le secret dans le Worker, puis cliquez de nouveau sur **Initialiser**. Vous pouvez aussi enregistrer la même URL avec `setWebhook` et le même `secret_token` avant de définir le secret dans le Worker. Ne définissez pas `drop_pending_updates` pour conserver les mises à jour en attente. Pendant le changement, une livraison sans secret correspondant peut renvoyer `401`. Telegram réessaie et conserve les mises à jour non livrées pendant 24 heures au maximum.

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## Bot {#bot}

- Peut définir les utilisateurs de la liste blanche
- Cliquez sur `Initialize` pour compléter la configuration.
- Cliquez sur `View Status` pour vérifier l'état de configuration actuel.

![télégramme](/feature/telegram.png)

## Changement de langue {#language-switching}

> [!NOTE]
> Cette fonctionnalité est disponible depuis v1.2.0

Utilisez `/lang <code>` pour choisir votre langue. Codes pris en charge : `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`.

### Activer le changement de langue {#enable-language-switching}

Vous devez configurer `TG_ALLOW_USER_LANG = true` dans des variables de travail pour activer cette fonctionnalité.

### Utilisation {#usage}

- `/lang zh` - Passez au chinois
- `/lang en` - Passez à l'anglais
- `/lang` - Afficher le paramètre de langue actuel

Les préférences linguistiques sont enregistrées dans KV , et chaque utilisateur peut définir sa préférence indépendamment.

## Push de courrier par utilisateur {#per-user-mail-push}

Telegram Bot soutiens **Notifications push par utilisateur**. Après qu'un utilisateur lie une adresse, les courriels reçus à cette adresse sont automatiquement poussés à l'utilisateur correspondant.

### Flux de travail de l'utilisateur {#user-workflow}

1. Trouvez votre Bot déployé dans Telegram
2. Utiliser `/new [name@domain]` pour créer une nouvelle adresse, ou `/bind <credential>` pour lier une adresse existante
3. Une fois lié, vous allez **automatiquement recevoir des notifications push** lorsque l'adresse reçoit le courrier
4. Utilisez `/address` pour afficher vos adresses liées
5. Utiliser `/unbind <address>` pour débrancher une adresse

> [!TIP]
> Chaque utilisateur peut se lier aux adresses `TG_MAX_ADDRESS` (par défaut 5)

### Push mondial {#global-push}

Les administrateurs peuvent activer **Pousse globale du courrier** dans le panneau d'administration `Settings` -> `Telegram`, poussant tous les courriels à une liste spécifiée de Telegram Les identifiants d'utilisateur.

- `enableGlobalMailPush` : Activer la poussée globale
- `globalMailPushList` : Liste des identifiants d'utilisateur Telegram pour recevoir une poussée globale

> [!NOTE]
> La poussée globale et la poussée par utilisateur peuvent fonctionner simultanément. Si une adresse est liée à un utilisateur qui est également dans la liste de poussée globale, ils recevront deux notifications.

### Poussoir de fixation {#attachment-push}

> [!NOTE]
> Cette fonctionnalité est disponible depuis v1.5.0

Définissez `ENABLE_TG_PUSH_ATTACHMENT = true` pour envoyer les pièces jointes sous forme de groupes de médias Telegram. Chaque groupe doit contenir au moins deux fichiers : une pièce jointe seule ou un dernier lot d’un seul fichier n’est pas envoyé.

- La limite de taille du fichier unique est de 50 Mo (limite Telegram Bot API), les pièces jointes surdimensionnées sont ignorées
- Plusieurs pièces jointes sont envoyées en lots via `sendMediaGroup` , jusqu'à 6 par lot
- La première pièce jointe comprend l'expéditeur et le sujet comme légende

## Mini App {#mini-app}

Peut être déployé via la ligne de commande ou interface UI

### Déploiement de l'assurance-chômage {#ui-deployment}

[EN · Cloudflare Pages](/fr/guide/ui/pages)

> [!NOTE]
> Téléchargez le zip d'ici, [Télégramme-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip)
>
> Modifier le fichier index-xxx.js dans le zip, où xx est une chaîne aléatoire
>
> Rechercher `https://temp-email-api.xxx.xxx` , le remplacer par votre domaine travailleur, puis déployer le nouveau fichier zip

### Déploiement de la ligne de commandement {#command-line-deployment}

```bash
cd frontend
pnpm install
```

Créez `.env.prod` dans `frontend` à partir de `.env.example` lors du premier déploiement. Utilisez la commande ci-dessous pour votre shell.

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

Editez `.env.prod` avant de construire. Définissez `VITE_IS_TELEGRAM=true` et remplacez l'exemple `VITE_API_BASE` par votre URL HTTPS Worker déployée sans barre oblique.

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

Remplacer `YOUR_TELEGRAM_PAGES_PROJECT` par le nom du projet Pages réservé à la Mini App. Définissez la branche de production de Mini App Pages dédiée à `production` . Les deux commandes de déploiement sous la cible de cette branche.

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> Utilisateurs de Windows: La variable d'environnement `VITE_IS_TELEGRAM=true` en ligne dans les scripts npm ne fonctionne pas sur Windows.
> Veuillez définir manuellement `VITE_IS_TELEGRAM=true` dans votre fichier `.env.prod`, puis utilisez la commande de construction régulière à la place:
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- Après le déploiement, veuillez remplir l'URL web dans le `Settings` -> `Telegram Mini App` page `Telegram Mini App URL` dans le moteur d'administration.
- Veuillez exécuter `/setmenubutton` dans `@BotFather` , puis entrer votre adresse web pour définir le bouton `Open App` dans le coin inférieur gauche.
- Veuillez exécuter `/newapp` dans `@BotFather` pour créer une nouvelle application et enregistrer la mini application.
