# Connexions et intégrations {#connections-and-integrations}

## Webhooks et filtres de messages {#webhooks-and-message-filters}

- Ouvrir **Boîte aux lettres → Webhook Paramètres**.
- Choisissez un préréglage ou spécifiez une destination, une méthode HTTP et un modèle de corps.
- Utilisez le filtre visuel ou JSON pour correspondre aux messages sélectionnés, vérifiez le filtre contre un message, puis testez la notification avant d'enregistrer.
- Les administrateurs peuvent également configurer un webhook global ou une liste d'adresses.

[Champs, opérateurs et modèles](./webhook)

[![Webhook éditeur avec préréglages et filtre visuel](/screenshots/webhook-en.webp)](/screenshots/webhook-en.webp)

## Telegram {#telegram}

- Dans **Admin → Telegram Bot**, connectez votre bot et configurez ses cibles de notification.
- Les utilisateurs peuvent lier une boîte aux lettres, lire les messages entrants dans Telegram et ouvrir la Mini App lorsque configuré.

[Configuration Bot, commandes et mini App](./telegram)

[![Telegram bot connexion et paramètres de notification](/screenshots/telegram-en.webp)](/screenshots/telegram-en.webp)

## Clients de courrier, les agents API et AI {#mail-clients-the-api-and-ai-agents}

| Connexion | Comment l'utiliser |
| --- | --- |
| SMTP et IMAP | Déployez le proxy, configurez son hôte, ses ports et son TLS, puis ajoutez la boîte aux lettres à votre client de messagerie. SMTP envoie des messages et IMAP les lit. [Configuration de mandataire](./config-smtp-proxy) |
| Boîte aux lettres API | [Créer une adresse](./new-address-api), utiliser ses titres de compétence pour [lire le courrier](./mail-api) ou [envoyer un courrier](./send-mail-api), alors [supprimer l'adresse](./delete-address) quand c'est fini. |
| Agent d'IA | Dans **Paramètres de la boîte aux lettres**, ouvrir la commission de vérification des pouvoirs. API URL de base et le justificatif de boîte aux lettres à l'habileté groupée pour lire les messages parsed ou envoyer une réponse. [Configuration de l'agent](./agent-email) |

Les instructions de l'agent AI dans la boîte de dialogue d'identification sont affichées lorsque `ENABLE_AGENT_EMAIL_INFO` est activé.

[![Paramètres de l'agent d'IA avec un exemple de justificatif de boîte aux lettres](/screenshots/agent-en.webp)](/screenshots/agent-en.webp)

![IMAP et SMTP paramètres de compte dans un client de messagerie](/feature/imap.png)

## Routage, analyse et extensions {#routing-parsing-and-extensions}

- Mise en place [Cloudflare Email Routing](../email-routing) pour transmettre les messages entrants à la Worker. Les opérateurs peuvent configurer une destination de transfert globale ou des règles correspondant domaine, expéditeur et destinataire dans le [Worker paramètres](../worker-vars).
- La rouille/WASM processus d'analyse MIME messages et pièces jointes. Pour les intégrations qui nécessitent un analyseur séparé, suivez la [analyseur Worker configuration](./mail_parser_wasm_worker).
- Un montant supplémentaire Worker peut traiter les messages via un service RPC liant après l'étape de webhook. [Worker extension](./another-worker-enhanced)
- Les paramètres de déploiement Frontend incluent les annonces Google et les options d'analyse. [Configuration de Google Ads](./google-ads) · [Variables frontales](../frontend-vars)

[![Règles de transmission pour les domaines, les expéditeurs et les destinataires](/screenshots/forwarding-en.webp)](/screenshots/forwarding-en.webp)
