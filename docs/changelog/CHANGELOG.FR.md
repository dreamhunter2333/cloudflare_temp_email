<!-- markdownlint-disable-file MD004 MD024 MD033 MD034 MD036 -->
# Journal des modifications

<p align="center">
  <a href="../../CHANGELOG.md">English</a> |
  <a href="../../CHANGELOG.ZH-CN.md">简体中文</a> |
  <a href="CHANGELOG.JA.md">日本語</a> |
  <a href="CHANGELOG.ES.md">Español</a> |
  <a href="CHANGELOG.PT-BR.md">Português (Brasil)</a> |
  <a href="CHANGELOG.DE.md">Deutsch</a> |
  <a href="CHANGELOG.AR.md">العربية</a> |
  <a href="CHANGELOG.ZH-HANT.md">繁體中文</a> |
  <a href="CHANGELOG.FR.md">Français</a> |
  <a href="CHANGELOG.RU.md">Русский</a> |
  <a href="CHANGELOG.IT.md">Italiano</a>
</p>

## v1.16.0(main)

### Fonctionnalités

- feat: |UI| Fusion de la boîte de réception et du centre utilisateur sur une seule page : suppression du menu gauche de l’en-tête, déplacement de l’administration et du menu utilisateur à droite (masqué si le système utilisateur est désactivé), refonte de la barre d’adresse avec vue agrégée, menu latéral gauche par défaut (commutable en haut/droite/bas) et vues intégrées sans modales superflues.
- feat: |UI| Achève la migration et la refonte moderne de toutes les vues de la Console d’Administration (Utilisateurs, Paramètres, OAuth2, Rôles, Paramètres globaux, Codes d’échange, Config Worker, Telegram, Webhook, Extraction IA, Liste noire IP, Base de données, Maintenance, Création/Lot, Rédaction, Statistiques et tiroir mobile) avec des composants maison sans balises Naive UI.
- feat: |Interface| Ouvrez la page Apparence depuis la barre supérieure ou le menu mobile. Le bouton de thème alterne entre les modes automatique, clair et sombre. Sur ordinateur, le bouton affiche le mode sélectionné.
- feat: |Interface| Modernisation de la mise en page de la console d'administration avec une barre latérale groupée sur bureau et un menu mobile, et refonte des pages Statistiques, Boîtes mail, Création/Création par lot, E-mails/Envoyés/Rédiger et Accès expéditeur avec des cartes, boîtes de dialogue et barres de recherche adaptées au thème.
- feat: |UI| Modernisation des pages du centre utilisateur (Gestion des adresses, Boîte/Envoyés/Rédaction utilisateur, Paramètres et dialogues Passkey, Liaison d’adresse et retour OAuth2) avec des cartes, boîtes de dialogue et barres de recherche adaptées au thème.
- feat: |UI| Modernisation des pages de boîte aux lettres (Rédaction d’e-mail, Paramètres du compte, Web Push, Réponse automatique, Pièces jointes S3, Adresses locales et Mode simplifié) avec des cartes, boîtes de dialogue et contrôles adaptés au thème.
- feat: |UI| Modernisation des composants principaux de messagerie (boîte de réception, envoyés, résumé, lecteur et sélecteur d’adresse) avec barres d’outils, panneaux scindés et boîtes de dialogue adaptés au thème.
- feat: |UI| Modernise les vues d’entrée (Connexion, Barre d’adresse, Échange de code et À propos) avec des cartes adaptées au thème, un espacement soigné et des modales responsives.
- feat: |UI| Modernise la barre supérieure, le pied de page et la structure avec en-tête fixe, bascule rapide du thème et tiroir plein écran sur mobile avec sélecteur de thème à trois états.
- feat: |UI| Ajoute les modes de thème Automatique, Clair et Sombre ainsi que 5 thèmes prédéfinis clairs et sombres dans les paramètres d’Apparence.
- feat: |E-mail| Permettre de limiter chaque relais Resend de secours à certains domaines d’expédition.
- feat: |E-mail| Limitez le solde initial aux boîtes associées et suivez les demandes. La suppression de la boîte conserve la demande et désactive les envois.
- feat: |E-mail| Enregistrez et réutilisez des modèles de courriel personnalisés dans ce navigateur pour chaque boîte mail (#790).
- feat: |Web Push| Recevez les notifications de nouveaux messages même si la page est fermée.
- feat: |Email| Ajoute un contrôle facultatif par IA pour bloquer les envois abusifs. Les e-mails de vérification du système comptent dans le quota global sans débiter le solde de l’adresse d’envoi.
- feat: |Email| Ajouter un canal de secours facultatif via Resend ou SMTP et une liste déroulante à sélection multiple pour les expéditeurs de vérification de secours. Envoyer les e-mails de vérification dans la langue de l’utilisateur.
- feat: |i18n| Ajouter le vietnamien (`vi`) à l’interface, aux messages du Worker, à Telegram ainsi qu’aux résumés et traductions d’e-mails par IA.
- feat: |Frontend| Ajouter le frontend miuix_frontend.
- feat: |Administration| Définir la longueur du nom aléatoire et un préfixe personnalisé lors de la création individuelle ou par lot de boîtes aux lettres.
- feat: |Webhook| Améliorer le modèle Bark pour utiliser POST `/push` avec `device_key` dans le corps JSON plutôt que dans l'URL ; le contenu du courrier n'est plus inclus par défaut et les configurations Webhook enregistrées restent inchangées.
- feat: |i18n| Ajouter le chinois traditionnel, le français, le russe et l’italien à l’interface, au Worker, à Telegram et à la documentation.
- feat: |i18n| Ajouter les erreurs Worker localisées, la sélection de langues Telegram et la documentation en arabe
- feat: |Frontière| Ajouter une langue d'interface arabe ( `ar` ) avec une mise en page de droite à gauche, des polices compatibles avec l'arabe et une traduction complète; l'arabe est également disponible comme cible de traduction par courrier

### Corrections des bugs

- fix: |Interface| Masquer les publicités latérales sous 1200 px et afficher les annonces sur tablette sur six lignes maximum avec défilement.
- fix: |Interface| Masquer les publicités latérales du panneau d’administration sous 1440 px pour laisser plus de place aux tableaux.
- fix: |Interface| Les résultats et la pagination des autorisations d’envoi suivent la dernière recherche validée. Sur mobile, le menu d’actions s’ouvre dès le premier appui.
- fix: |Interface| Aligner l’icône et le bouton de fermeture de l’annonce sur la première ligne de texte.
- fix: |Interface| Les états des autorisations d’envoi restent visibles et le total revient à zéro si la recherche ne donne aucun résultat.
- fix: |Interface| Afficher les autorisations d’envoi révoquées avec un badge gris dans le panneau d’administration.
- fix: |Interface| Le titre et le bouton de repli du panneau latéral restent visibles lors du défilement du menu d’administration sur ordinateur.
- fix: |Interface| Lorsque la barre supérieure manque de place sur ordinateur, masquer d’abord les libellés d’état et de langue, puis ceux de la navigation principale en dernier.
- fix: |Interface| Le message sélectionné ne masque plus la barre de navigation lors du défilement.
- fix: |Interface| Adapter les choix uniques à la largeur disponible et éviter le retour à la ligne prématuré du filtre de courrier et le décalage de la barre latérale lors des changements de menu dans l’administration.
- fix: |Interface| Rendre le bouton Appliquer du sélecteur de dates des statistiques d’administration entièrement accessible sur les écrans de faible hauteur.
- fix: |Interface| Corriger la coupure des premières langues en haut du menu sur mobile.
- fix: |Interface| Sur mobile, ouvrir les messages reçus et envoyés juste sous la barre supérieure du site.
- fix: |Interface| Éviter la troncature du badge de la console d’administration sur les écrans étroits.
- fix: |Interface| Traduire les noms des thèmes, remplacer l’onglet « À propos » en double par la page d’aide et rediriger `/admin` vers `/admin-portal` pour éviter les conflits avec les routes de l’API.
- fix: |Interface| Éviter la coupure des numéros de page au redimensionnement et inverser les flèches de pagination dans les interfaces de droite à gauche.
- fix: |Interface| Permettre le défilement de la page sur les graphiques des statistiques d’administration tout en conservant le zoom avec Ctrl + molette.
- fix: |Interface| Fixer les flèches de pagination sur une seule ligne, utiliser toute la largeur sous l’icône des annonces et retirer le bouton flottant de retour en haut.
- fix: |E-mail| Les éléments vides et les espaces autour des virgules dans `BLACK_LIST` sont ignorés. Une virgule finale ne bloque plus tous les e-mails entrants.
- fix: |Interface| Afficher les détails et les actions des clés d’accès sans défilement horizontal sur les écrans étroits.
- fix: |Interface| Sur les écrans étroits, afficher les titres longs des boîtes de dialogue sur plusieurs lignes sans les tronquer.
- fix: |Interface| Sur mobile, signaler les dossiers vides et afficher en entier l’onglet des paramètres de la boîte, même à 320 px de large. Retirer les boîtes supprimées de la liste locale.
- fix: |Interface| Afficher le nom de la boîte et le domaine sur la même ligne si possible, centrer Turnstile et placer le bouton d’actualisation en haut à droite.
- fix: |Interface| Revenir au formulaire de connexion lorsque la création de boîte mail devient indisponible et conserver la sélection au clavier au survol des options désactivées.
- fix: |Interface| Conserver l’URL de destination lors d’une nouvelle tentative après l’échec du chargement différé d’une page.
- fix: |Interface| Réessayer de charger la feuille de style principale jusqu’à trois fois sans recharger la page.
- fix: |Interface| Afficher en entier les noms des modes et des thèmes prédéfinis sur les écrans étroits dans les paramètres d’apparence.
- fix: |Interface| Aligner le texte de l’annonce sur la page « À propos » selon le sens de lecture.
- fix: |API| Renvoyer HTTP 400 si le corps de la requête contient du JSON mal formé.
- fix: |i18n| Afficher le chinois simplifié en premier et l’anglais en deuxième dans les menus de langue sans modifier la détection de la langue du navigateur.
- fix: |Telegram| Lors du blocage ou du déblocage du bot, le changement de statut est confirmé sans envoyer de message à l’utilisateur afin d’éviter les erreurs et les nouvelles tentatives de livraison du webhook.
- fix: |Transmission des courriels| Si une destination de `FORWARD_ADDRESS_LIST` échoue (par exemple parce qu’elle n’est pas vérifiée), le transfert continue vers les autres adresses.
- fix: |Interface| Le menu des langues reste accessible lorsqu’une annonce du site est affichée.
- fix: |Interface| Les annonces du site avec un mégaphone gris s’affichent en bas lorsque la fenêtre fait moins de 768 px de large et en haut à droite à partir de 768 px.
- fix: |Interface| Les longs libellés de liens et les URL extraits par l’IA passent à la ligne dans la vue mobile des messages.
- fix: |Interface| Si un module de l’interface ne se charge pas après le déploiement, le chargement est relancé 1, 3 et 8 secondes après le premier échec, au maximum trois fois par minute.
- fix: |Interface| Cloudflare Pages renvoie le code HTTP 404 pour les fichiers introuvables sous `/assets/`.
- fix: |Administration| Évite les requêtes en double lors d’un changement de type ou d’une recherche de codes d’échange à partir de la deuxième page.
- fix: |E-mail| Journaliser le motif du rejet d’une requête par `/user_api/verify_code` avec le statut HTTP 400.
- fix: |E-mail| Journaliser le motif du rejet d’une requête par `/api/new_address` avec le statut HTTP 400.
- fix: |E-mail| Si le chargement des crédits d’envoi échoue, les modèles locaux restent supprimables et les deux interfaces proposent de réessayer.
- fix: |E-mail| Charger les crédits d’envoi séparément pour que la boîte de réception reste accessible avant la migration du statut de validation.
- fix: |Web Push| L’échec de la révocation ne bloque plus la déconnexion de la boîte mail. La mini-app Telegram masque les paramètres Web Push et conserve les abonnements du navigateur lors de la dissociation d’une boîte mail.
- fix: |Interface| À l’ouverture de la page d’envoi, les identifiants expirés du compte ne sont plus réutilisés et la boîte mail reste connectée.
- fix: |Interface| Actualiser Turnstile en cas d’échec de la création d’une boîte mail et attendre un nouveau jeton avant de réessayer.
- fix: |Proxy IMAP| Envoyer toute la chaîne de certificats de `imap_tls_cert` lors du STARTTLS, et plus seulement le certificat feuille, pour que les clients ne rejettent plus le certificat (« unable to get local issuer certificate ») avec un fichier fullchain.
- fix: |Authentification| Appliquer la limite de requêtes par IP configurée aux connexions par mot de passe aux boîtes mail et aux comptes utilisateur, et comparer les mots de passe en temps constant. La comparaison en temps constant s’applique aussi aux mots de passe d’administration et d’accès au site.
- fix: |Interface| Supprimer les espaces et les sauts de ligne au début et à la fin du jeton avant la connexion à la boîte mail.
- fix: |Boîte aux lettres| Les boîtes autorisées peuvent utiliser leur propre modèle à la place du modèle par défaut du site.
- fix: |Boîte aux lettres| Le proxy pour les modèles personnalisés ne nécessite que `ENABLE_CUSTOM_MAIL_PROCESSING`, sans modifier le routage du Worker.
- fix: |Webhook| Bloquer le SSRF via les URL de webhook configurées par l'utilisateur : lors de l'activation, du test et de la livraison, seules les URL http/https publiques sans identifiants intégrés sont acceptées, les redirections ne sont plus suivies (remplacez les URL qui redirigent par la destination finale), un ancien webhook désactivé peut toujours être éteint, et un échec de livraison ne supprime plus les autres.
- fix: |Frontière| Gardez le menu langue à l'écran dans l'interface arabe sur le bureau et mobile.
- fix: |Config| Utilisez la valeur par défaut pour les paramètres numériques malformés ou non finis (comme une chaîne vide, `12abc` , ou `Infinity` ) tout en préservant la valeur entière des chaînes numériques existantes telles que `1e3` .
- fix: |Telegram| Continuer à envoyer les notifications de courrier via Telegram aux autres destinataires en cas d’échec de l’envoi à une discussion.
- fix: |Webhook| Repli sur le corps HTML lorsqu'un e-mail n'a pas de partie texte, afin que `${parsedText}` ne soit plus vide pour les e-mails HTML uniquement ; conserver les URL des liens lors de la conversion HTML en texte.

### Améliorations

- perf: |Boîte de réception| La boîte principale et le mode simple ne comptent pas les messages par défaut. Activez « Afficher le nombre total de pages » dans Apparence pour utiliser le total pour la pagination.
- docs: |Docs| Ajouter une présentation et un guide de déploiement de l’interface Miuix à trois volets.
- docs: |Docs| Ajouter une consigne de déploiement avec un agent IA à copier depuis le README et le guide de démarrage rapide.

## v1.15.0

### Caractéristiques

- feat: |Boîte aux lettres| Activer les résumés et traductions de modèles personnalisés avec `ENABLE_CUSTOM_MAIL_PROCESSING` (désactivé par défaut). Connectez-vous directement par défaut ou optez pour un proxy côté serveur aux paramètres publics du modèle HTTPS.
- feat: |Boîte aux lettres| En option, lisez le courriel stocké pour les résumés et les traductions (désactivé par défaut); les deux modes partagent une limite d'entrée du modèle configurable qui par défaut atteint 24 000 caractères.
- feat: |Boîte aux lettres| Ajouter des résumés à la demande et une traduction en place, y compris HTML e-mails. Les lecteurs peuvent revenir à l'original pendant qu'un résumé est en cours de chargement, et la commutation entre le bureau et les lecteurs mobiles restaure l'original. Activer le service AI du site avec `ENABLE_MAIL_PROCESSING` (off par défaut). Il prend en charge Workers AI, OpenAI Chat Completions, OpenAI Responseset Claude Messages et utilise la liste d'adresses IA existante. La langue de traduction peut être sélectionnée dans les paramètres de la boîte aux lettres (#1243, #1244).
- feat: |Boîte aux lettres| Ajouter `ENABLE_ADDRESS_EXPIRY` drapeau de fonctionnalité (par défaut) `false`); lorsque activé, support facultatif `expiresAt` expiration lors de la création d'adresses via API (`/api/new_address`, `/admin/new_address`) et l'interface utilisateur Web (par défaut ne jamais expirer), imposer l'expiration dans la boîte aux lettres partagée auth et les vérifications de l'utilisateur à une seule adresse, et nettoyer les adresses expirées dans les lots de cron délimités; mettre à niveau le schéma de base de données à `v0.0.11` (la migration de la base de données avant l'activation; la suppression effective dépend du calendrier de cron et de l'état d'avancement du nettoyage; la désactivation met en pause l'application et le nettoyage sans effacer les délais enregistrés; les déploiements existants doivent être exécutés `Admin -> Quick Setup -> Database -> Migrate Database`ou `db/2026-11-18-address-expires-at.sql` si déjà sur `v0.0.10`)
- feat: |Stockage des courriels| Ajouter `ENABLE_RAW_MAIL_CHUNKS` (off par défaut) : une fois activé, un nouveau courrier dont le contenu brut (ou les données gzip) dépasse 1 000 000 octets est stocké en morceaux dans un nouveau `raw_mail_chunks` table, donc il n'échoue plus D1's limite de ligne de 2 Mo; la ligne de courrier et tous les morceaux sont écrits en un lot, réassemblés en ordre de lecture, et supprimés par une clé étrangère en cascade lorsque le courrier, les adresses ou le courrier expiré sont supprimés; le courrier plus petit et le nouveau courrier pendant que le drapeau est éteint, conserve le format existant, et le message en morceaux reste lisible après que le drapeau est désactivé; schéma de base de données `v0.0.12` n'est nécessaire que pour permettre l'écriture en morceaux (`Admin -> Quick Setup -> Database -> Migrate Database`ou `db/2026-11-23-raw-mail-chunks.sql` si déjà sur `v0.0.11`; jusqu'à ce que le grand courrier soit stocké comme avant même avec le drapeau sur)

### Corrections des bugs

- fix: |Administrateur| Attendez le rôle de compte avant d'afficher la boîte de dialogue de mot de passe admin après une mise à jour.
- fix: |Envoi d'un courrier| Sanitizez HTML avant de rendre les prévisualisations envoyées sur le bureau et sur le mobile.
- fix: |Telegram| Prise en charge optionnelle de l'authentification webhook Telegram sans changer l'URL webhook existante. Préserver les réponses Bot API retournées dans la réponse webhook.
- fix: |Pays| Accorder au flux de travail PR-Agent un accès en lecture seule au contenu du dépôt.
- fix: |Frontend i18n| Échapper littéralement `@` dans les messages en, zh, de, es, ja et pt-BR (placeholder `forward@example.com` et la pointe de format de messagerie OAuth2) comme `{'@'}` , donc vue-i18n ne manque plus avec "format lié invalide" lorsque ces chaînes rendent; un test rend désormais chaque message de chaque localité
- fix: |Envoyer un courriel| `/admin/send_mail_by_binding` accepte les pièces jointes avec `encoding: "base64"` et les décode aux octets avant de les remettre à `SEND_MAIL` , de sorte que les destinataires n'obtiennent plus le texte de base64 comme le fichier ; les pièces jointes non marquées sont inchangées
- fix: |Worker| Enregistrer la cause sous-jacente lorsque la création d'adresses renvoie une erreur générique.
- fix: |Boîte aux lettres| Augmenter la limite de temps de demande partagée et la limite de sortie du modèle pour les résumés de courrier et les traductions.
- fix: |Boîte aux lettres| Renvoyez les messages au format unique dans leur format original, évitez un fond blanc pour le courrier en texte clair en mode sombre, et n'affichez le commutateur de format que lorsque les deux corps sont présents
- fix: |Boîte aux lettres| Traduire la colonne d'expiration de la boîte aux lettres dans les listes d'administrateur et d'utilisateur en espagnol, portugais brésilien, japonais et allemand
- fix: |Proxy SMTP| Envoyer `basic_password` comme `x-custom-auth` lors de l'envoi de courrier, donc SMTP envoie ne pas échouer avec 401 lorsque le travailleur définit `PASSWORDS`
- fix: |Boîte aux lettres| Par défaut `ADDRESS_REGEX`, noms d'adresse fournis manuellement en minuscules (y compris API appels) avant le filtrage, donc `Alice` crée `alice@...` au lieu de `lice@...`; coutume `ADDRESS_REGEX` les règles sont inchangées

### Améliorations

- docs: |Docteurs| Commandes de déploiement correctes, justificatifs et prérequis de liaison, et exemples API pour les six éditions de documentation.
- docs: |Docteurs| Résumez l'architecture dans le README, lisez les détails complets dans `docs/architecture/` et affichez les captures d'écran de boîte de réception localisées en mode lumière. Encodez les nouvelles captures d'écran de documentation comme WebP sans perte.
- docs: |Docteurs| Mettre les boutons de déploiement, de démo et de communauté sous le commutateur de langue et relier directement aux trois méthodes de déploiement sous Quick Start. Partagez les boutons de roundel bleu-gris localisés dans deux feuilles SVG, et mettre en évidence le guide de déploiement dans Cloudflare orange. Marquez le langage README actif et ajoutez des alternatives de texte pour les badges d'état de service. Resend DNS les notes dans le guide d'envoi.
- docs: |Docteurs| Donnez au guide et aux fonctionnalités des barres latérales séparées de navigation soutenues par les mêmes articles. Organisez les passerelles illustrées dans des sections plus courtes et des adresses de boîte aux lettres séparées des comptes utilisateurs. Pin GitHub release preparation and publishing to the meme commit.
- docs: |Docteurs| Publier les résumés de la publication en chinois et en anglais comme sections visibles organisées par sujet. Demandez à l'agent de notifier la publication d'écrire l'annonce Telegram et utilisez le script pour envoyer le texte préparé.
- docs: |Docteurs| Relisez les documents japonais, espagnols, portugais brésiliens et allemands, corrigez les liens locaux et rétablissez les exemples de déploiement touchés.
- docs: |Docteurs| Faites de l'anglais le README par défaut et le changelog. Publiez des README complets, des historique de publication et des guides de déploiement en six langues, avec des captures d'écran de boîte aux lettres localisées et des fonctions illustrées.
- feat: |Parsing de courrier| Exposer le format original du corps sous la forme de `bodyFormat` dans les deux paquets WASM, à l'exclusion des pièces jointes et préserver la sortie du corps existant
- feat: |Boîte aux lettres| Affiche une balise d'état `Expired (Pending Deletion)` dans Admin `Mailbox Management -> Mailboxes` et les listes de boîtes aux lettres utilisateur pour les boîtes aux lettres expirées en attente de nettoyage programmé ou manuel
- refactor: |Parsing de courrier| Extraire le courriel backend parsing dans un module partagé sans modifier le comportement d'analyse ou la sélection WASM
- refactor: |Expiration de l'adresse| Extraire les vérifications d'expiration partagées, supprimer les requêtes dupliquées et les wrappers de repli, valider le format et le fuseau horaire de `expiresAt` (une date future valide avant 2100 UTC), omettre `expires_at` des réponses de création, et ajouter la colonne d'expiration uniquement pendant la migration de version
- docs: |Paramètres du compte| Blocage de l'adresse de création de boîte aux lettres distinct à partir du blocage reçu-sender et document que les messages correspondants sont rejetés plutôt que déplacés dans la corbeille ( #983 )
- docs: |Paramètres du compte| Documenter le chemin de menu de la liste des blocs de l'expéditeur, les exigences KV pour l'enregistrement et l'alternative `BLACK_LIST`.

## v1.14.0

### Caractéristiques

- feat: |Transmission des courriels| Ajouter les filtres regex d'adresse de destinataire aux règles de renvoi, réutiliser la livraison interne avec n'importe quelle correspondance
- feat: |Boîte aux lettres de connexion| Garder l'accès au mode session avec les détails d'expiration, cacher le contenu de l'historique des justificatifs et bloquer les commutateurs de cache en mode mot de passe seulement, tout en conservant la suppression du cache
- feat: |Sessions de la boîte aux lettres| Prolonger l'émission de 30 jours de JWT renouvelable à la création de boîtes aux lettres et à l'accès autorisé aux utilisateurs, aux administrateurs et aux Telegram
- feat: |Sessions de la boîte aux lettres| Mettre à jour uniquement la boîte aux lettres active JWT lors du renouvellement, en conservant le cache de chaînes existant; les jetons historiques expirés nécessitent une connexion; afficher les colonnes ou les balises de la méthode de connexion uniquement lorsque les deux types de jetons apparaissent dans la liste
- feat: |Administrateur| Passez entre la création d'un seul lot et la création d'un lot, créez des lots de jusqu'à 100 boîtes aux lettres de noms aléatoires, et exportez leurs liens de connexion automatique comme tableur-safe ou sans perte CSV
- feat: |Statistiques administratives| Ajouter un tableau de bord avec les totaux du courrier, de la boîte aux lettres, de l'utilisateur et du courrier envoyé, de la boîte aux lettres de 7 et 30 jours et de l'activité de l'utilisateur, et les tendances à l'échelle du site par date
- feat: |Transmission des courriels| Règles de renvoi de route en interne par domaine configuré avec traitement, extraction et notifications de réception indépendante, aucune seconde de renvoi et une seule réponse automatique; supprimer l'original en option à la fin et garder le renvoi global externe seulement avec son comportement existant
- feat: |Système utilisateur| Ajouter `DISABLE_USER_SYSTEM` pour bloquer les API utilisateur, désactiver les jetons d'administration utilisateur et masquer les interfaces utilisateur
- feat: |Sessions de la boîte aux lettres| Émission de 30 jours de JWT à l'ouverture d'un mot de passe lorsque le mode de mot de passe seulement est en vigueur, validation de l'accès aux boîtes aux lettres et renouvellement par des paramètres inférieurs à 7 jours
- feat: |Boîte aux lettres de connexion| Ajouter un commutateur de page d'identification qui nécessite des mots de passe de boîte aux lettres; préserver les identifiants existants, les liens de connexion, l'accès API et les anciennes durées de vie de JWT
- feat: |Boîte aux lettres de crédit| Affichez un code QR du lien de connexion automatique dans la boîte de dialogue des justificatifs d'ouverture de la boîte aux lettres sur mobile, avec un rappel que toute personne ayant le code QR peut accéder à la boîte aux lettres (issue #1189 )

### Corrections des bugs

- fix: |Pays| Augmenter le temps d'arrêt du travail d'essai unitaire de 5 à 15 minutes pour permettre l'installation de la dépendance
- fix: |Authentification du site| Échec fermé pour les configurations `PASSWORDS` malformées ou non, tout en préservant un comportement de configuration valide et vide
- fix: |Pays| Attendez les réponses d'enregistrement et de test dans les tests de l'interface utilisateur Webhook pour éviter les affirmations flasques contre les requêtes manquantes ou manquantes
- fix: |Mise à jour automatique| Prise en charge d'un `UPSTREAM_SYNC_TOKEN` optionnel pour synchroniser les changements de flux de travail, conserver le jeton par défaut lors de la désactivation, et déclarer le contenu d'autorisation d'écriture nécessaire pour synchroniser
- fix: |Boîte de réception| Conserver le message actuel et restaurer la taille de la page et de la page lorsque la pagination échoue
- fix: |Boîte de réception| Afficher simple boîte de réception rafraîchir le succès seulement après une récupération réussie
- fix: |Lecteur de courriels| Sanitize Shadow DOM prévisualiser les courriels lorsque les images distantes sont autorisées
- fix: |Vérification de la santé| Retourner `OK` de `/health_check` lorsque le Worker a une liaison `ASSETS` au lieu de la page de frontend, de sorte que les moniteurs de temps d'attente peuvent l'utiliser
- fix: |Créer une adresse| Des noms générés en minuscules avant de filtrer les caractères, de sorte que la règle par défaut `[^a-z0-9]` ne tombe plus la première lettre de chaque partie du nom et laisse les noms manglés ou trop courts
- fix: |Lecteur de courriels| Sandbox previews iframe régulières et en plein écran pour bloquer les scripts dans les corps de messagerie
- fix: |Nettoyage programmé| Erreurs de capture pour chaque tâche de nettoyage SQL intégrée et personnalisée, pannes de log et poursuite des tâches ultérieures
- fix: |En-tête| Ajouter un espacement horizontal à l'en-tête du téléphone
- fix: |Boîte de réception| Garder les sélections ratées et ne montrer de succès que lorsque le lot est terminé
- fix: |Traitement des courriers| Utilisez l'ID de ligne nouvellement stocké pour les mises à jour de métadonnées et les liens Telegram, en évitant les mises à jour de mauvais rangs ou les liens lorsque Message-ID est répété ou manquant
- fix: |Lecteur de courriels| Réinitialiser les applications héritées par défaut dans Shadow mail et utiliser les couleurs du système par défaut du navigateur pour un document normal tout en préservant les couleurs de l'expéditeur
- fix: |Telegram| Nettoyer la reliure du destinataire push et pousser la cartographie avant la suppression de la boîte aux lettres admin, libérer une fente et empêcher les poussées obscènes sur la récréation; les défaillances de nettoyage KV préservent la boîte aux lettres pour la réessayer, tandis que les défaillances de suppression de la base de données peuvent la laisser déconnectée
- fix: |Pays| Correction des chemins d'édition de WASM npm afin que les tarballs locaux ne soient pas interprétés comme des dépôts GitHub
- fix: |Pays| Utilisez les outils intégrés de l'image E2E pour les sondes de service afin que sa construction n'ait pas besoin de miroirs de paquet Ubuntu
- fix: |Pays| Prévenir les défaillances intermittentes lors du test de nettoyage du courrier récent lorsqu'il franchit une deuxième frontière
- fix: |Pays| Attendez que les paramètres de renvoi se rafraîchissent après l'enregistrement afin que les tests du navigateur ne soumettent pas de paramètres statiques intermittents
- fix: |Analyseur de courrier| Mettre à jour les dépendances d'analyse WASM et utiliser des valeurs brutes uniquement pour les en-têtes structurés, en préservant les en-têtes de texte décodés tout en fixant les filtres webhook `header.From` et la perte de l'expéditeur après suppression de la pièce jointe
- fix: |Analyseur de courrier| Prise en charge de la sémantique du premier en-tête de la poste-mime v4 : gérer vide/manquement De dans l'analyse et la régénération des en-têtes de type/encodage MIME lors de la suppression des pièces jointes pour préserver les corps de messages stockés
- fix: |Telegram| Entreposez des jetons de liaison internes permanents séparés, conservez les reliures périmées et délivrez des identifiants de boîte aux lettres sur l'accès tout en rejetant les jetons internes dans les APIs de boîte aux lettres
- fix: |Worker| Traiter le courrier inconnu, l'adresse non liée et le nettoyage de l'adresse vide dans des lots délimités pour éviter les délais D1 sur de gros arriérés
- fix: |Utilisateur| Reliure le bouton de confirmation du transfert de boîte aux lettres à l'état de chargement de la requête existant, en fixant la variable de chargement non définie

### Améliorations

- perf: |Pays| Réutiliser les images E2E, programmer les tests du navigateur en parallèle, réduire les rechargements de page, les attente fixes et les actions répétées du navigateur, et accélérer l'installation de l'outil WASM
- docs: |Documentation| Ajouter des instructions pour les points d'entrée de connexion de boîte aux lettres, Centre d'utilisateur et Console Admin; lister les états et les comportements par défaut de chaque variable Worker; expliquer les rôles personnalisés; comparer les canaux d'envoi; et mettre à jour les étapes de compatibilité Node.js par date de compatibilité
- perf: |Base de données| Mettre à jour le schéma en `v0.0.10` avec un index de couverture pour le nettoyage de courrier inconnu et un index composite basé sur l'expression pour le nettoyage de domaine; comparer numériquement les versions majeures, mineures et patchs pour éviter les erreurs de version à deux chiffres et les dévalorisations du marqueur de version
- docs: |Utilisateur| Reliure de la boîte aux lettres des documents, récupération des justificatifs de boîte aux lettres liés et API non contraignantes avec double exigence d'authentification et exemples de demandes

- perf: |Pays| Organisez des suites de test et exécutez un Webhook Groupe de l'assurance-chômage API, autres tests de navigateur et SMTP/IMAP, avec seulement les services requis de chaque groupe, unité séparée/WASM essais et un contrôle global

## v1.13.0

### Caractéristiques

- feat: |Webhook| Ajouter des filtres par e-mail avec condition/AND/OR/NOT nœuds, niching, chaîne et regex natif, affichage visuel/ JSON édition et vérification des règles; préserver tous les en-têtes originaux tout en supprimant les pièces jointes lorsque De est manquant ou invalide (issue #1155 )
- feat: |Utilisateur| Recherche de boîtes aux lettres liées par adresse électronique dans la gestion de l'adresse avec pagination précise (issue #1156 )
- feat: |Extrait d'IA| Ajouter `AI_EXTRACT_MODE` choisir explicitement les règles locales seulement (`local`) ou de préférence Workers AI (`ai`); par défaut aux règles locales lorsque le contenu du courrier est déconnecté, il n'est jamais envoyé à l'IA. **Note de mise à jour**: déploiements qui ont fait appel à Workers AI la fixation pour permettre l'extraction automatique de l'IA doit être définie `AI_EXTRACT_MODE = "ai"`

### Corrections des bugs

- fix: |Courriel| Vérifiez l'expéditeur d'enveloppes SMTP et chaque adresse de courriel contre les listes noires de l'expéditeur; analysez les adresses de façon indépendante de sorte que les erreurs d'analyse du corps ou plusieurs adresses de ne peuvent pas sauter la correspondance; conservez les vérifications d'enveloppe sur les erreurs d'analyse d'adresse
- fix: |Extrait d'IA| En mode `ai`, une adresse permettantelist miss ne saute plus que l'appel Workers AI et revient toujours à l'extraction de code-vérification locale
- fix: |Telegram| Retournez à HTML - conversion en texte lorsque le corps du texte est vide, empêchant les messages "parse échoué" dans les notifications Telegram

### Améliorations

- feat: |Extrait d'IA| Améliorer les règles de vérification des codes locaux : lire également le sujet du courriel ; les codes de support avant les mots-clés (par exemple `116352（动态验证码）` , `ABC123 is your code` ) , `G-123456` préfixes, groupés / espacés / zéro-largeur-split / pleine-largeur codes, et russe, espagnol, portugais, français, allemand, italien, turc et hébreu mots-clés ; rejeter les nombres plus de 8 chiffres, décimales et montants, heures, chiffres dans les URL et adresses e-mail, suivi / ordre / codes de bons et mots-lettres seulement ; accepter uniquement les nombres sans mot-clé dans des positions plus strictes ; limiter la longueur des entrées et supprimer les risques de rétro-traçage du régex
- feat: |Frontière| Unifier les résumés de courriers bureautiques et mobiles avec des sujets importants, des identités complètes de l'expéditeur et des aperçus du corps; utiliser des boutons de lecteur de thèmes et des badges de nombres de pièces jointes, ajouter des actions accessibles au clavier et une boîte de dialogue de détails de courrier

## v1.12.0

### Caractéristiques

- feat: |Webhook| Prise en charge des identifiants de courriel aléatoires ou spécifiés dans la boîte de dialogue de test, avec validation du corps des requêtes, vérification de la propriété de la boîte aux lettres, des langues d'interface utilisateur existantes et des erreurs en chinois/anglais
- feat: |Webhook| URLs de pièces jointes signées de prise en charge sans liste de liens S3 , URL simple et Markdown, avec signatures insensibles à la casse liées au courriel inséré et noms de fichiers de téléchargement originaux ; refus des téléchargements de pièces jointes lorsque Webhook est désactivé (issue #1142 )
- feat: |Worker| Ajouter `DISABLE_ADDRESS_UPDATED_AT` pour désactiver l'activité d'adresse individuelle et utilisateur, maintenir les mises à jour en continu et le nettoyage manuel/programmé inactif de l'adresse, en réduisant D1 écrit
- feat: |Frontière| Ajouter la variable de construction de `VITE_DEFAULT_LANG` et prendre en charge les paramètres frontend via la configuration d'exécution dans `index.html`
- feat: |Codes de révocation| Ajouter le rôle, le crédit d'envoi et le rachat de boîte de messagerie personnalisée avec la gestion Admin, la protection de la concurrence et la validation de formulaire
- feat: |Courriel| Ajouter l'état optionnel de lecture/non lu avec clic-à-lu et changement manuel d'état
- feat: |Administrateur| Ajouter les détails de la capacité de stockage D1 à la page de la base de données, avec la sélection persistante de plan gratuit et payé des travailleurs et une comparaison entre la taille actuelle de la base de données et la limite de capacité
- feat: |Administration| Générer en un clic un nom d’adresse e-mail aléatoire depuis la page de création d’adresses (issue #1126).
- feat: |Admin API| Ajouter `ADMIN_API_IP_WHITELIST` pour limiter tous les paramètres admin par IP source
- feat: |Utilisateur| Ajouter la composition du courriel, le filtrage d'item envoyé par adresse liée, et la boîte de dialogue des lettres d'adresses partagées au centre utilisateur, soutenue par les API de l'utilisateur JWT pour les paramètres d'adresse, les demandes d'accès à l'envoi, l'envoi et la gestion des éléments envoyés

### Corrections des bugs

- fix: |Boîte aux lettres Auth| Correction d'identifications de boîte aux lettres stales conservant l'accès API, Telegram non autorisé non contraignant, reliure inefficace et stockage des justificatifs dans le courrier envoyé externe; distinguer les erreurs d'authentification pour demander la connexion du site et Admin correctement; déplacer les paramètres de test E2E hors du code de production
- fix: |Frontière| Supprimer les attributs `data-onload` et `data-onerror` non pris en charge du script AdSense
- fix: |Administrateur| Évitez d'afficher brièvement la boîte de dialogue de mot de passe Admin avant de terminer le chargement des paramètres d'accès
- fix: |Administrateur| Correction des onglets secondaires perdant parfois leur élément actif, cachant le contenu et laissant l'indicateur offset après avoir commuté les onglets primaires
- fix: |Envoyer un courriel| Utilisez un ordre de champ d'adresse/nom cohérent et alignez le caractère vide de l'éditeur de contenu avec son détenteur de place
- fix: |Messagerie de l'utilisateur| Appliquer l'envoi illimité basé sur le rôle aux API d'adresse utilisateur

### Améliorations

- fix: |Frontière| Unifier la terminologie de la boîte aux lettres centrale, de l'adresse courriel, du compte utilisateur et de la console Admin, et remplir les chaînes supplémentaires de localisation manquantes pour l'état du courrier et les images distantes (issue #1129 )
- feat: |Envoyer un courriel| Améliorer la hiérarchie de l'information et la mise en page sensible des compositeurs utilisateurs et administrateurs, avec une barre d'outils au format contenu, un état de brouillon, une zone d'action en bas et un aperçu isolé de HTML

### Essais

- test: |E2E| Couvrez la réponse de la taille de la base de données D1, l'isolement de la clé de configuration et la persistance de la sélection des pages de la base de données à travers les recharges
- fix: |E2E| Couvrez le projet d'édition, le changement de format de contenu et la prévisualisation HTML dans l'éditeur de courriels
- fix: |E2E| Couvrir la propriété de l'adresse, la diminution du solde, la livraison et les opérations d'envoi via l'utilisateur JWT API , ainsi que l'affichage des justificatifs de centre d'utilisateur, la commutation de l'expéditeur et le filtrage d'envoi par adresse

## v1.11.0

### Caractéristiques

- feat: |Frontière| Ajouter la sélection en mode sous-domaine normal, aléatoire et personnalisé dans la portée du sous-domaine aléatoire (issue #1108 )

### Corrections des bugs

- fix: |Frontière| Relabeler les paramètres de la boîte aux lettres et les actions de suppression comme opérations d'adresse électronique, et préciser que l'autorisation et l'équilibre d'envoi sont gérés indépendamment pour l'adresse courriel actuelle

### Améliorations

- docs: |Envoyer un courriel| Documenter les différences entre les comptes utilisateurs, les adresses électroniques et envoyer la permission, y compris la façon de demander la permission pour l'adresse actuellement sélectionnée

- fix: |Worker| L'activité de l'adresse touche à une écriture par jour afin que les paramètres de l'utilisateur et l'accès aux boîtes aux lettres ne mettent pas à jour à plusieurs reprises les adresses récemment actives, réduisant les écritures D1 (issue #1103 )

- feat: |Utilisateur| Ajouter la pagination côté serveur pour les adresses liées, avec les totaux interrogés seulement sur la première page; valider la propriété de la liste de messagerie utilisateur avec un JOIN et supprimer la propriété avec `EXISTS` au lieu de charger chaque adresse liée pour les grands utilisateurs (issue #1103 )

- feat: |Worker| Traitement du courrier, du courrier envoyé et du nettoyage d'adresses par création/activité en lots de 3000 par défaut, configurable par `CLEANUP_BATCH_SIZE` jusqu'à 5000, réduisant les scans et les suppressions par tirage (issue #1103 )

### Essais

- fix: |E2E| Ajouter une couverture de régression garantissant que les paramètres de l'utilisateur ne réécrivent pas les timestamps d'activité de l'adresse récente
- fix: |E2E| Couvrir les limites des lots de nettoyage, poursuivre les essais ultérieurs, préserver les données récentes et nettoyer les données liées aux adresses

## v1.10.0

### Caractéristiques

- feat: |Administrateur| Ajouter `GET /admin/mails/:id` pour les administrateurs pour récupérer un seul courriel par ID dans les boîtes aux lettres, y compris le support de stockage compressé par gzip (issue #1096 )
- feat: |Frontière| Une fois activée, la boîte aux lettres affiche une liste complète de sujets et d'aperçus de corps par défaut; en cliquant sur un courriel, le message s'étend dans la vue à deux volets, puis le même courriel revient à la vue à plusieurs volets; en mode à sélection multiple, en cliquant sur un courriel, il met à jour à la fois son état vérifié et l'aperçu côté droit tout en désactivant le même courrier, et la largeur à deux volets suit toujours le réglage "Largeur de la liste à gauche dans la vue à deux colonnes de boîte aux lettres".
- feat: |Frontière| Ajouter "Body Preview Lines" dans les paramètres Apparence pour la vue de la liste de boîtes aux lettres pleine largeur, permettant le contrôle de l'exécution sur la pince de vision du corps. Il par défaut à 2 lignes, et 0 désactive les aperçus
- feat: |Frontière| Ajouter un "Charger automatiquement les images externes dans le corps du courrier" dans les paramètres d'apparence. Lorsque désactivé, le corps du courrier (y compris la vue en plein écran) est exécuté par DOMPurify et une politique licenselist: seules les références qui peuvent être *prouvé* locaux sont maintenus (`cid:`, `data:image/`, `blob:` et les chemins relatifs de même origine), tout le reste est bloqué. Éléments qui récupèrent par eux-mêmes ou changent comment les URLs relatives résolvent — `base`, `meta`, `script`, `link`, `iframe`, `object`, `embed`, `noscript` — sont supprimés dans ce mode, `<style>` est gardé avec télécommande `url()`, `image-set()` et `@import` Une bannière au-dessus du corps indique combien de ressources ont été bloquées et les charge pour ce courrier à la demande; par défaut sur, en préservant le comportement précédent (issue #1073)

### Corrections des bugs

- fix: |Frontend| Preserve external navigation links on `<a>` and `<area>` elements when automatic remote-image loading is disabled, and block remote CSS resources hidden behind escaped function or at-rule names
- fix: |Frontière| Sanitizez les annonces HTML dans la notification de page A propos et de démarrage via un helper DOMPurify partagé, empêchant les balises exécutables ou les attributs d'événements dans `ANNOUNCEMENT` de causer XSS
- fix: |Worker| Alignez la vérification des pourriels avec les normes d'authentification : traitez SPF, DKIM, et DMARC `none` plus FPS/DKIM `neutral` en tant qu'absence, et ignorer les résultats non enregistrés et les versions de méthode non supportées; `JUNK_MAIL_FORCE_PASS_LIST` encore besoin d'un soutien explicite `pass`
- fix: |Administrateur| Lors de la suppression d'une adresse du panneau d'administration, supprimez ses courriels, les enregistrements de l'expéditeur, les entrées de sendbox et de réponse automatique avant de supprimer la ligne d'adresse elle-même; auparavant, la ligne d'adresse a été supprimée en premier, de sorte que les sous-demandes basées sur le nom ne correspondaient à rien et que les courriels étaient laissés orphelins dans la base de données.
- fix: |Extrait d'IA| Renforcer l'invite à garder les domaines de lien originaux de l'email, en empêchant les petits modèles de réécrire les domaines de vérification-lien (issue #1072 )
- fix: |Extrait d'IA| Convertir les corps de messagerie HTML -seulement en texte lisible compact avant de les envoyer à Workers AI , empêchant les modèles longs de pousser les codes de vérification au-delà de la fenêtre de troncation 4000 caractères
- fix: |Frontière| Ajouter le rembourrage de page d'en-tête mobile afin que le titre et le bouton de menu ne s'asseyent plus trop près du bord de l'écran
- fix: |Proxy IMAP| Correction IMAP `STORE` ne pas vraiment marquer le courrier comme l'a lu: les messages ne sont plus codés en dur à `\Seen`et `SimpleMailbox` Les modifications de drapeau sont maintenant maintenues dans un fichier SQLite local (nouveau `imap_flag_db_path` de configuration) afin que l'état lecture/non lecture survive à un client déconnecté et se reconnecte (p. ex. sondage Thunderbird) au lieu de réinitialiser chaque nouvelle connexion (question #1074)
- fix: |Proxy IMAP| Correction `SEARCH UNSEEN` retour de chaque message : `SimpleMailbox.search()` évalue maintenant `SEEN`/`UNSEEN`/`FLAGGED`/`DELETED`/`ANSWERED`/`DRAFT` et leurs négations contre les drapeaux persistants, combinant plusieurs touches avec ET; touches de recherche il ne peut pas évaluer garder le comportement précédent de tout correspondre
- fix: |Proxy IMAP| Corriger les récupérations ne marque jamais le courrier comme l'indique : `BODY[...]`, `RFC822` et `RFC822.TEXT` va chercher maintenant `\Seen` par RFC 3501, alors que `BODY.PEEK[...]`, `RFC822.HEADER` et des métadonnées uniquement pour les recherches (par exemple, `FLAGS`) ne

### Essais

- test: |Worker| Ajouter des tests de régression pour jam_mail_policy (question #1084): `none`/`neutral` résultats pour SPF/DKIM/DMARC sont traités comme la méthode étant absente, explicite `fail` les résultats sont toujours rejetés, et `JUNK_MAIL_FORCE_PASS_LIST` seulement accepte un explicite `pass`

### Améliorations

- docs: |RÉPERTOIRE| Ajoutez un lien complet de navigation japonais README et japonais aux README chinois et anglais
- feat: |Frontière| Baisser la largeur de la liste de gauche en vue boîte aux lettres à deux colonnes au minimum de 0,25 à 0 afin que le volet de liste de gauche puisse s'effondrer complètement pour une vue de contenu presque plein écran, avec une marque 0 ajoutée; s'applique à la fois à la boîte de réception et à la boîte d'envoi à deux panneaux, et clarifie l'étiquette de réglage de l'apparence de sorte qu'il est clair que la valeur contrôle la largeur de la liste de courriel de gauche

## v1.9.0

### Caractéristiques

- feat: |Extrait d'IA| Revenez à un extracteur de code de vérification régex intégré (anglais / chinois / japonais / coréen, avec année et `YYYYMMDD` date de rejet) quand aucune liaison Workers AI n'est configurée, donc des déploiements auto-organisés sans Workers AI codes de surface encore dans Telegram pousse et webhooks
- feat: |Telegram| Afficher les résultats d'extraction d'IA dans les notifications de nouveaux courriels Telegram et les vues d'historique `/mails`, y compris les codes de vérification, les liens auth, les liens de service et les liens d'abonnement
- feat: |Webhook| Prise en charge des supports d'extraction AI dans les modèles webhook de courrier, y compris `aiExtractType`, `aiExtractResult` et `aiExtractResultText`
- feat: |Frontière| Ajouter `DISABLE_SHOW_GITHUB_FOR_USER` pour masquer l'en-tête GitHub /version des utilisateurs normaux tout en le gardant visible par les utilisateurs admin (issue #1041 )
- feat: |Frontière| Mettre à jour la boîte de dialogue des justificatifs d'adresses en "Address Identities & Connection Methods" et la réutiliser pour les utilisateurs normaux et les adresses créées par l'administration; prise en charge montrant l'accès aux agents d'IA via `ENABLE_AGENT_EMAIL_INFO` et SMTP / IMAP via `SMTP_IMAP_PROXY_CONFIG`
- docs: |Sous-domaine aléatoire| Clarifier dans le "Utiliser le sous-domaine aléatoire" pointe de frontend et le `subdomain` / `worker-vars` docs (zh & en) qui reçoivent le courrier sur `name@<random>.abc.com` nécessite une carte joker `*` Enregistrement MX sous le domaine de base dans DNSParce que Cloudflare Email Routing ne hérite pas de la configuration apex sur les sous-domaines (issue #1035)

### Corrections des bugs

- fix: |Administrateur| Mot de passe d'adresse Hash dans la façade avant les requêtes de réinitialisation d'administrateur, et faire accepter le moteur et stocker seulement le hash au lieu de texte simple
- fix: |Adresse| Arrêter de renvoyer les hashes de mot de passe d'adresses stockées depuis la liste d'adresses administratives et les API de liste d'adresses liées par l'utilisateur pour éviter d'exposer les champs sensibles
- fix: |Adresse| Normaliser l'espace blanc et le boîtier pour les domaines configurés, les domaines destinataires entrants et les préfixes à travers `DOMAINS`, `DEFAULT_DOMAINS`, `USER_ROLES.domains`, sous-domaines aléatoires, règles de renvoi, SMTPet `SEND_MAIL` le couplage de domaines, préserver les règles de redirection du domaine vide, et préciser que vide `DEFAULT_DOMAINS` / les domaines de rôles reviennent à `DOMAINS`, afin d'éviter de créer, de recevoir, de transmettre ou d'envoyer des défaillances causées par la configuration mixte ou les domaines destinataires entrants (question #926)
- fix: |Extrait d'IA| Changer la valeur par défaut Workers AI modèle pour la reconnaissance par courriel AI au JSON Mode compatible, non déprécié `@cf/meta/llama-3.1-8b-instruct-fast`, et documenter les lignes directrices sur la compatibilité entre les produits structurés et les produits `@cf/zai-org/glm-4.7-flash` (question #1029)
- fix: |Pays| Mettre à niveau les images GitHub Actions et e2e Docker vers Node.js 24 pour satisfaire aux exigences de Wrangler 4.90.0
- fix: |Frontière| Empêchez iOS Safari de zoomer automatiquement la page lors de la focalisation des commandes de formulaires mobiles avec des petites tailles de police

### Améliorations

## v1.8.0

### Caractéristiques

- feat: |Frontière| Ajouter un support frontal en six langues (`zh` / `en` / `es` / `pt-BR` / `ja` / `de`), garder `zh` comme la locale par défaut; les routes locales non préfixées (par exemple `/` et `/user`) rendre en chinois par défaut tout en enregistrant encore la langue du navigateur comme la préférence stockée. Les commutateurs locaux explicites sont persistants, et la route actuelle, la chaîne de requête et l'URL locale canonique restent en synchronisation pendant la commutation
- feat: |API| Ajouter des paramètres de messagerie parsed côté serveur `/api/parsed_mails` et `/api/parsed_mail/:id` Ce retour `sender` / `subject` / `text` / `html` / `attachments` métadonnées directement (réutilise `commonParseMail`), donc les agents d'IA n'ont plus besoin d'un côté client MIME analyseur
- feat: |Compétence| Bundle une compétence en lecture seule `cf-temp-mail-agent-mail` (`skills/cf-temp-mail-agent-mail/`) donc des agents d'IA comme OpenClaw / Codex / Cursor peuvent consommer une boîte aux lettres avec une adresse fournie par l'utilisateur JWT + API URL de base — listes de courriels, codes de vérification des sondages, etc. — en retrait de la liste Turnstile défi nécessaire pour créer une boîte aux lettres. `npx degit dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail`
- docs: |Docteurs| Ajouter le document « Utilisation de la boîte aux lettres de l'agent de l'IA » (`guide/feature/agent-email`) couvrant les `parsed_mail` API et un retour en arrière par voie locale utilisant `mail-parser-wasm` + `postal-mime` (miroirs de la façade) lorsque les paramètres parsés ne sont pas disponibles
- docs: |Docteurs| Faire "un domaine est une condition préalable difficile" explicite en haut de `quick-start`, `worker-vars`et `email-routing` (j + fr), qui dit que Cloudflare Email Routing doit être activé par email DNS les registres fournis avant le déploiement, la règle de prise de tous doit être liée après le déploiement; Worker est déployé, et les sous-domaines n'héritent pas de l'acheminement des courriels du domaine parent — de sorte que les utilisateurs ne commencent plus à se déployer sans un domaine utilisable et finissent par ne pas pouvoir recevoir de courrier (issue #1004)
- docs: |Déploiement| Améliorer les documents pour les problèmes récents de déploiement et de mise à niveau de l'assurance-chômage : document `nodejs_compat`, la majuscule requise `DB` D1 liant, `/open_api/settings` vérification, moteur API Entrée URL, Cloudflare problèmes de sécurité `Network Error`, D1 les limites de taille et le nettoyage Cron Trigger, GitHub OAuth public e-mail exigences, la différence entre les mots de passe admin et les comptes utilisateurs, et la `enableRandomSubdomain` API flag; déplacez le menu Aide/FAQ directement après la configuration de base afin qu'il soit plus facile de trouver
- docs: |Docteurs| Documenter comment gérer le cas "adresse existe déjà" lors de la recréation d'une ancienne boîte aux lettres, et clarifier le flux de travail GitHub Actions pour les mises à jour automatiques avec les fonctions de renvoi des requêtes de backend de Page (questions #947 #654 )
- docs: |OAuth2| Document GitHub configuration de connexion par courriel privé en utilisant `https://api.github.com/user/emails` , un champ de courriel JSONPath et la portée `user:email` pour lire le courriel principal (issue #655 )

### Corrections des bugs

- fix: |Frontière| Limiter les largeurs modales de gestion des adresses et maintenir les tables d'adresses à défiler horizontalement à l'intérieur du mode pour empêcher les listes multi-adresses d'étirer la boîte de dialogue
- fix: |Frontière| Correction des paramètres de la façade bootstrap en jetant une erreur `undefined` lorsque `/open_api/settings` ne retourne pas un tableau `domains` en normalisant le champ vers un tableau vide avant de le cartographier
- fix: |Frontière| Réparer chaque API appel plantant côté client avec `Invalid character in header content ["Authorization"]` lorsque les lettres d'identification locales de stockage sont caduques (`jwt` / `auth` / `adminAuth` / `userJwt` / `access_token`) sont vides, la chaîne littérale `"undefined"`, ou contiennent une nouvelle ligne errante ou un autre caractère de contrôle (question #1000) Ajouter `safeHeaderValue` / `safeBearerHeader` les aides qui valident chaque en-tête d'auth contre RFC 7230 et omettre l'en-tête entièrement lorsqu'il est dangereux, de sorte que le travailleur retourne un 401 propre au lieu que la demande soit rejetée par axios/undici
- fix: |Frontière| Correction de l'en-tête multilingue sur mobile en gardant seulement le bouton de menu dans la barre supérieure et en déplaçant les actions de langue/version dans le tiroir pour éviter la foule horizontale ou le débordement

### Améliorations

- refactor: |Worker| Séparation `mails_api/index.ts` et `admin_api/index.ts` donc les fichiers d'index seulement les itinéraires filaires. `*_api.ts` fichiers (`mails_crud.ts` / `new_address.ts` / `parsed_mail_api.ts` / `address_api.ts` / `address_sender_api.ts` / `sendbox_api.ts` / `statistics_api.ts` / `account_settings_api.ts`). Voies et comportement inchangés

## v1.7.0

### Briser les changements

- breaking: |envoyer un courrier| `SEND_MAIL` sémantique changé d'un chemin de compatibilité vérifié-adresse-seulement à un canal d'envoi de retour normal. Si une instance se lie déjà `SEND_MAIL` et ne configure pas Resend/SMTP, destinataires extérieurs `verifiedAddressList` nous allons maintenant également être envoyé par le Cloudflare reliure après mise à niveau, modification du comportement d'exécution et routage des coûts

### Caractéristiques

- feat: |envoyer un courrier| Recommander Cloudflare `send_email` reliure comme canal d'envoi par défaut. Domaines embarqués à l'envoi d'email sans Resend/SMTP maintenant utiliser automatiquement la liaison pour envoyer à des adresses arbitraires (les travailleurs payés comprennent 3000 msgs/mois, 0,35 $/1000 $ au-delà); `verifiedAddressList` / Resend / SMTP les configurations restent entièrement compatibles (#964)

### Corrections des bugs

- fix: |Envoyer un courriel| Auto-initialisez le solde par défaut pour les adresses qui n'ont pas `address_sender` ligne encore quand `DEFAULT_SEND_BALANCE > 0`, sur les premiers paramètres d'envoi lus ou envoyés API Appeler (`ON CONFLICT DO NOTHING`). Les lignes existantes, y compris celles qui sont désactivées par admin ou éditées par admin, ne sont jamais écrasées par le chemin d'exécution, de sorte que les utilisateurs n'ont plus besoin de demander manuellement l'autorisation d'envoyer d'abord (#925 #985)
- fix: |Boîte aux lettres de l'utilisateur| Correction d'un problème dans lequel le centre d'utilisateur affiche toujours des actions de suppression et peut toujours supprimer le courrier via `/user_api/mails/:id` lorsque `ENABLE_USER_DELETE_EMAIL` est désactivé ( #978 )
- fix: |Adresse| Préfixes configurés en minuscules lors de la création d'adresses pour éviter de générer des noms de boîte aux lettres mixtes; les données existantes doivent être migrées manuellement vers les minuscules par l'utilisateur ( #930 )

### Améliorations

## v1.6.0

### Caractéristiques

- feat: |Administrateur| Ajouter **Liste blanche IP (mode strict)** aux paramètres de la liste noire IP: une fois activés, SEULEMENT les IPs avec liste blanche peuvent accéder à des API à taux limité (créer l'adresse, envoyer le courrier, envoyer le courrier externe, enregistrer l'utilisateur, vérifier le code); toutes les autres IP sont refusées (#920)
- feat: |Adresse| Réglage de l'adresse max count à `0` pour illimité ( #968 )

### Corrections des bugs

- fix: |Administrateur| Correction `D1_ERROR: LIKE or GLOB pattern too complex` le `/admin/address` et `/admin/users` lors de la recherche par adresse email complète (longueur de la requête pousse le modèle D1's limite de 50-octets). De longues requêtes retombent maintenant à `instr()` pour contourner le capuchon de longueur du modèle SIMILAIRE (#956)

### Améliorations

- docs: |Envoyer un courriel API| Clarifier les différences d'authentification entre `/api/send_mail` et `/external/api/send_mail` , ajouter "Adresse JWT" explication du concept ( #922 )
- docs: |Variables Worker| Ajouter des instructions de génération pour `JWT_SECRET` ( `openssl rand -hex 32` ) ( #932 )
- docs: |Déploiement CLI| Ajouter une explication d'utilisation pour la configuration personnalisée du domaine `routes` ( #932 )
- docs: |Admin API| Ajouter le champ `address_id` à la documentation de réponse `/admin/new_address` ( #912 )
- docs: |Administrateur| Ajouter la documentation de la fonction de tri de la liste de compte ( #918 )
- docs: |Déploiement des pages| Ajouter les instructions de mode SPA pour éviter 404 lors de la rafraîchissement ou de l'accès direct aux sous-chemins ( #813 )
- docs: |Barre latérale| Restructurer la barre latérale de documentation dans les groupes "Configuration de base", "Notifications & Intégrations", "Caractéristiques avancées", "Console d'administration"
- docs: |FAQ| Étendre significativement la FAQ avec SPA 404, envoyer le solde, SMTP_CONFIG, connexion client mail et plus (#919, #925, #839, #715, #921, #609)
- docs: |Envoi d'e-mail| Améliorer la référence de champ SMTP_CONFIG et des exemples multi-domaines, ajouter la documentation du mécanisme de balance d'envoi
- docs: |Routage du courrier électronique| Notez que les sous-domaines exigent que l'acheminement des courriels soit activé séparément; l'activer uniquement sur le domaine apex ne couvre pas les sous-domaines ( #969 )

## v1.5.0

### Caractéristiques

- feat: |Administrateur| La liste des comptes Admin prend désormais en charge le tri des colonnes (ID, nom, créé à, mis à jour, nombre de courriels, nombre d'envois), recherche réinitialise automatiquement la pagination à la page 1 ( #918 )
- feat: |Admin API| Le paramètre `/admin/new_address` retourne désormais le champ `address_id`, évitant les requêtes supplémentaires après la création de l'adresse ( #912 )
- feat: |Créer une adresse| Ajouter le commutateur `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` et un basculement du panneau d'administration pour la correspondance de sous-domaines à base de suffixe dans les API de création d'adresses; une fois activé, `foo.example.com` peut correspondre au domaine de base `example.com`
- feat: |Réponse automatique| Ajouter une prise en charge de regex pour le filtre expéditeur en utilisant la syntaxe `/pattern/` (par exemple `/@example\.com$/` ), compatible avec le préfixe
- feat: |Turnstile| Ajouter global Turnstile CAPTCHA pour tous les formulaires de connexion via `ENABLE_GLOBAL_TURNSTILE_CHECK` env var ( #767 )
- feat: |Telegram| Prise en charge de l'envoi de pièces jointes par e-mail dans Telegram push (50 Mo par limite de fichier), plusieurs pièces jointes envoyées via `sendMediaGroup` , contrôlée par `ENABLE_TG_PUSH_ATTACHMENT` env var ( #894 )
- feat: |Stockage des courriels| Prise en charge permettant le stockage des courriels compressés par gzip via la variable `ENABLE_MAIL_GZIP` ( #823 )
  - Exécutez la migration de base de données avant de l'activer : `Admin -> Quick Setup -> Database -> Migrate Database` , ou appelez `POST /admin/db_migration`
  - De nouveaux e-mails sont stockés dans `raw_blob` et lit rester compatibles avec `raw` / `raw_blob` ; compression et décompression ajouter CPU frais généraux, de sorte qu'un plan Worker payé est recommandé

### Corrections des bugs

- fix: |Réponse automatique| Correction de la réponse automatique ne déclenchant pas lorsque `source_prefix` est une chaîne vide ( #459 ), la valeur vide correspond désormais correctement à tous les expéditeurs
- fix: |OAuth2| Correction d'une défaillance de callback de connexion OAuth2 sur Android via un navigateur et d'autres navigateurs mobiles en raison de sessionPerte de stockage pendant la redirection, ajouter le retour local de stockage ( #900 )
- fix: |IMAP| Correction d'une réponse imbriquée à l'email mojibake, Gmail vide En-tête Content-Type analyse l'échec, absence d'en-tête Date et problèmes de formatage de date dépendant de la localisation

### Essais

- test: |E2E| Ajouter des tests de correspondance sous-domaine create-address couvrant le comportement exact-match par défaut, la correspondance avec l'administration et la priorité env=false durs-disable
- test: |E2E| Ajouter des tests de déclenchement E2E de réponse automatique couvrant le préfixe vide, la correspondance de préfixe, la correspondance de régex et l'état désactivé

### Docteurs

- docs: |Créer une adresse| Mettre à jour l'adresse create-address API , les variables des travailleurs et les documents sous-domaines pour clarifier la différence entre les sous-domaines explicitement spécifiés et les sous-domaines aléatoires
- docs: |API| Ajoutez une clarification entre l'adresse JWT et l'utilisateur JWT pour éviter toute confusion; réorganiser la structure du menu de documentation avec la section des points d'extrémité API dédiée ( #910 )
- docs: |Telegram| Ajouter une documentation de push par utilisateur et de push global ( #769 )
- docs: |Webhook| Ajouter des exemples de modèles webhook pour Telegram Bot , WeChat Work, Discord et d'autres plateformes push communes
- feat: |Webhook| Ajouter Telegram Bot , WeChat Work, Discord preset templates aux paramètres de webhook frontend

### Améliorations

## v1.4.0

### Caractéristiques

- feat: |Enregistrement de l'utilisateur| Ajouter la validation de regex pour l'enregistrement des utilisateurs, les administrateurs peuvent configurer les règles de validation de format d'email
- feat: |Frontière| Ajouter le bouton de menu état configurable via la variable d'environnement `STATUS_URL` pour le lien de page de surveillance de l'état
- feat: |SMTP| Ajouter la prise en charge STARTTLS pour le serveur proxy SMTP via les variables d'environnement `smtp_tls_cert` et `smtp_tls_key`
- feat: |Webhook| Ajouter la liste déroulante des modèles prédéfinis à la page de paramètres Webhook, en prenant en charge le remplissage en un clic pour Message Pusher, Bark et ntfy

### Corrections des bugs

- fix: |Telegram| Correction des utilisateurs admin incapables de voir les e-mails via Telegram MiniApp en raison de l'erreur `Auth date expired`, support mot de passe admin auth pour la visualisation des e-mails
- fix: |Admin API| Correction de `/admin/account_settings` lancer `Cannot read properties of undefined (reading 'put')` lorsque KV n'est pas configuré et `fromBlockList` vide
- fix: |Base de données| Correction de l'indice `idx_raw_mails_message_id` manquant dans `DB_INIT_QUERIES` provoquant une analyse complète de la table sur `UPDATE raw_mails ... WHERE message_id = ?` , synchroniser `schema.sql` avec le code d'initialisation, ajouter la migration v0.0.6
- fix: |Docteurs| Correction de la documentation API de l'utilisateur par courrier en utilisant `x-admin-auth` , modifiée pour corriger `x-user-token`
- fix: |Frontière| Correction du contenu de l'email texte étant illisible dans le thème sombre, améliorer les styles de mode sombre pour le courrier texte clair et le rendu Shadow DOM
- docs: |Docteurs| Ajouter la documentation Admin API pour supprimer le courriel, supprimer l'adresse, effacer la boîte de réception et effacer les éléments envoyés
- fix: |Frontière| Correction de la réponse à l'email HTML perdant le contenu original de HTML, préfèrent le message HTML au texte simple
- fix: |Sécurité| Correction de la vulnérabilité XSS dans le contenu de réponse/transmission de courrier, désinfecter HTML avec la liste blanche DOMPurify et échapper au texte clair
- fix: |API| Correction du typo dans le chemin `requset_send_mail_access` API, renommé en `request_send_mail_access`

### Essais

- test: |E2E| Ajouter l'environnement de test Dockerized E2E (Playwright + Mailpit ), exécuté avec `cd e2e && npm test`
- test: |E2E| Couverture API bilan de santé, adresse cycle de vie, SMTP envoyer, boîte de réception UI, HTML réponse et sanitisation XSS
- test: |Worker| Ajouter le paramètre d'essai `/admin/test/seed_mail`

### Améliorations

- style: |Liste des courriels| Améliorer l'affichage de l'état vide pour la boîte de réception et la boîte envoyée, afficher différents messages basés sur le nombre de courriels, ajouter des icônes sémantiques
- feat: |Administrateur| Ajouter le lien de recherche ip.im pour l'IP source dans la liste des adresses, cliquez pour afficher rapidement les informations IP
- docs: |Docteurs| Correction de l'erreur de chemin de commutation de langue i18n de VitePress, utiliser la configuration locale du double préfixe
- feat: |Proxy IMAP| Refactor IMAP server in separate modules (HTTP client, boîte aux lettres, message), utiliser `deferToThread` pour async HTTP pour éviter de bloquer le réacteur Twisted, utiliser le moteur `id` comme UID stable, ajouter STARTTLS support, LRU message cache, gestion des drapeaux locaux de session, support de commande RECHERCHE, JWT credential et address+password dual login methods, et suite de test complète
- fix: |Proxy IMAP| Correction du filtrage `getHeaders()` et du plantage `store()`
- fix: |Analyseur de courriels| Correction de `parse_email.py` en utilisant un attribut privé `_payload` causant des erreurs d'encodage, utiliser `get_payload(decode=True)` pour le décodage du corps de l'email

## v1.3.0

### Caractéristiques

- feat: |OAuth2| Ajouter une prise en charge de la transformation de format de courriel pour OAuth2 , permettant la conversion de format de courriel basé sur regex à partir de fournisseurs de connexion tiers (par exemple, transformer `user@domain` en `user@custom.domain` )
- feat: |OAuth2| Ajout de la prise en charge des icônes SVG pour les fournisseurs OAuth2, les administrateurs peuvent configurer des icônes personnalisées pour les boutons de connexion, des icônes prédéfinies pour les modèles GitHub , Linux Do, Authentik
- feat: |Envoyer un courriel| onglet Sendmail automatique, onglet sendbox et bouton réponse lorsque l'envoi de courrier n'est pas configuré

### Corrections des bugs

- fix: |Adresse de l'utilisateur| Correction de l'erreur de vérification de la limite de nombre d'adresses lorsque la création anonyme est désactivée pour les utilisateurs connectés, ajouter la fonction publique `isAddressCountLimitReached` pour unifier la logique de limite de nombre d'adresses

### Améliorations

- refactor: |Refactoration du code| Extraire la vérification de la limite de nombre d'adresses en tant que fonction publique pour améliorer la réutilisabilité du code
- perf: |Rendement| Modifier la mise à jour de l'activité de l'adresse dans les requêtes GET à l'exécution async en utilisant `waitUntil` , réponse non-bloquante

## v1.2.1

### Corrections des bugs

- fix: |Tâches programmées| Correction de l'erreur de nettoyage des tâches programmée `e.get is not a function` , utiliser la chaîne optionnelle pour un accès sûr aux méthodes contextuelles

### Améliorations

- style: |Extraction d'IA| Utilisez la couleur bleu plus doux (#A8C7FA) pour l'information d'extraction d'IA en mode sombre pour réduire la pression oculaire

## v1.2.0

### Briser les changements

- Ajouter le champ `source_meta`, besoin d'exécuter `db/2025-12-27-source-meta.sql` pour mettre à jour la base de données ou cliquez sur le bouton mise à jour de la base de données sur la page de maintenance d'administration

### Caractéristiques

- feat: |Administrateur| Ajouter une page de compte admin, afficher la méthode de connexion actuelle et la déconnexion de support (connexion de mot de passe seulement)
- fix: |GitHub Actions| Le nom de l'image du contenant doit être en minuscules
- feat: |Transmission des courriels| Ajouter le renvoi d'adresse source, filtrer par l'adresse de l'expéditeur, entièrement compatible avec l'arrière
- feat: |Adresse Source| Ajouter la fonction de suivi de source d'adresse, enregistrer la source de création d'adresses (enregistrements Web IP, Telegram enregistre l'ID utilisateur, panneau Admin marqué)
- feat: |Filtrage par courriel| Supprimer le paramètre mot-clé du moteur de recherche, passer au filtrage frontend des courriels de page en cours, optimiser les performances de la requête
- feat: |Frontière| Unifier le changement d'adresse dans un composant déroulant, prendre en charge le changement en mode simple, ajouter l'entrée de gestion d'adresse sur la page d'accueil
- feat: |Base de données| Ajouter un index pour le champ `message_id` pour optimiser les opérations de mise à jour de courriel, besoin d'exécuter `db/2025-12-15-message-id-index.sql` pour mettre à jour la base de données
- feat: |Administrateur| Ajouter la fonction de nettoyage personnalisée SQL à la page de maintenance, prendre en charge l'exécution des tâches programmées des instructions de nettoyage personnalisées
- feat: |i18n| Les messages d'erreur Backend API prennent désormais pleinement en charge l'internationalisation chinoise et anglaise
- feat: |Telegram| Bot prend en charge la commutation chinois/anglais, ajouter la commande `/lang` pour définir la préférence de langue

## v1.1.0

- feat: |Extraction d'IA| Ajouter la fonction de reconnaissance des courriels AI, utiliser Cloudflare Workers AI pour extraire automatiquement les codes de vérification, les liens d'authentification, les liens de service et autres informations importantes des courriels
  - Assistance extraction prioritaire: codes de vérification > liens d'authentification > liens de service > liens d'abonnement > autres liens
  - Admin peut configurer la liste blanche d'adresse (supporte les wildcards, par exemple `*@example.com` )
  - Liste de façade et pages de détails afficher les résultats d'extraction
  - Nécessité de configurer la variable d'environnement `ENABLE_AI_EMAIL_EXTRACT` et la liaison AI
  - Nécessité d'exécuter SQL dans le fichier `db/2025-12-06-metadata.sql` pour mettre à jour la base de données `D1` ou cliquer sur le bouton de mise à jour de la base de données sur la page de maintenance de l'administrateur
- feat: |Administrateur| Ajouter une fonctionnalité pour nettoyer les adresses avec des boîtes aux lettres vides plus de n jours sur la page de maintenance
- Correction : Correction de la fonction de mot de passe d'authentification personnalisée (erreur de nom de propriété et/open_api bloquée)

## v1.0.7

- feat: |Administrateur| Ajouter la fonction de liste noire IP pour limiter l'accès à haute fréquence API
- feat: |Administrateur| Ajouter la fonction de liste noire de l'organisation ASN, prendre en charge les requêtes de filtrage basées sur le nom de l'organisation ASN (supporte la correspondance de texte et le regex)
- feat: |Administrateur| Ajouter la fonction de liste noire des empreintes digitales du navigateur, prendre en charge les demandes de filtrage basées sur les empreintes digitales du navigateur (supporte l'appariement exact et le régex)

## v1.0.6

- feat: |DB| Mettre à jour le schéma db ajouter l'index
- feat: |Adresse Mot de passe| Ajouter une fonction de connexion par mot de passe d'adresse, activée via la configuration `ENABLE_ADDRESS_PASSWORD`, doit exécuter SQL dans le fichier `db/2025-09-23-patch.sql` pour mettre à jour la base de données `D1`
- fix: |GitHub Actions| Correction de la configuration du mode de débogage, n'activer le mode de débogage que lorsque DEBUG_MODE est 'true'
- feat: |Administrateur| La page de gestion de compte ajoute des opérations de lots multi-sélections (effacement du lot, boîte de réception claire du lot, boîte de réception claire du lot)
- feat: |Administrateur| La page de maintenance ajoute des fonctionnalités pour nettoyer les adresses utilisateur non liées
- proper: Support de configuration de différentes limites de quantité d'adresse liées pour différents rôles, configurable dans la page d'administration

## v1.0.5

- property: Ajouter la configuration `DISABLE_CUSTOM_ADDRESS_NAME`: désactiver la fonctionnalité de nom d'adresse email personnalisée
- feat: Ajouter la configuration `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST`: prioriser le premier domaine lors de la création d'adresses
- feat: |Prestations de chômage| Ajouter un bouton pour entrer en mode minimaliste sur la page d'accueil
- feat: |Webhook| Ajouter la fonction de commutateur de liste blanche, prendre en charge le contrôle d'accès flexible

## v1.0.4

- feat: |Prestations de chômage| Optimiser la page d'accueil en mode minimaliste, ajouter toutes les fonctionnalités de page de courriels (supprimer/télécharger/attachments/...), commutable dans `Appearance`
- feat: la page de paramètres de compte Admin ajoute la configuration `Email Forwarding Rules`
- feat: la page de paramètres de compte Admin ajoute la configuration `Reject Unknown Address Emails`
- feat: La page de messagerie ajoute des boutons précédents/suivants

## v1.0.3

- Correction : Correction du problème de déploiement des actions github
- feat: telegram /new lorsque le domaine n'est pas spécifié, utilisez l'adresse aléatoire

## v1.0.2

- Correction : Correction du problème de défaillance de la connexion oauth2

## v1.0.1

- feat: |Prestations de chômage| Ajouter la page d'accueil en mode minimaliste, commutable en `Appearance`
- Correction : Correction du rôle de connexion oauth2 par défaut ne prenant pas effet problème

## v1.0.0

- fix: |Prestations de chômage| Correction de l'affichage de la boîte de réception de l'utilisateur, lorsque l'adresse n'est pas sélectionnée, requête mot-clé ne fonctionne pas
- Correction: Correction tâche de nettoyage automatique, temps 0 ne prenant pas effet problème
- feature: Cleanup ajoute nettoyage des adresses créées il y a n jours, nettoyage des adresses inactives pendant n jours
- fix: |Proxy IMAP| Correction du serveur proxy IMAP incapable de voir un nouveau problème d'emails

## v0.10.0

- proper: Prise en charge Affichage de la boîte de réception, interface `/user_api/mails`, prise en charge de `address` et de `keyword` filtrage
- Correction : Correction de la récupération de jeton de connexion Oauth2, certains Oauth2 nécessitent un problème de paramètre `redirect_uri`
- feat: Lorsque l'utilisateur accède à la page Web, si `user token` expire dans les 7 jours, rafraîchissement automatique
- feat: Ajouter la fonctionnalité db d'initialisation au portail d'administration
- feat: Ajouter une variable `ALWAYS_SHOW_ANNOUNCEMENT` pour configurer s'il faut toujours afficher les annonces

## v0.9.1

- feat: |Prestations de chômage| Soutenir les annonces google
- feat: |Prestations de chômage| Utiliser les DOM ombres pour prévenir la pollution de style
- feat: |Prestations de chômage| Prise en charge du paramètre URL jwt auto-connection à la boîte aux lettres, le paramètre jwt remplace le navigateur jwt
- fix: |Nettoyage| Correction des courriels de nettoyage lorsque le temps de nettoyage dépasse 30 jours bug d'erreur
- feat: Admin page de gestion utilisateur: ajouter l'adresse utilisateur fonction de visualisation
- feat: | S3 Pièces jointes| Ajout de la fonction de suppression des pièces jointes S3
- feat: | Admin API| Ajouter admin lier l'utilisateur et l'adresse api
- feat: | Oauth2 | Quand Oauth2 obtient des informations utilisateur, supporte les expressions `JSONPATH`

## v0.9.0

- feat: | Worker | Soutenir la multi-langue
- feat: | Worker | Configuration `NO_LIMIT_SEND_ROLE` prend en charge plusieurs rôles, virgule séparée
- feat: | Actions | Ajouter `worker-with-wasm-mail-parser.zip` dans la construction pour soutenir le déploiement de l'interface utilisateur avec le travailleur `wasm`

## v0.8.7

- fix: |Prestations de chômage| Correction du problème d'affichage de la date de l'appareil mobile
- feat: |Worker| Assistance pour l'envoi d'e-mails via `SMTP`, en utilisant [zou-yu/travailleur-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

## v0.8.6

- feat: |Prestations de chômage| Les annonces support html format
- feat: |Prestations de chômage| `COPYRIGHT` supporte le format html
- feat: |Doc.| Optimiser la documentation de déploiement, ajouter `Github Actions Deployment Documentation` , ajouter `Worker Variable Description`

## v0.8.5

- feat: |travailleur du courrier parser Wasm| Correction de l'avertissement de paramètres `deprecated` lors de l'appel à la fonction `initSync`
- prouesse : les en-têtes rpc convertissent & typo ( #559 )
- correctif : page de messagerie par télégramme utilise iframe show email ( #561 )
- feat: |Worker| Ajouter `REMOVE_ALL_ATTACHMENT` et `REMOVE_EXCEED_SIZE_ATTACHMENT` pour supprimer les pièces jointes, en raison de l'analyse des courriels, certaines informations seront perdues, comme les images.

## v0.8.4

- fix: |Prestations de chômage| Correction portail admin supprimer l'appel erreur api quand aucun e-mail destinataire
- feat: |Telegram Bot| Ajoute la commande d'identification d'adresse invalide pour le nettoyage du robot télégramme
- feat: Ajouter la configuration du travailleur `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` pour désactiver la création anonyme d'emails utilisateurs, permettant uniquement aux utilisateurs connectés de créer des adresses e-mail
- feat: Ajouter la configuration des travailleurs `ENABLE_ANOTHER_WORKER` et `ANOTHER_WORKER_LIST` , pour appeler d'autres interfaces rpc worker ( #547 )
- feat: |Prestations de chômage| Configuration de rafraîchissement automatique enregistrée dans le navigateur, intervalle de rafraîchissement configurable
- prouesse: La détection de pourriel ajoute une liste de contrôle quand existe la configuration `JUNK_MAIL_CHECK_LIST`
- feat: | Worker | Ajouter la classe `ParsedEmailContext` pour la mise en cache du contenu de l'email analysé, réduire les temps d'analyse
- feat: |Action Github| Le déploiement de Worker ajoute le logage de sortie de `DEBUG_MODE`, la configuration de `BACKEND_USE_MAIL_WASM_PARSER` pour l'utilisation des e-mails wasm

## v0.8.3

- feat: |Action Github| Ajouter une fonction de mise à jour et de déploiement automatique
- feat: |Prestations de chômage| Paramètres d'utilisateur Admin, suppression de configuration oauth2
- proue: Ajouter la liste des must-pass de détection de spam configuration `JUNK_MAIL_FORCE_PASS_LIST`

## v0.8.2

- fix: |Doc.| Correction de certaines erreurs de documentation
- fix: |Action Github| Correction du problème d'erreur de la branche de déploiement frontend
- feat: Admin envoyer une fonctionnalité d'email
- feat: Admin backend, page de configuration de compte ajoute illimité envoyer la liste des adresses e-mail

## v0.8.1

- feat: |Doc.| Mettre à jour la documentation d'installation de l'interface utilisateur
- feat: |Prestations de chômage| Cacher l'identifiant de compte boîte aux lettres aux utilisateurs
- feat: |Prestations de chômage| Ajouter le bouton `Forward` à la page de détail de l'email

## v0.8.0

- feat: |Prestations de chômage| La génération d'adresses aléatoires ne dépasse pas la longueur maximale
- feat: |Prestations de chômage| Affichage de l'heure du courriel dans le fuseau horaire du navigateur, peut passer à l'affichage de l'heure UTC dans les paramètres
- property: Support de transfert de courriels à d'autres utilisateurs

## v0.7.6

### Briser les changements

Le travailleur de déploiement de l'interface utilisateur doit cliquer sur Paramètres -> Durée, modifier les drapeaux de compatibilité, ajouter `nodejs_compat`

![temps de travail](../../vitepress-docs/docs/public/ui_install/worker-runtime.png)

### Changements

- prouesse: Supportez l'info de préréglage du robot pour réduire la latence de callback télégramme ( #441 )
- feat: Ajouter télégramme mini application build archive
- feat: Ajouter si pour activer le pourriel vérifier la configuration `ENABLE_CHECK_JUNK_MAIL`

## v0.7.5

- Correction : Correction de la validation `name`

## v0.7.4

- proper: la page de liste de l'interface utilisateur ajoute une largeur minimale
- Correction : Correction de la validation `name`
- Correction: Correction de la configuration `DEFAULT_DOMAINS` vide ne prenant pas effet problème

## v0.7.3

- feat: Worker ajoute `ADDRESS_CHECK_REGEX` , nom d'adresse regex, seulement pour la vérification, la correspondance passera la vérification
- Correction : UI Correction du désalignement de l'icône active de l'onglet page de connexion
- Correction : UI Correction de la page d'administration rafraîchissement popup mot de passe en entrée problème
- prouesse : soutien `OAuth2` login, vous pouvez vous connecter via `Github` `Authentik` et d'autres tiers, voir détails [OAuth2 Connexion de tiers](https://temp-mail-docs.awsl.uk/en/guide/feature/user-oauth2.html)

## v0.7.2

### Briser les changements

La structure `webhook` ajoute le champ `enabled`, les configurations existantes doivent être réactivées et sauvegardées sur la page.

### Changements

- Correction: Worker ajoute la configuration `NO_LIMIT_SEND_ROLE`, problème de défaillance de chargement
- Un exploit : Worker ajoute `# ADDRESS_REGEX = "[^a-z.0-9]"` configuration, regex pour remplacer les symboles illégaux, si non défini, par défaut à [^a-z0-9], utiliser avec prudence, certains symboles peuvent causer des problèmes de réception
- feat: Worker optimise la logique webhook, prend en charge la configuration de l'administration du webhook mondial, ajoute l'exemple d'intégration `message pusher`

## v0.7.1

- Correction : Correction du problème de défaillance du chargement des rôles de l'utilisateur
- feat: Paramètres de compte Admin ajoute l'adresse email source configuration de la liste noire

## v0.7.0

### Briser les changements

Changements DB: Ajouter une table `passkey` utilisateur, besoin d'exécuter `db/2024-08-10-patch.sql` pour mettre à jour la base de données `D1`

### Changements

- Docs : Mettre à jour new-address-api.md ( #360 )
- feat: Worker ajoute la configuration `ADMIN_USER_ROLE`, pour configurer le rôle de l'utilisateur administrateur, les utilisateurs avec ce rôle peuvent accéder à la page de gestion de l'administrateur ( #363 )
- proper: Worker ajoute la configuration `DISABLE_SHOW_GITHUB`, pour configurer s'il faut afficher le lien github
- feat: Worker ajoute la configuration `NO_LIMIT_SEND_ROLE`, pour configurer les rôles qui peuvent envoyer des emails illimités
- feat: L'utilisateur ajoute la méthode de connexion `passkey`, pour la connexion utilisateur, aucun mot de passe requis
- feat: Worker ajoute la configuration de `DISABLE_ADMIN_PASSWORD_CHECK`, pour configurer s'il faut désactiver la vérification de mot de passe de console d'administration, si votre site n'est accessible qu'en privé, vous pouvez désactiver la vérification

## v0.6.1

- pages github actions & & fixer les emails de nettoyage jours 0 ne prenant pas effet par @tqjason ( #355 )
- Correction : le serveur proxy imap ne prend pas en charge le mot de passe par @dreamhunter2333 ( #356 )
- worker ajoute la configuration `ANNOUNCEMENT`, pour configurer l'annonce info par @dreamhunter2333 ( #357 )
- Correction : le bot télégramme crée de nouvelles adresses par défaut pour le premier domaine par @dreamhunter2333 ( #358 )

## v0.6.0

### Briser les changements

Changements DB : Ajouter une table de rôle utilisateur, besoin d'exécuter `db/2024-07-14-patch.sql` pour mettre à jour la base de données `D1`

### Changements

Worker le fichier de configuration ajoute `DEFAULT_DOMAINS`, `USER_ROLES`, `USER_DEFAULT_ROLE`, voir documentation [configuration des travailleurs](https://temp-mail-docs.awsl.uk/en/guide/cli/worker.html)

- Supprimer le code `apiV1` associé et les tables de base de données connexes
- Mettre à jour `admin/statistics` api, ajouter des informations statistiques utilisateur
- Mettre à jour les règles d'adresse, ne permettre que les nombres de minuscules+, pour le traitement des adresses historiques `lowercase` sera effectué lors de la requête des courriels
- Ajouter une fonction de rôle utilisateur, `admin` peut définir des rôles utilisateur (actuellement peut configurer le domaine et le préfixe pour chaque rôle)
- Optimisation de la recherche de page Admin, saisie de la recherche automatique de clé, saisie du contenu paré automatiquement

## v0.5.4

- Cliquez sur logo 5 fois pour saisir la page admin
- Correction 401 ne peut pas rediriger vers la page de connexion (authentification de l'admin et du site)

## v0.5.3

- Correction de certains bogues dans le serveur proxy smtp imap
- Améliorer la fonctionnalité utilisateur/admin supprimer boîte de réception/boîte de sortie
- Admin peut supprimer les enregistrements d'autorisation d'envoi
- Ajouter le pseudonyme chinois `DOMAIN_LABELS` [la documentation](https://temp-mail-docs.awsl.uk/en/guide/cli/worker.html)
- Supprimer le code associé à `mail channels`
- actions github ajoute la variable `FRONTEND_BRANCH` pour spécifier la branche de déploiement ( #324 )

## v0.5.1

- Ajouter `mail-parser-wasm-worker` pour l'analyse de courrier électronique des travailleurs, [la documentation](https://temp-mail-docs.awsl.uk/en/guide/feature/mail_parser_wasm_worker.html)
- Ajouter la configuration de validation de la longueur de l'e-mail utilisateur `MIN_ADDRESS_LEN` et `MAX_ADDRESS_LEN`
- Correction du problème `pages function` sans renvoi de `telegram` api

## v0.5.0

- UI: Ajouter un cache local pour la gestion des adresses
- travailleur: Ajouter `FORWARD_ADDRESS_LIST` adresse globale de transfert de courriel (équivalent à `catch all` )
- UI: Multi-langue utilise le routage pour la commutation
- Ajoute des pièces jointes à la fonction S3
- UI: Ajouter la liste de courriels reçus `batch delete` et `batch download`

## v0.4.6

- Worker fichier de configuration ajoute `TITLE = "Custom Title"` , peut personnaliser le titre du site Web
- Correction KV non lié incapable de supprimer la question d'adresse

## v0.4.5

- Charge paresseuse de l'UI
- télégramme bot ajoute la fonction de push globale de l'utilisateur (utilisateurs administratifs)
- Ajouter une prise en charge pour l'envoi d'e-mails par l'utilisateur de cloudflare
- Ajouter en utilisant `resend` pour envoyer des courriels, `resend` fournit http et smtp api, plus facile à utiliser, documentation: https://temp-mail-docs.awsl.uk/en/guide/config-send-mail.html

## v0.4.4

- Ajouter une mini application télégramme
- Télégramme bot ajoute des commandes `unbind` , `delete`
- Correction du problème de texte multiligne de webhook

## v0.4.3

### Briser les changements

Le fichier de configuration `main = "src/worker.js"` a été modifié pour `main = "src/worker.ts"`

### Changements

- Configuration de la liste blanche `telegram bot`
- `ENABLE_WEBHOOK` ajouter webhook
- UI: page d'administration utilise des onglets à deux niveaux
- UI: peut directement changer d'adresse sur la page d'accueil après la connexion
- UI: Outbox utilise également l'affichage divisé (similaire à la boîte de réception)
- `SMTP IMAP Proxy` ajouter la vue de la boîte de sortie

* exploit: télégramme bot TelegramSettings && webhook par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/244
* Correction build par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/245
* prouesse: changements d'interface utilisateur par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/247
* property: SMTP IMAP Proxy: ajouter sendbox && UI: sendbox utiliser la vue partagée par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/248

## v0.4.2

- Correction de certains bogues dans le serveur proxy smtp imap
- Correction des erreurs de texte de l'interface utilisateur, l'interface ajoute le numéro de version
- Ajouter la documentation de télégramme bot https://temp-mail-docs.awsl.uk/en/guide/feature/telegram.html

* Correction : serveur imap par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/227
* Correction: Maintenance mauvaise étiquette par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/229
* feat: ajouter une version pour frontend && backend par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/230
* feat: ajouter des fonctions de page proxy pour accélérer la réponse par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/234
* feat: ajouter à propos de la page par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/235
* feat: supprimer mailV1Alert & && fix mobile showSideMargin par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/236
* exploit: télégramme bot par @dreamhunter2333 en https://github.com/dreamhunter2333/cloudflare_temp_email/pull/238
* correctif: supprimer l'adresse de nettoyage en raison de beaucoup de table doit être propre par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/240
* exploit: docs: Telegram Bot par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/241
* Correction : smtp_proxy : ne peut pas décoder 8bit && tg bot nouvelle adresse aléatoire par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/242
* correctif: smtp_proxy: mise à jour level imap4.NoSuchMailbox par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/243

### v0.4.1

- Nom d'utilisateur limité à 30 caractères maximum
- Correction du bogue `/external/api/send_mail` non retourné ( #222 )
- Ajouter le service `IMAP proxy`, prendre en charge les courriels de consultation `IMAP`
- Interface UI ajoute l'affichage du numéro de version

* feat: utilisez la fonction commune handleListQuery lorsque requête par page par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/220
* Correction : typos par @lwd-temp dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221
* Correction : nom max 30 && /external/api/send_mail non retourné résultat par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/222
* Correction : smtp_proxy_server décoder le support du jeu de caractères par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/223
* feat: ajouter un serveur proxy imap par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/225
* exploit: UI montrer la version par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/226

### Nouveaux contributeurs

* @lwd-temp a fait sa première contribution dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221

## v0.4.0

### Changements à la DB/Modifications à la baisse

Ajout de tableaux liés à l'utilisateur pour le stockage des informations de l'utilisateur

- `db/2024-05-08-patch.sql`

### configuration des modifications

Activer la vérification de l'enregistrement des utilisateurs nécessite `KV`

```toml
# kv config for send email verification code
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"
```

### changements de fonction

- Ajouter la fonction d'inscription des utilisateurs, peut lier les adresses e-mail, obtenir automatiquement les identifiants de JWT après l'avoir lié
- Ajouter l'affichage texte par défaut pour les courriels, le texte et le bouton de mode d'affichage de messagerie HTML
- Correction `BUG` les noms de courriels générés au hasard sont invalides #211
- La page de messagerie `admin` supporte la recherche de contenu de courriel #210
- Correction du bogue où les courriels n'ont pas été supprimés lors de la suppression des adresses #213
- UI ajoute la configuration de position de l'onglet global, la configuration de marge latérale

* proue: mettre à jour les docs par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/204
* prouesse: ajouter Deploy au bouton Cloudflare Workers par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/205
* exploit: ajouter Deploy à Cloudflare Workers docs par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/206
* feat: ajouter UserConnexion par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/209
* feat: recherche d'administrateur boîte aux lettres & & fix generateName multi dot & & user jwt exp in 30 days && UI globalTabplacement && useSideMargin by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/214
* feat: UI check openSettings in Login page by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/215
* prouesse: UI déplacer AdminContact vers commun par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/217
* exploit: docs par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/218

## v0.3.3

- Correction de l'erreur de suppression d'Admin
- UI: Répondre au bouton e-mail, citer le texte original de l'e-mail #186
- Ajouter envoyer une adresse email liste noire
- Ajouter la configuration `CF Turnstile` CAPTCHA
- Ajouter `/external/api/send_mail` envoyer un email api, utiliser la vérification du corps #194

## v0.3.2

## Ce qui est changé

- UI: Ajouter un bouton de réponse email
- Ajouter la fonction de nettoyage programmé, configurable dans la page d'administration (nécessite d'activer les tâches programmées dans le fichier de configuration)
- Correction de suppression de compte aucun problème de réponse

* exploit: UI: MailBox ajouter le bouton réponse par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/187
* feat: ajouter cron auto nettoyage par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/189
* Correction: supprimer le compte par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/190

## v0.3.1

### Changements à la DB

Ajout de la table `settings` pour stocker les informations générales de configuration

- `db/2024-05-01-patch.sql`

### Changements

- `ENABLE_USER_CREATE_EMAIL` si pour permettre aux utilisateurs de créer des courriels
- Permettre à admin de créer des emails sans préfixe
- Ajouter `SMTP proxy server` , soutenir l'envoi d'e-mails par SMTP
- Correction de certains cas où les navigateurs ne peuvent pas charger `wasm` utiliser js pour analyser les courriels
- Footer ajoute `COPYRIGHT`
- L'interface utilisateur permet aux utilisateurs de changer de mode d'affichage des courriels `v-html` / `iframe`
- Ajouter la page de configuration du compte `admin`, prendre en charge la configuration du nom d'enregistrement des utilisateurs liste noire

* feat: support admin create add & & & & add ENABLE_USER_CREATE_EMAIL co... par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/175
* feat: ajouter le serveur proxy SMTP par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/177
* Correction : cf ui var est chaîne de caractères par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/178
* Correction : boîte aux lettres UI 100vh à 80vh par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/179
* Correction: smtp_proxy_server hostname & && ajouter une image de docker pour linux/arm64 par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/180
* Correction: certains navigateurs ne prennent pas en charge wasm par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/182
* exploit: ajouter COPYRIGHT par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/183
* feat: UI: ajouter la page utilisateur: useIframeShowMail && boîte aux lettresSplitSize par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/184
* feat: ajouter address_block_list pour une nouvelle adresse par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/185

## v0.3.0

### Briser les changements

Le préfixe de la table `address` va migrer de code en db, veuillez remplacer `tmp` dans le sql ci-dessous par votre préfixe, puis exécuter.
Si vos données sont importantes, veuillez d'abord sauvegarder votre base de données.

**Note: Remplacer le préfixe**

```sql
update
    address
set
    name = 'tmp' || name;
```

### Changements

- Migrer le préfixe de la table `address` du code vers db
- La page de compte `admin` ajoute le nombre de courriels envoyés/réceptifs
- Par défaut, la page d'outbox `admin` affiche tous les
- `admin` envoyer la page de permission supporte la recherche par adresse
- La page de messagerie `admin` utilise l'interface utilisateur de vue partagée

* exploit: supprimer la logique PREFIX en db par @dreamhunter2333 en https://github.com/dreamhunter2333/cloudflare_temp_email/pull/171
* feat: admin page add account mail count && sendbox par défaut all && sen... par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/172
* proper: tous les messages utilisent le composant MailBox par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/173

**Boîte de changement complète**: https://github.com/dreamhunter2333/cloudflare_temp_email/compare/0.2.10...v0.3.0

## v0.2.10

- `ENABLE_USER_DELETE_EMAIL` si pour permettre aux utilisateurs de supprimer compte et courriels
- `ENABLE_AUTO_REPLY` pour activer ou non la réponse automatique
- fetchAddressError amélioration rapide
- La mise à jour automatique affiche le compte à rebours

* prou: mise à jour des docs par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/165
* feat: ajouter ENABLE_USER_DELETE_EMAIL && ENABLE_AUTO_REPLY && modifier fetchAdresseError i18n && UI: afficher automatiquementRefreshInterval par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/169

## v0.2.9

- Ajouter un éditeur de texte riche
- Les informations de contact Admin, ne seront pas affichées si elles ne sont pas configurées, peuvent configurer n'importe quelle chaîne `ADMIN_CONTACT = "xx@xx.xxx"`
- Par défaut, envoyer le solde de l'e-mail, s'il n'est pas défini, sera 0 `DEFAULT_SEND_BALANCE = 1`

## v0.2.8

- Permettre aux utilisateurs de supprimer les courriels
- Admin avise l'utilisateur par e-mail lors de la modification des permissions d'envoi
- Envoyer les permissions par défaut à 1
- Ajouter une limite de taux RATE_LIMITER pour envoyer des courriels et créer de nouvelles adresses
- Quelques corrections de bugs

- feat: permettre à l'utilisateur de supprimer le courrier & & & notification lors de l'envoi de l'accès modifié par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/132
- feat: request_send_mail_access par défaut 1 balance par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/143
- Correction : RATE_LIMITER n'appelle pas jwt par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/146
- Correction : supprimer_adresse ne pas supprimer address_sender par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/153
- Correction: send_balance ne pas mettre à jour quand cliquez sur sendmail par @dreamhunter2333 dans https://github.com/dreamhunter2333/cloudflare_temp_email/pull/155

## v0.2.7

- Ajout de la documentation d'installation de l'interface utilisateur
- Support de l'email DKIM
- Configuration de limitation de vitesse pour `/api/new_address`

## v0.2.6

- Ajout de la page de la requête d'administration
- Ajouter une page de nettoyage des données administratives

## 2024-04-12 v0.2.5

- Support envoyer un courriel

Changements à la DB :

- `db/2024-04-12-patch.sql`

## 2024-04-10 v0.2.0

### Briser les changements

- supprimer la configuration `ENABLE_ATTACHMENT`
- utiliser rust wasm pour analyser l'email en frontend
- api déprécié déplacé vers `/api/v1`

### Parseur de courrier de rouille

En raison de certains problèmes avec la bibliothèque d'analyse de courriel de nodejs, cette version passe à l'utilisation de rouille wasm pour appeler la bibliothèque d'analyse de courrier de rouille.

- Vitesse plus rapide, bonne prise en charge des pièces jointes, peut afficher des images de pièces jointes de courriels
- Parsing prend en charge plus de spécifications Rfc

### Variations de la DB

La table `mails` sera supprimée, et le texte `raw` du nouveau `mail` sera directement stocké dans la table `raw_mails`

## Étape de mise à niveau

```bash
git checkout v0.2.0
cd worker
wrangler d1 execute dev  --file=../db/2024-04-09-patch.sql --remote
pnpm run deploy
cd ../frontend
pnpm run deploy
```

Note: Pour les messages historiques, utilisez la page Web Déployer Nouveau pour afficher les anciennes données.

```bash
git checkout feature/backup
cd frontend
# Create a new pages for accessing old data
pnpm run deploy --project-name temp-email-v1
```

## 2024-04-09 v0.0.0

libération v0.0.0

## 2024-04-03

Variations de la DB

- `db/2024-04-03-patch.sql`

Changements :

- ajouter un compte supprimer
- ajouter une recherche dans le panneau d'administration

## 2024-01-13

Variations de la DB

- `db/2024-01-13-patch.sql`
