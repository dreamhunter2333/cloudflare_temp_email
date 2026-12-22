# Reconnaissance par courriel AI {#ai-email-recognition}

> [!NOTE]
> Cette fonctionnalité est prise en charge depuis la version v1.1.0
>
> Cette fonctionnalité s'inspire de la [Projet Alle](https://github.com/bestruirui/Alle/blob/62e74629ded0c7966c12d4e1c54f0bcc2e54f12c/src/lib/email/extract.ts#L54)

## Caractéristiques {#features}

La fonction de reconnaissance des e-mails analyse automatiquement le contenu des e-mails entrants et extrait des informations importantes.

| Mode | Extraits | Vie privée | Nécessite |
| ---- | -------- | ------- | -------- |
| `local` (par défaut) | **Codes de vérification** (auth_code) seulement | Les règles intégrées s'appliquent à l'intérieur de la Worker; le contenu du courrier est **jamais envoyé à un modèle AI** | Rien, aucun coût |
| `ai` | Codes de vérification, liens auth, liens de service, liens d'abonnement, autres liens | Le contenu du courriel est envoyé au modèle Workers AI dans votre compte Cloudflare | Fixation Workers AI |

Types reconnus en mode `ai` :

- **Code de vérification** (auth_code) - OTP, code de sécurité, code de confirmation, etc.
- **Lien d'authentification** (auth_link) - Connexion, vérification, activer, mot de passe réinitialiser les liens
- **Lien de service** (`service_link`) - GitHub, GitLab, notifications de déploiement et autres liens liés au service
- **Lien d'abonnement** (`subscription_link`) - Désabonnement, gestion des liens d'abonnement
- **Autre lien** (`other_link`) - Autres liens précieux

Les résultats d'extraction sont automatiquement enregistrés dans le champ `metadata` dans la base de données, la façade peut afficher directement les codes de vérification ou les liens extraits, et Telegram pousse et les détenteurs de place webhook réutiliser le même résultat.

## Variables de configuration {#configuration-variables}

| Nom de la variable              | Type      | Désignation des marchandises                                                                                                                      | Exemple                          |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `ENABLE_AI_EMAIL_EXTRACT`  | Texte/ JSON | Indique s'il faut activer la reconnaissance par e-mail (switch principal, requis par les deux modes)                                                        | `true`                           |
| `AI_EXTRACT_MODE`          | Texte      | Mode de reconnaissance: `local` utilise des règles intégrées seulement, `ai` préfère Workers AI . Par défaut à `local` quand vous ne le définissez pas; toute autre valeur enregistre une erreur et saute la reconnaissance | `local` |
| `AI_EXTRACT_MODEL`         | Texte      | `ai` mode seulement. Nom de modèle AI, choisissez parmi [modèles supportant JSON mode](https://developers.cloudflare.com/workers-ai/features/json-mode/#supported-models) | `@cf/meta/llama-3.1-8b-instruct-fast` |

> [!WARNING] Mise à niveau à partir de versions antérieures
> Les anciennes versions utilisaient automatiquement la reconnaissance AI chaque fois qu'une liaison Workers AI était configurée. Maintenant, lorsque `AI_EXTRACT_MODE` est déconnecté, les règles locales sont utilisées par défaut. Pour continuer à utiliser la reconnaissance AI, définissez explicitement `AI_EXTRACT_MODE = "ai"` .

Les deux modes se comportent comme suit:

- Le mode `local` n'appelle jamais AI, même si une liaison Workers AI est configurée
- Le mode `ai` enregistre une erreur et saute la reconnaissance pour ce courriel lorsque la liaison Workers AI est manquante ou que l'appel du modèle échoue; il ne passe pas aux règles locales
- En mode `ai`, une adresse permet à la liste de manquer ne saute que l'appel Workers AI ; les règles locales s'exécutent toujours pour essayer d'extraire des codes de vérification

## Mode de règles locales (local) {#local-rule-mode-local}

- Extraits **Codes de vérification** (`auth_code`) seulement; les liens ne sont pas extraits
- Dépendance zéro, coût zéro, fonctionne localement à l'intérieur de la Worker ; le contenu du courrier ne quitte jamais la Worker
- Lire les deux **Sujet** et l'organisme, ainsi les codes dans le sujet (par exemple `123456 is your verification code`) sont extraites aussi
- Prend en charge les formats communs en chinois, anglais, japonais et coréen, plus russe, espagnol, portugais, français, allemand, italien, turc et hébreu, par exemple:
  - Mot-clé d'abord: `验证码：123456`, `Apple ID代码为：724818`, `認証コードは 123456 です`, `인증번호 [123456]`, `Ваш код: 123456`
  - Code d'abord: `123456 是您的验证码` , `116352（动态验证码）` , `G-123456 is your Google verification code` , `123456 est votre code de sécurité`
  - Mots entre mot clé et code: `Your OTP for payment of Rs 5000 is 482913`
- Prend en charge les codes avec séparateurs, espaces, caractères de largeur zéro ou chiffres de largeur pleine (p. ex. `123-456`, `8 4 9 2 0 1`, `K9X-4B2`, `１２３４５６`); séparateurs et préfixes de lettres tels que: `G-` sont retirés du résultat
- Les codes alphanumériques doivent contenir un chiffre; les codes lettres seulement (par exemple `QGFDAE` ) ne sont pas reconnus, de sorte que les mots comme `EXPIRED` ne sont jamais considérés comme des codes
- Rejete automatiquement les années et les dates `YYYYMMDD`, les nombres supérieurs à 8 chiffres (p. ex. numéros de téléphone), les décimales et les montants, les heures, les chiffres à l'intérieur des URL et des adresses e-mail, et promo / suivi / commande / référence / codes de coupons
- Sans mot-clé explicite, un nombre n'est reconnu dans un courriel de vérification que lorsqu'il est **sur sa propre ligne** ou juste après "utilisez / entrez / ", de sorte que les numéros de commande, les lignes directes et les codes zip ne sont pas confondus avec les codes
- Le sujet (jusqu'à ses 1000 premiers caractères) et le corps sont combinés, et seuls les 20000 premiers caractères du texte combiné sont analysés, gardant le temps CPU prévisible pour les grands messages

## Mode AI (ai) {#ai-mode-ai}

Nous recommandons `@cf/meta/llama-3.1-8b-instruct-fast` comme le modèle par défaut parce qu'il prend en charge le JSON Mode utilisé par cette fonctionnalité, et Cloudflare dit : `-fast` Les variantes resteront actives. `@cf/meta/llama-3.1-8b-instruct-fp8-fast` n'est pas actuellement inscrit comme JSON Mode pris en charge modèle, donc il n'est pas recommandé pour cette fonctionnalité. Cloudflarele nouveau modèle recommandé `@cf/zai-org/glm-4.7-flash` est adapté pour les scénarios multilingues, mais confirmer structuré JSON support de sortie dans votre compte/région avant de l'utiliser pour cette fonctionnalité. Le modèle par défaut précédent `@cf/meta/llama-3.1-8b-instruct` a été déprécié par Cloudflare le 2026-05-30 et n'est plus recommandé.

### Limite de longueur du contenu {#content-length-limit}

Afin d'éviter les limites de jeton du modèle AI, la longueur maximale du contenu de l'email pour le traitement est **4000 caractères**. Le contenu du courriel dépassant cette limite sera tronqué avant l'analyse de l'IA.

### Reliure Workers AI {#workers-ai-binding}

Configurer la liaison Workers AI dans `wrangler.toml` :

Configurez `AI_EXTRACT_MODE` dans la section `[vars]` existante et mettez la liaison AI dans la section `[ai]` de haut niveau.

```toml
[vars]
AI_EXTRACT_MODE = "ai"

[ai]
binding = "AI"
```

Ou ajouter dans les paramètres Cloudflare Dashboard Worker :
- **Nom variable**: `AI`
- **Type**: Workers AI

## Liste d'adresses autorisées (facultative) {#address-allowlist-optional}

Pour contrôler les coûts et l'utilisation des ressources, vous pouvez configurer une liste d'adresses dans la console Admin **Paramètres d'extraction de l'IA** page. Lorsque activé, seules les adresses de boîte aux lettres correspondantes peuvent être utilisées Workers AI l'extraction de code de vérification ou le site [Résumés et traductions à la demande](#mail-processing), y compris lorsque le fournisseur configuré est OpenAI ou Claude. Les règles du code de vérification local ne sont pas restreintes; `ai` mode, les adresses en dehors de la liste d'autorisations continuent de revenir aux règles locales.

### Configuration {#configuration}

- **Handicapés autorisés**: Workers AI extraction peut traiter toutes les adresses email
- **Autoriser la liste Activée**: Workers AI est appelé uniquement pour les adresses dans la list; adresses en dehors de lui sauter Workers AI et de revenir à l'extraction locale de code de vérification

### Format de la liste d'autorisation {#allowlist-format}

Une adresse par ligne, prenant en charge wildcard `*` pour correspondre à tous les caractères :

- **Correspondance exacte**: `user@example.com` - Correspond uniquement à ce courriel spécifique
- **Domaine Wildcard**: `*@example.com` - Correspond à tous les courriels sous le domaine example.com
- **L'utilisateur Wildcard**: `admin*@example.com` - Correspond aux e-mails commençant par admin
- **Wildcard partout**: `*test*@example.com` - Correspond aux courriels contenant le test
- **Plusieurs cartes Wildcard**: `admin*@*.com` - Correspond aux emails commençant par admin sous n'importe quel domaine .com

### Exemple de configuration {#configuration-example}

```text
user@example.com
*@mydomain.com
admin*@company.com
```

Cette configuration n'appellera que Workers AI pour :
- `user@example.com` (comparaison exacte)
- Tous les courriels sous `@mydomain.com` (par exemple `test@mydomain.com` , `admin@mydomain.com` )
- Tous les courriels commençant par `admin` sous `@company.com` (par exemple `admin@company.com` , `admin123@company.com` )

## Résumés et traductions à la demande {#mail-processing}

Jeu `ENABLE_MAIL_PROCESSING = true` et configurer un valide `MAIL_PROCESSING_PROVIDER` pour montrer **Résumer** et **Traduire** dans les actions de courrier. Les résumés peuvent être rejetés. La traduction remplace le sujet et le corps dans le lecteur. HTML mise en page et liens, mais les résultats peuvent varier. **Afficher l'original** Pour revenir en arrière. Les deux suivent le langage d'interface par défaut. **Assistant de messagerie AI** au bas de la page **Paramètres de la boîte aux lettres** d'ouvrir un message n'appelle jamais le modèle. Les résultats ne sont pas enregistrés, le message original est inchangé, et aucune migration de base de données n'est nécessaire.

| Fournisseur | Valeur | Configuration |
| --- | --- | --- |
| Workers AI | `workers-ai` | Bind `AI` vers le Worker . Le modèle par défaut est `@cf/meta/llama-3.1-8b-instruct-fast` . |
| OpenAI Chat Completions | `openai-chat` | Définir `MAIL_PROCESSING_MODEL` et le secret `MAIL_PROCESSING_API_KEY`. |
| OpenAI Responses | `openai-responses` | Définir `MAIL_PROCESSING_MODEL` et le secret `MAIL_PROCESSING_API_KEY`. |
| Claude Messages | `claude-messages` | Définir `MAIL_PROCESSING_MODEL` et le secret `MAIL_PROCESSING_API_KEY`. |

`ENABLE_MAIL_PROCESSING` contrôle uniquement le service de résumé et de traduction AI du site. Il est désactivé par défaut et n'affecte pas `ENABLE_AI_EMAIL_EXTRACT`. Pour un fournisseur externe, vous pouvez en option définir `MAIL_PROCESSING_BASE_URL` vers un HTTPS API préfixe, tel que `https://api.openai.com/v1`; les Worker annexe le chemin spécifique au protocole.

En option, définissez `MAIL_PROCESSING_SUMMARY_PROMPT` et `MAIL_PROCESSING_TRANSLATION_PROMPT` dans le Worker pour remplacer les instructions de style par défaut de chaque action. L'action et la langue cible proviennent toujours de la requête.

Par défaut, le navigateur fournit le sujet et le corps. `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER = true` pour avoir le Worker lire et analyser le message original après avoir vérifié la propriété de la boîte aux lettres. Le modèle ne reçoit que le contenu nécessaire à l'action, et non le message brut ou les pièces jointes séparées. HTML peuvent inclure des liens et du contenu en ligne. `MAIL_PROCESSING_MAX_INPUT_LENGTH` (24 000 caractères par défaut); le contexte du modèle et les limites de sortie s'appliquent toujours. Worker limiteur de taux sur les déploiements publics; les demandes d'AI ne comptent pas pour la limite de PI quotidienne partagée existante.

Le modèle de site utilise la liste d'adresses existante sous **Paramètres d'extraction de l'IA**. Lorsque activé, seules les boîtes aux lettres correspondantes peuvent utiliser le modèle de site; sinon, il est disponible pour toutes les boîtes aux lettres. Configurer le modèle de site et les invites dans le Worker.

### Modèles configurés par le navigateur {#custom-mail-models}

Activez `ENABLE_CUSTOM_MAIL_PROCESSING = true` pour afficher le modèle personnalisé dans **Paramètres de la boîte aux lettres → Assistant IA**. Les boîtes autorisées utilisent par défaut le modèle du site. Un modèle personnalisé enregistré est prioritaire pour les résumés et les traductions. Le supprimer rétablit le modèle du site. Cette option est désactivée par défaut et fonctionne sans modèle de site. Si le Worker ne peut pas vérifier l’accès au modèle du site, les modèles personnalisés restent indisponibles jusqu’à la prochaine vérification réussie. La liste des adresses autorisées et l’extraction automatique des codes restent inchangées.

Sélectionner **Configurer le modèle**, choisissez OpenAI Chat Completions, OpenAI Responsesou Claude Messages, et entrez un HTTPS API URL de base (y compris le préfixe de la version si nécessaire), un nom de modèle et un API key. Le profil est enregistré par boîte aux lettres dans ce navigateur; la clé est conservée seulement dans la session de l'onglet. Utilisez un fournisseur de confiance et évitez les clés primaires de longue durée.

Par défaut, cliquez sur **Résumer** ou **Traduire** L'accès direct nécessite que le fournisseur autorise l'origine de ce site et les en-têtes de requête du protocole (CORS). HTML traduction utilise le lecteur existant et demande au modèle de préserver les liens et la mise en page; le résultat dépend du modèle.

Le proxy côté serveur nécessite HTTPS, mais aucun indicateur de compatibilité supplémentaire. Les requêtes dans la même zone Cloudflare suivent le routage actuel du Worker et peuvent atteindre directement le serveur d’origine.

Indiquez un nom d’hôte HTTPS public pour le modèle. Le proxy refuse les adresses IP et les noms d’hôtes locaux. Le navigateur vérifie l’adresse et la disponibilité du proxy avec `GET /api/mails/custom-model?baseUrl=...` avant d’envoyer le contenu du message et la clé API à `POST /api/mails/:mail_id/custom-model`. Le Worker vérifie l’adresse et l’appartenance du message à la boîte. Il ne suit pas les redirections et ne conserve ni ne journalise le contenu ou la clé, même en cache. Si le proxy est indisponible, décochez **Utiliser un proxy côté serveur** et enregistrez pour passer à la connexion directe. Le changement n’est pas automatique.

## Contrôle des envois par IA {#send-review}

Le Worker arrête les envois suspects d’hameçonnage, d’usurpation, de fraude ou de spam avant la remise, sans bascule ni débit du solde. Les messages des administrateurs et les codes du système sont exemptés.

Le fournisseur reçoit les noms affichés, l’objet et le corps. Le contrôle inclut le texte HTML masqué qui subsiste après le retrait des images. Le texte des images SVG est retiré avec elles. Clef signale les scores ≥ 0,8. Un échec, un appel au modèle dépassant 15 s, une limite de débit atteinte ou une entrée JSON de plus de 24 000 caractères empêchent aussi l’envoi.

Seuls les envois des utilisateurs sont contrôlés. Les réponses automatiques sont exclues. Le Worker retire les images HTML et conserve les liens avant de vérifier la longueur. Il refuse les messages sans texte ni lien et transmet les messages approuvés sans modification. Une panne temporaire renvoie HTTP 503 (SMTP 451).

[`AI_SEND_REVIEW_*`](../worker-vars) · `workers-ai` (`AI`) · `openai-chat` · `openai-responses` · `claude-messages`

Conservez le mode d’extraction des messages entrants (`AI_EXTRACT_MODE`). Ajoutez ces variables à la section `[vars]` existante de `wrangler.toml`.

```toml
ENABLE_AI_SEND_REVIEW = true
AI_SEND_REVIEW_PROVIDER = "workers-ai"
AI_SEND_REVIEW_MODEL = "@cf/cloudflare/clef-flash"
```

Pour Workers AI, réutilisez la liaison nommée `AI`. Si elle manque, ajoutez cette section `[ai]` indépendante à la racine du fichier.

```toml
[ai]
binding = "AI"
```
