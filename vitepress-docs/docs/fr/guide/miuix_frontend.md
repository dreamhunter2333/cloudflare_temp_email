# Messagerie Miuix à trois volets

Miuix affiche côte à côte les boîtes mail, la liste des messages et le message sélectionné. L’interface propose une boîte de réception unifiée et une page d’administration (`/admin`). Elle est disponible en chinois simplifié et en anglais.

[![Messagerie Miuix à trois volets](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

Réutilisez votre Worker ou déployez le backend en suivant le [guide de démarrage rapide](./quick-start). Importez le dépôt dans un nouveau projet Cloudflare Pages avec les paramètres suivants :

- Répertoire racine : `miuix_frontend`
- Commande de compilation : `npm run build`
- Répertoire de sortie : `dist`
- Variable d’environnement : `VITE_API_BASE=https://your-backend.example.com`

Remplacez l’URL d’exemple par l’origine HTTPS du backend, sans `/api`. Après le déploiement, ouvrez la page d’accueil et vérifiez que `/open_api/settings` renvoie du JSON.
