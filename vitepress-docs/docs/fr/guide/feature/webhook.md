# Configurer Webhook {#configure-webhook}

> [!NOTE]
> Si vous voulez utiliser webhook, veuillez d'abord lier `KV` et configurer la variable `worker` `ENABLE_WEBHOOK = true`
>
> Si vous voulez que webhook ait des capacités d'analyse d'email plus fortes, se référer à [Configurer le travailleur à utiliser étaitm pour l'analyse par courriel](./mail_parser_wasm_worker)

## Restrictions sur les URL de webhook

Les URL de webhook doivent être des adresses publiques `http`/`https` sans identifiants intégrés. Localhost, les adresses privées, les adresses lien-local (y compris les métadonnées cloud) et les autres IP à usage spécial sont rejetées lors de l'activation, du test ou de la livraison. Les redirections ne sont pas suivies : si une URL existante dépend d'une redirection, remplacez-la par la destination finale. Un webhook désactivé avec une ancienne URL bloquée peut toujours être enregistré (désactivé), mais sa réactivation est rejetée tant que l'URL n'est pas corrigée. Un échec de livraison n'empêche pas l'envoi des autres webhooks du même e-mail.

## Préalables {#prerequisites}

Vous devez configurer votre propre `webhook service` ou utiliser un `third-party platform` . Ce service doit être en mesure de recevoir les requêtes `POST` et d'analyser les données `json`.

Ce projet utilise [chantquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher) comme exemple de service webhook.

- Vous pouvez utiliser le service fourni par [msgpusher.com](https://msgpusher.com)
- Vous pouvez également vous-même accueillir le `message-pusher` service, se référer à [chantquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher)

## Configurer la configuration globale de Webhook {#admin-configure-global-webhook}

![télégramme](/feature/admin-mail-webhook.png)

## Admin Autoriser le courriel à utiliser Webhook {#admin-allow-email-to-use-webhook}

![télégramme](/feature/admin-webhook-settings.png)

## Configurez Webhook pour un courriel spécifique {#configure-webhook-for-a-specific-email}

![télégramme](/feature/address-webhook.png)

## Filtres de courrier {#mail-filters}

![Webhook Éditeur de filtres](/feature/webhook-filter.webp)

Ajouter des conditions dans les paramètres de webhook ou de webhook de messagerie. Chaque webhook évalue son propre filtre indépendamment. Un défaut de correspondance ne saute que que le webhook; stockage des messages, listes noires, renvoi et notifications Telegram ne sont pas affectées. Aucune nouvelle variable d'environnement ou migration de base de données n'est requise.

L'expression est stockée dans une option `filter` propriété à côté `url`, `headers` et `body`, pas à l'intérieur du gabarit du corps. `null` les filtres préservent le comportement existant: envoyer chaque message. JSON Les éditeurs utilisent la même structure :

```json
{
  "filter": {
    "operator": "and",
    "children": [
      { "field": "from", "operator": "regex", "value": "@example\\.com>$", "options": { "flags": "i" } },
      {
        "operator": "and",
        "children": [
          {
            "operator": "or",
            "children": [
              { "field": "subject", "operator": "contains", "value": "ALERT" },
              { "field": "subject", "operator": "regex", "value": "^DOWN\\b", "options": { "flags": "i" } }
            ]
          },
          {
            "operator": "not",
            "children": [{ "field": "text", "operator": "contains", "value": "maintenance" }]
          }
        ]
      }
    ]
  }
}
```

Dans l'éditeur JSON de la page, n'entrez que l'expression à l'intérieur de `filter` , sans l'enveloppe extérieure `filter`.

La racine et chaque enfant partagent le même sélecteur de type de règle : Condition, ET, OU, NON. ET/OU ont exactement deux fentes et PAS un; les enfants peuvent être imbriqués. Les nœuds logiques commencent par des fentes vides et les règles incomplètes ne peuvent pas être sauvegardées.

Désactiver le webhook conserve le dernier filtre enregistré, ou aucun filtre s'il n'y en avait aucun. Toggling ne rejette pas JSON ou brouillons visuels sur la page actuelle; ré-activable pour corriger et enregistrer le brouillon.

### Champs et opérateurs {#fields-and-operators}

| Champ | Signification |
| --- | --- |
| `from` | expéditeur parsed, identique à `${from}` dans le corps, par exemple `GitHub <notifications@github.com>` ; utilisation contient pour correspondre à un nom ou une adresse email |
| `to` | Adresse de livraison réelle, pas l'en-tête To |
| `subject` | Sujet abordé |
| `text` / `html` | Texte clair parsé / HTML ; le contenu absent est une chaîne vide. Ne recherche pas le contenu brut de MIME ou de pièce jointe |
| `header.List-ID`, etc. | Toutes les valeurs d'un en-tête nommé; les noms d'en-tête sont insensibles aux cas. Tapez des champs personnalisés dans le sélecteur de champ |

- `and` / `or` nécessite exactement deux enfants; `not` nécessite exactement un. Les enfants peuvent être imbriqués, et la racine peut également être une condition de champ unique. Les enfants ne peuvent pas être `null` ; utiliser la nidification pour combiner trois conditions ou plus.
- `regex` utilise native JavaScript `RegExp`, sensible à la situation par défaut. Facultatif `options.flags`: `i` (cas ignorant), `m` (ancrages multilignes), `s` (dot correspond à newline). JavaScript lookahead et les références sont prises en charge; le moteur compile et valide les expressions sur save. Les scripts utilisateur ne sont jamais exécutés.
- Native regex ne garantit pas le temps d'exécution linéaire; les limites de la longueur des règles et des nœuds n'éliminent pas les risques de retour en arrière. Utilisez des expressions simples et évitez les répétitions imbriquées ou d'autres modèles coûteux qui pourraient consommer Worker CPU.
- Pour les en-têtes répétés, toute valeur correspondante satisfait à la condition; l'envelopper dans `not` exige que toutes les valeurs ne correspondent pas. Les en-têtes manquants sont des listes vides et ne correspondent à aucune valeur.DKIM- Oui.
- Limites : 8 niveaux, 100 nœuds, 100 caractères par nom de champ, 500 caractères par valeur. La façade ne vérifie que la structure supportée par l'éditeur, les champs et les touches d'option; elle ne compile pas les regexes. Le backend valide la syntaxe et les drapeaux de regex lors de l'enregistrement ou de la vérification des règles. Les erreurs sont affichées sur la page sans remplacer les paramètres enregistrés.
- Les échecs d'analyse / d'évaluation sautent que webhook et log une erreur; `not` ne peut pas transformer les échecs en correspondances. Les configurations sans filtres gardent l'ancien chemin. Les variables du corps et le rendu existants sont inchangés.

La suppression de pièces jointes reconstitue le courrier en utilisant le flux existant, puis restaure tous les en-têtes originaux dans leur ordre initial au lieu de remplacer l'expéditeur d'enveloppe SMTP. Si le message original n'a pas d'en-tête, la ligne générée est supprimée. Missing ou non Valable De n'empêche pas la suppression de pièces jointes, et le filtrage et les vérifications de la livraison-mail stockées utilisent les mêmes `from` et `header.From` . D'autres en-têtes, sujets et encodage corporel conservent leur traitement existant, sans garantir l'égalité octet-for-octet avant et après la suppression; `to` signifie toujours l'adresse de livraison réelle.

### Opérateurs de texte et sensibilité des cas {#text-operators-and-case-sensitivity}

Choisissez le comportement correspondant directement à partir du sélecteur d'opérateur du filtre; il n'y a pas de case à cocher séparée:

| Insensible aux cas (par défaut) | Sensibilité aux cas | Signification |
| --- | --- | --- |
| Égal à `equals` | Égals (sensibles aux cas) `equalsCaseSensitive` | Correspond à l'ensemble du champ |
| Contient `contains` | Contient (sensible à la casse) `containsCaseSensitive` | Trouvez le texte n'importe où dans le champ |
| Démarre avec `startsWith` | Démarre avec (sensible à la casse) `startsWithCaseSensitive` | Correspond au début du champ |
| Termine avec `endsWith` | Termine avec (sensible à la casse) `endsWithCaseSensitive` | Correspond à la fin du champ |

Par exemple, un sujet `DOWN service` correspond à la valeur `down` avec **Contient**, mais pas avec **Contient (sensible au cas d'espèce)**. Modification de la valeur en `DOWN` À utiliser. **Vérifier uniquement → Spécifier l'ID → Vérifier uniquement** dans la zone de filtre à vérifier sans envoyer une demande webhook.

JSON et le sélecteur utilisent les mêmes opérateurs, sans option de sensibilité au cas supplémentaire. **Contient (sensible au cas d'espèce)** condition directement dans la JSON éditeur & #160;:

```json
{ "field": "subject", "operator": "containsCaseSensitive", "value": "DOWN" }
```

Les opérateurs de texte n’acceptent pas `options`. Une valeur vide est autorisée : **Égale** avec une chaîne vide correspond à un corps vide. Seul l’opérateur `regex` accepte `options.flags` ; `i` ignore la casse.

### Essais et réutilisation {#testing-and-reuse}

**Vérifier seulement** ouvre une boîte de dialogue dédiée dans la zone filtre, avec un email aléatoire / sélection d'ID spécifiée. Il évalue le brouillon actuel sans envoyer de webhook. Un vrai email est requis, et les vérifications de propriété de la boîte aux lettres s'appliquent aux ID sélectionnés.

L'original **Essai** bouton et boîte de dialogue conservent leur comportement : sélectionnez indépendamment le courriel et envoyez le webhook configuré **sans appliquer de filtres**, même lorsque le filtre est mal adapté ou son brouillon est invalide. Utilisez-le pour tester la connectivité et le rendu du corps. Les deux actions ont la sélection indépendante du courrier et l'état de chargement.

Les requêtes POST `/api/webhook/check_filter` et `/admin/mail_webhook/check_filter` acceptent `{ "filter": expression, "mail_id": optionalMailId }` et renvoient `{ "success": true, "matched": true/false }`. Aucun URL, en-tête ni corps de Webhook n’est nécessaire ; aucune requête n’est envoyée et aucun lien de téléchargement n’est généré. La vérification renvoie `matched: true` pour tous les e-mails si `filter` est omis ou vaut `null`. Elle exige un e-mail réel et un utilisateur ne peut vérifier que les e-mails de sa propre boîte.

Les erreurs d'analyse JSON dans les paramètres sauvent, les contrôles de règles et les tests de livraison utilisent le gestionnaire d'erreur global existant et retournent 500. Valide JSON avec une structure de requête invalide renvoie 400. Sauvegarde et vérifie également rejeter les filtres invalides sans remplacer les paramètres sauvegardés.

Existence `/api/webhook/test` et `/admin/mail_webhook/test` accepter les paramètres plus optionnels `mail_id` et de garder leurs requêtes originales et le flux de livraison, sans lire ou valider `filter`. Retours de réussite `{ "success": true }`; les réponses en cas d'échec de la livraison sont inchangées. Le test de livraison n’accepte pas de paramètre `check_only`. Les tests aléatoires sans courrier conservent le contenu original de l'échantillon; `${to}` dans les tests administratifs reste `admin@test.com`.

Le module de moteur générique `worker/src/utils/filter.ts` expose `compileFilter(expression, isFieldAllowed, operators)`, valider/compiler une expression dans une fonction acceptant les champs string/string-array. Enregistrer un compilateur de paramètres pour étendre les opérateurs. `common.ts`; vérifiez que les gestionnaires vivent dans leurs paramètres de webhook existants API fichiers et sont référencés directement par des itinéraires. `FilterEditor.vue` accepte `v-model`, `fields` et `operators` (y compris les définitions de l'éditeur d'options), sans dépendre des API webhook. `WebhookComponent.vue` configure directement les champs, les opérateurs et leur boîte de dialogue de vérification indépendante, sans enveloppeur de filtre spécifique au webhook. La fonction de test de livraison et la boîte de dialogue existantes restent inchangées. D'autres fonctionnalités peuvent fournir leur propre configuration pour réutiliser l'éditeur.

## Exemples de modèles Webhook {#webhook-template-examples}

### Push Telegram Bot {#telegram-bot-push}

Push email notifications en appelant directement le Telegram Bot API via webhook. Convient aux scénarios où vous ne voulez pas déployer l'intégration complète de Telegram Bot ou besoin d'un format push personnalisé.

- **URL**: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage`
- **Méthode**: `POST`
- **En-têtes**:

```json
{
    "Content-Type": "application/json"
}
```

- **Corps**:

```json
{
    "chat_id": "YOUR_CHAT_ID",
    "text": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

> [!TIP]
> Pour obtenir votre `chat_id` : envoyez un message au Bot, puis visitez `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates` et recherchez le champ `chat.id` dans la réponse

### WeChat travail Bot poussoir {#wechat-work-bot-push}

- **URL**: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=YOUR_KEY`
- **Méthode**: `POST`
- **En-têtes**:

```json
{
    "Content-Type": "application/json"
}
```

- **Corps**:

```json
{
    "msgtype": "text",
    "text": {
        "content": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
    }
}
```

### Discord Webhook Push {#discord-webhook-push}

- **URL**: `https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN`
- **Méthode**: `POST`
- **En-têtes**:

```json
{
    "Content-Type": "application/json"
}
```

- **Corps**:

```json
{
    "content": "**New Email**\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

## Format de données Webhook {#webhook-data-format}

Insérer des liens de pièce jointe directement dans le texte final de la caisse:

- `${attachmentLinks}` : URLs simples pour toutes les pièces jointes, une par ligne, sans filtrage de type fichier.
- `${attachmentMarkdownLinks}` : Liens de Markdown `[filename](URL)` pour toutes les pièces jointes, une par ligne, sans filtrage de type fichier.

Par exemple, `{"content":"Attachments:\n${attachmentMarkdownLinks}"}` . Les listes élargies sont vides sans pièces jointes ou une URL backend. Le rendu des liens est déterminé par la plate-forme de réception. Les boutons de test Webhook prennent également en charge ces variables en utilisant les pièces jointes de test sélectionnées.

`${attachments}` fournit une JSON tableau de toutes les pièces jointes, chacune avec `filename`, `mimeType`et `url`. Insérez ce détenteur de place directement comme un JSON valeur, **sans citations**:

```json
{"attachments": ${attachments}}
```

Exemple de sortie : `{"attachments":[{"filename":"a.png","mimeType":"image/png","url":"https://temp-email-api.example.com/open_api/a/123/0/..."}]}` . Les courriels sans pièces jointes produisent `[]` . Les URLs de pièces jointes utilisent BACKEND_URL et peuvent être utilisées directement. Les indices de pièces jointes sont inclus dans la signature, de sorte que la modification d'un index ne peut pas permettre l'accès à une autre pièce jointe.

Pour obtenir l'url, vous devez configurer le `FRONTEND_URL` du travailleur à votre adresse frontend, ou vous pouvez construire l'url vous-même en utilisant `id` = `FRONTEND_URL + "?mail_id=" + id`

```json
{
    "id": "${id}",
    "url": "${url}",
    "from": "${from}",
    "to": "${to}",
    "subject": "${subject}",
    "raw": "${raw}",
    "parsedText": "${parsedText}",
    "parsedHtml": "${parsedHtml}",
    "attachments": ${attachments},
    "aiExtractType": "${aiExtractType}",
    "aiExtractResult": "${aiExtractResult}",
    "aiExtractResultText": "${aiExtractResultText}"
}
```

Lorsque l'extraction d'emails AI est activée, les modèles webhook peuvent utiliser les supports `aiExtractType` , `aiExtractResult` et `aiExtractResultText`. Ce sont des chaînes vides lorsque aucun résultat d'extraction n'est disponible.

Cliquez sur **Essai** pour choisir un courriel aléatoire (par défaut) ou spécifier un ID de courriel. Les courriels manquants renvoient une erreur sans revenir à un courriel aléatoire. Les tests de boîte aux lettres ne peuvent utiliser que les courriels de cette boîte aux lettres; les administrateurs peuvent sélectionner n'importe quel courriel. `/api/webhook/test` et `/admin/mail_webhook/test` les paramètres acceptent un entier positif facultatif `mail_id` dans le corps de la demande. En omettant il préserve la sélection aléatoire. L'interface utilisateur envoie ce champ uniquement pour les tests, sans le sauvegarder dans le Webhook La configuration.

Chaque `url` accède directement au point final de la pièce jointe. Il est signé avec `JWT_SECRET` , et expire après 24 heures. Les signatures utilisent 52 caractères en minuscule Base32 avec vérification de signature insensible à la casse et aucune troncation HMAC-SHA256. Les fichiers autres que les images PNG, JPEG, GIF ou WebP sont utilisés comme téléchargements. Le point final ne peut pas récupérer les pièces jointes après la suppression du courriel ou lorsque la configuration les a supprimés avant le stockage.

Définissez `BACKEND_URL = "https://temp-email-api.example.com"` dans le Worker vers son URL de base publique (une barre oblique est prise en charge). Aucun proxy frontend n'est requis. Les URLs de pièces jointes sont vides lorsque vous ne les définissez pas; les liens de page de messagerie continuent d'utiliser `FRONTEND_URL` .

Lorsque `ENABLE_WEBHOOK` est désactivé, les téléchargements de pièces jointes retournent 403 même si la signature n'a pas expiré. Les demandes n'atteignent pas les étapes de recherche ou d'analyse de la base de données de courriel. Les téléchargements de pièces jointes ne nécessitent pas KV ; l'enregistrement et la lecture de la configuration Webhook nécessitent toujours KV .
