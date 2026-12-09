# Cloudflare Email Routing {#cloudflare-email-routing}

> [!IMPORTANT] Un domaine est une condition préalable au déploiement
> La réception du courrier dans ce projet est **entièrement dépendants de** Cloudflare Email Routing. Avant le déploiement Worker / Pages, vous devez déjà avoir:
>
> - Un domaine dont DNS est hébergé sur Cloudflare .
> - L'acheminement des courriels est activé sur ce domaine dans le tableau de bord Cloudflare, avec la `Email DNS records` fournie.
>
> Après Worker est déployé, vous devez également configurer une règle de routage Catch-all qui livre le courrier à ce Worker. Sans terminer les deux phases, **aucun courrier entrant et aucun code de vérification ne seront jamais reçus**, même si Worker / Le déploiement des pages lui-même réussit.

1. Dans la console CF pour le domaine correspondant sous `Email Routing` , configurez le `Email DNS records` . S'il y a plusieurs domaines, vous devez configurer `Email DNS records` pour chaque domaine.

2. Avant de fixer une adresse e-mail à votre Worker , vous devez activer le routage des e-mails et avoir au moins une adresse e-mail vérifiée (adresse de destination).

3. Pour un domaine apex, dirigez son adresse Catch-all vers le Worker déployé.

![Courriel](/readme_assets/email.png)

Pour un sous-domaine fixe, activez l'acheminement des courriels pour ce sous-domaine et définissez une règle pour chaque adresse exacte de la boîte aux lettres. CloudflareLe catch-all est disponible à l'apex zone. Pour les sous-domaines aléatoires, voir le projet. [configuration de wildcard MX et apex Catch-all](./feature/subdomain).

[Cloudflare Email Routing](https://developers.cloudflare.com/email-service/configuration/subdomains/)
