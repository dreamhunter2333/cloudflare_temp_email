# Boîte aux lettres {#mailbox-walkthrough}

## Lire et trouver le courriel {#read-and-find-mail}

- Ouvrez **Boîte aux lettres → Boîte de réception** et sélectionnez un message.
- L'expéditeur, le sujet et l'aperçu aident à distinguer les messages similaires.
- La boîte de recherche filtre la page actuelle.
- Utilisez la pagination pour les anciens courriels, activez la réactualisation automatique pour les messages entrants ou sélectionnez plusieurs messages pour les actions par lots.
- Lorsque le suivi de la lecture est activé, le menu message vous permet de marquer le courrier en lisant ou en ne lisant pas.

[![Liste des boîtes de réception, des messages sélectionnés et des commandes de lecture](/screenshots/inbox-en.webp)](/screenshots/inbox-en.webp)

- Ouvrir **Plus** pour voir les actions de message disponibles.
- Lorsque activé, **Résumer** produit un résumé et **Traduire** traduit le message en place.
- Utilisation **Afficher l'original** pour revenir à la source.
- L'extraction automatique des codes et des liens est configurée séparément.

[Extraction, synthèse et traduction d'IA](./ai-extract)

## Notifications de nouveaux messages {#web-push}

L’autorisation est demandée uniquement lors de l’activation dans les réglages de la boîte en HTTPS. Sous iOS/iPadOS 16.4 ou version ultérieure, ajoutez le site à l’écran d’accueil et ouvrez-le depuis cet écran. Seul le dernier appareil activé par boîte reçoit les alertes. L’objet, l’expéditeur et le code extrait ou un aperçu peuvent apparaître sur l’écran verrouillé. Touchez la notification pour ouvrir le message. Les alertes non reçues expirent après une heure.

Mettez D1 à niveau vers `v0.0.13`. Générez les clés avec `npx web-push generate-vapid-keys` et enregistrez la clé privée avec `wrangler secret put VAPID_PRIVATE_KEY`. `ENABLE_WEB_PUSH=true` · `VAPID_PUBLIC_KEY` · `VAPID_SUBJECT=mailto:admin@example.com`

La liaison dure au maximum 180 jours, dans la limite de validité de la boîte et de l’abonnement du navigateur. Elle se renouvelle lors d’une visite dans les 30 derniers jours. La désactivation ne touche pas les autres boîtes.

## Composez, répondez et avancez {#compose-reply-and-forward}

- Avant la mise à jour, copiez les brouillons que vous souhaitez conserver. Les versions précédentes n’indiquaient pas à quelle boîte ils appartenaient, ce qui empêche de les restaurer automatiquement en toute sécurité.
- Utilisation **Envoyer un courriel** pour choisir l'expéditeur, entrez le destinataire et le sujet, puis écrivez en texte clair ou HTML.
- Ouvrez **Modèles**, saisissez un nom et sélectionnez **Enregistrer le modèle**. Réutilisez le même nom pour mettre à jour un modèle. Son application conserve l’expéditeur et le destinataire.
  - Les opérations sur les modèles nécessitent une vérification des droits en ligne. Si l’envoi est désactivé sur tout le site, supprimez les modèles dans les paramètres de la boîte ou sur sa ligne dans le centre utilisateur.
  - L’objet, le message et le format sont enregistrés uniquement dans ce navigateur, séparément pour chaque boîte mail. Une boîte recréée à la même adresse ne reprend pas les anciens modèles. Les modèles de la console d’administration sont distincts.
  - Si le modèle change dans un autre onglet pendant la confirmation d’un remplacement ou d’une suppression, vérifiez la liste mise à jour et réessayez.
  - Les copies locales restent après la déconnexion ou la suppression de la boîte sur le serveur. Utilisez **Supprimer le modèle** pour en retirer une. Effacer les données de ce site dans le navigateur supprime tous les modèles, y compris ceux des boîtes supprimées, ainsi que les autres données locales du site.
- Utilisation **Réponse** ou **Avancer** dans le lecteur pour commencer par le message sélectionné.
- Vérifier **Envoyé** après l'envoi.
- Le site a besoin d'une méthode d'envoi configurée et la boîte aux lettres a besoin d'un accès d'envoi.

[Envoi de la configuration](../config-send-mail) · [Envoi API](./send-mail-api)

[![Composez le formulaire montrant l'expéditeur, les crédits restants et l'éditeur](/screenshots/compose-en.webp)](/screenshots/compose-en.webp)

## Pièces jointes {#attachments}

- Ouvrez un message pour afficher ses pièces jointes et prévisualiser les images prises en charge.
- Si l'administrateur a configuré S3 ou R2, enregistrez la pièce jointe du message, puis ouvrez **S3 Pièce jointe** pour télécharger ou supprimer la copie stockée.

[Configuration du stockage et exemple illustré](./s3-attachment)

[![Pièce jointe stockée avec contrôle de téléchargement et de suppression](/screenshots/attachments-en.webp)](/screenshots/attachments-en.webp)

## Réponses automatiques {#automatic-replies}

- Ouvrir **Réponse automatique**, activez la règle, entrez le nom de l'affichage, le sujet et la réponse, puis enregistrez.
- Laissez le filtre de l'expéditeur vide pour correspondre à tous les expéditeurs, ou entrez le préfixe requis ou l'expression régulière.
- De nouveaux messages de correspondance déclenchent la réponse.

Activez `ENABLE_AUTO_REPLY` sur le Worker avant de configurer la règle de boîte aux lettres. Enveloppez les expressions régulières dans des slashs, par exemple `/@example\.com$/` .

Les réponses automatiques nécessitent un message-ID. Les copies transmises en interne sautent la règle de réponse automatique de la boîte aux lettres cible.

[![Formulaire de réponse automatique et filtre de l'expéditeur](/screenshots/auto-reply-en.webp)](/screenshots/auto-reply-en.webp)

## Apparence et mise en page de lecture {#appearance-and-reading-layout}

- Utilisez l'en-tête pour changer de thème ou de langue.
- **Apparence** contrôle la largeur du panneau, le mode de liste de la largeur totale, les lignes d'aperçu et l'intervalle de rafraîchissement.
- La boîte de réception principale et le mode simple utilisent par défaut les boutons « Précédent » et « Suivant ». Activez **Afficher le nombre total de pages** dans **Apparence** pour demander le total exact. La boîte principale affiche alors des boutons de page numérotés sur ordinateur, ou un champ de numéro de page et le nombre total de pages sur mobile ; le mode simple conserve les boutons et affiche la position et le total s’il y a plusieurs messages. Ces deux vues fonctionnent de la même façon si un ancien Worker renvoie `count`. Ce réglage est enregistré dans le navigateur actuel.
- **Mode simple** ouvre un lecteur compact.
- Le courriel HTML est affiché séparément des styles de page.

[![Mise en page de la boîte aux lettres, prévisualisation et contrôle de rafraîchissement](/screenshots/appearance-en.webp)](/screenshots/appearance-en.webp)

[![Vue compacte d'un message unique](/screenshots/simple-en.webp)](/screenshots/simple-en.webp)
