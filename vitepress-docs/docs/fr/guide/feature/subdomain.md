# Configurer le courriel sous-domaine {#configure-subdomain-email}

::: warning Remarque
Il est recommandé d'utiliser les courriels de domaine principal pour l'envoi et les courriels de sous-domaine uniquement pour la réception.

Le canal Mail n'est plus pris en charge. La référence ci-dessous est limitée à la partie de réception seulement.
:::

Référence

- [Configurer le courriel sous-domaine](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/164#issuecomment-2082612710)

## Créer des adresses de sous-domaine de niveau 2 aléatoire {#create-random-second-level-subdomain-addresses}

Si votre routage de messagerie de domaine de base est déjà configuré, vous pouvez également laisser les utilisateurs créer une boîte aux lettres
adresses avec un sous-domaine aléatoire de deuxième niveau généré automatiquement, par exemple:

- Domaine de base : `abc.com`
- Adresse créée : `name@x7k2p9q1.abc.com`

Ceci est utile pour l'isolement de la boîte aux lettres et la réduction des hits répétés sur la même adresse.

Ajouter ces variables de travail:

```toml
RANDOM_SUBDOMAIN_DOMAINS = ["abc.com"]
RANDOM_SUBDOMAIN_LENGTH = 8
```

- `RANDOM_SUBDOMAIN_DOMAINS` : domaines de base qui permettent l'entrée aléatoire ou manuelle de sous-domaines
- `RANDOM_SUBDOMAIN_LENGTH` : longueur de chaîne aléatoire, plage `1-63` , par défaut `8`

Les API create-address ne génèrent un sous-domaine aléatoire que lorsque la requête passe explicitement
`enableRandomSubdomain: true` . Le frontend envoie ce champ lorsque le "sous-domaine aléatoire activé"
l'option est cochée. Si vous appelez vous-même `/api/new_address` ou `/admin/new_address`, incluez-le dans
l'organisme demandeur:

```json
{
  "name": "test",
  "domain": "abc.com",
  "enableRandomSubdomain": true
}
```

`domain` doit être le domaine de base configuré dans `RANDOM_SUBDOMAIN_DOMAINS` , tel que `abc.com` .
Si vous voulez créer une adresse sous un sous-domaine spécifique tel que `team.abc.com` , ne passez pas
`enableRandomSubdomain: true` ; utilisez plutôt le flux direct-sous-domaine ci-dessous.

Pour les domaines de base dans `RANDOM_SUBDOMAIN_DOMAINS`, l'offre web et pages administratives **Domaine normal**,
**Utiliser le sous-domaine aléatoire**et **Utiliser le sous-domaine personnalisé** en mode à choix unique. En mode personnalisé,
entrer uniquement `team` ; la façade le combine sous la forme de `team.abc.com` .

> [!NOTE]
> Cette fonctionnalité n'ajoute qu'un sous-domaine aléatoire de deuxième niveau lorsque la boîte aux lettres est créée.
>
> Il n'y a actuellement aucun interrupteur de backend qui force globalement les sous-domaines aléatoires; API appelle qui font
> ne pas passer `enableRandomSubdomain: true` ne sera pas randomiser automatiquement.

> [!IMPORTANT] Un enregistrement wildcard MX DNS est requis pour les sous-domaines aléatoires
> Le travailleur ne génère que des adresses comme `name@<random>.abc.com` — **si le courrier est réellement
> arrive dépend entièrement de DNS / Routage de courrier électronique en cours de configuration pour `*.abc.com`**et
> Cloudflare Email Routing fait **pas** propager la configuration du domaine de base sur les sous-domaines.
> Voir Cloudflare's [Routage par courrier électronique — Sous-domaines](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> la documentation.
>
> Il y a deux façons de rendre le `*.abc.com` livrable :
>
> 1. **DNS-uniquement wildcard MX (un peu plus simple)** — dans votre DNS, copie **chaque MX existant
>    État au 31 décembre 2006 des recettes et des dépenses `abc.com`** pour accueillir `*`, en conservant chaque disque **priorité et valeur cible**.
>    Cela rend la résolution de `*.abc.com` vers les mêmes cibles MX que l'apex, donc le courrier s'écoule dans le
>    la même zone Cloudflare Email Routing et est captée par la règle apex Catch-all qui pointe
>    au Worker . Aucune action supplémentaire du côté Cloudflare n'est nécessaire.
> 2. **Cloudflare tableau de bord "Ajouter un sous-domaine"** — Ajouter le sous-domaine spécifique dans l'envoi d'email
>    tableau de bord et configurer sa règle de routage DNS + Catch-all séparément.
>    sous-domaine spécifique que vous ajoutez, il n'est donc pas approprié pour les sous-domaines aléatoires arbitraires.
>
> Pour les boîtes aux lettres aléatoires, option **(1)** est le chemin recommandé. Sans elle, le
> fonction aléatoire sous-domaine apparaîtra à travailler dans l'interface utilisateur, mais le courrier entrant n'atteindra jamais le
> Worker.
>
> Numéro de référence: [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035)

## Laissez les API spécifier d'autres sous-domaines directement {#let-apis-specify-other-subdomains-directly}

Si un domaine de base n'est pas dans `RANDOM_SUBDOMAIN_DOMAINS` , mais que les appelants API doivent encore créer
des adresses comme `team.abc.com` directement, activez :

```toml
ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH = true
```

Lorsque cela est activé, tant que `abc.com` se trouve dans la liste de base-domaine autorisée,
Les adresses peuvent être créées par `/api/new_address` ou `/admin/new_address` :

- `name@team.abc.com`
- `name@dev.team.abc.com`

> [!NOTE]
> Ce commutateur ne détend que la validation du domaine create-address API. Il ne change pas la façade
> champs de domaine ou créer Cloudflare - côté sous-domaine des itinéraires de courrier pour vous.
>
> Si le panneau d'administration a déjà enregistré une redéfinition une fois, vous pouvez le retourner à **Suivre la variable d'environnement** pour effacer le dépassement et revenir à un comportement de repli env.
