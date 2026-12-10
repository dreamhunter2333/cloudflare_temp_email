# Guide de l’administration {#admin-walkthrough}

Ouvrez la console Admin à `/admin` en utilisant un mot de passe d'administrateur ou un compte avec le rôle d'administrateur. [Accès aux administrateurs et permissions](./admin)

## Boîtes aux lettres, utilisateurs et rôles {#mailboxes-users-and-roles}

- Dans **Gestion des boîtes aux lettres**, demander ou trier les adresses, inspecter leur compte de courrier, créer des adresses en lots et gérer les boîtes aux lettres existantes.
- Utiliser la **Courriels** section pour inspecter réception, adresse inconnue et courrier envoyé.
- Utilisez les paramètres d'accès de l'expéditeur pour accorder ou limiter l'envoi.

[Gestion des boîtes aux lettres et exportation par lots](./admin) · [Envoi de la configuration](../config-send-mail)

[![Liste de boîtes aux lettres Admin avec des opérations par adresse](/screenshots/addresses-en.webp)](/screenshots/addresses-en.webp)

- Dans **Utilisateur**, inspecter les adresses liées d'un compte, attribuer son rôle ou gérer l'accès.
- Par-role limite contrôle combien d'adresses un utilisateur peut lier.
- Les paramètres Worker peuvent également restreindre les domaines et les préfixes par rôle.

[Administration des utilisateurs](./admin-user-management) · [Worker variables](../worker-vars)

[![Liste des comptes dans la console d'administration](/screenshots/users-en.webp)](/screenshots/users-en.webp)

[![Limites d'adresse pour deux rôles par exemple](/screenshots/roles-en.webp)](/screenshots/roles-en.webp)

Utiliser la **OAuth2** paramètres sous **Utilisateur** pour enregistrer un fournisseur et configurer son callback.

[OAuth2 guide](./user-oauth2)

[![OAuth2 Paramètres du fournisseur](/screenshots/oauth-en.webp)](/screenshots/oauth-en.webp)

## Protection contre les abus et IA {#abuse-controls-and-ai}

- L'administration de la boîte aux lettres comprend les restrictions relatives à l'IP et à l'ASN, le blocage des empreintes digitales, les limites de demande et l'accès de l'expéditeur.
- Les opérateurs peuvent également configurer les mots de passe du site, Turnstile , les règles de spam et de transfert.

[Contrôles d'accès des administrateurs](./admin) · [Worker configuration](../worker-vars) · [Liste de blocs de l'expéditeur d'emails reçus](./admin#received-email-sender-blocklist)

[![Paramètres IP et limite de requête](/screenshots/access-en.webp)](/screenshots/access-en.webp)

La liste d’adresses autorisées s’applique à l’extraction via Workers AI et aux résumés et traductions du modèle du site, y compris avec OpenAI ou Claude. L’extraction locale des codes reste disponible pour les autres adresses, notamment comme solution de repli en mode IA.

[Configuration AI](./ai-extract)

[![Adresse d'extraction AI licenselist](/screenshots/ai-en.webp)](/screenshots/ai-en.webp)

## Codes de remboursement {#redemption-codes}

- Choisissez un type de bénéfice, générer des codes en lots, puis rechercher, désactiver ou exporter des codes au besoin.
- Les utilisateurs peuvent rechercher un code avant de le réclamer.

[Guide du code de révocation](./redeem-code)

[![Types de codes de rachat et actions par lots](/screenshots/redeem-en.webp)](/screenshots/redeem-en.webp)

## Base de données, statistiques et nettoyage {#database-statistics-and-cleanup}

- **Configuration rapide → Base de données** montre les versions de schéma en cours d'exécution et attendues.
- Utilisez cette page pour initialiser ou migrer la base de données au besoin.
- Sélectionnez le plan D1 pour comparer l'utilisation avec sa capacité.
- Les fonctionnalités optionnelles telles que l'expiration de l'adresse ou le courrier brut en morceaux peuvent nécessiter une migration de schéma.

[D1 configuration](../ui/d1) · [Worker drapeaux caractéristiques](../worker-vars)

[![Les versions de schéma et D1 capacité de stockage](/screenshots/database-en.webp)](/screenshots/database-en.webp)

- **Statistiques** affiche les totaux du courrier, de l'adresse et du compte ainsi que les tendances quotidiennes.
- Sélectionnez une plage de temps pour inspecter les changements dans le courrier entrant, le courrier sortant, les inscriptions et les nouvelles adresses.

[Statistiques détaillées](./admin#statistics)

[![Statistiques administratives avec tendances quotidiennes à partir des données d'échantillonnage](/screenshots/statistics-en.webp)](/screenshots/statistics-en.webp)

- Dans **Entretien**, sélectionnez une catégorie de nettoyage et un seuil d'âge.
- Examiner avant de procéder au nettoyage ou de permettre la tâche prévue.
- Le nettoyage programmé nécessite un déclencheur de cron Worker.
- Les polices couvrent les anciens courriels, les boîtes aux lettres inactives ou non liées et les adresses expirées.

[Configuration du Cron](../worker-vars)

[![Contrôles d'entretien pour le nettoyage manuel ou programmé](/screenshots/cleanup-en.webp)](/screenshots/cleanup-en.webp)
