# Connexion de tiers OAuth2 {#oauth2-third-party-login}

> [!WARNING] Remarque
> Connexion de tiers enregistrera automatiquement un compte en utilisant l'e-mail de l'utilisateur (emails avec la même adresse seront considérés comme le même compte)
>
> Ce compte est le même qu'un compte enregistré et peut également définir un mot de passe via la fonctionnalité de mot de passe oublié

## Enregistrer OAuth2 sur les plateformes tiers {#register-oauth2-on-third-party-platforms}

### GitHub {#github}

- Veuillez d'abord créer une application OAuth, puis obtenir les `Client ID` et `Client Secret`
- Le modèle GitHub par défaut utilise `https://api.github.com/user` comme paramètre d'information utilisateur et lit
  le champ `email` du JSON retourné. Si le compte GitHub cache son courriel public, ce champ
  est `null` , et la connexion retourne `[400]: Failed to get user email from OAuth2 provider` .
- Corriger en rendant le courriel public dans le profil GitHub, ou en utilisant un fournisseur/ API qui retourne
  un champ de courriel. Si la valeur retournée n'est pas un courriel standard, utilisez le "Format de courriel"
  Section « Transformation » ci-dessous.

Si vous ne voulez pas exposer un courriel public GitHub, utilisez la liste de courriels GitHub API à la place:

| Champ | Valeur |
|-------|-------|
| URL d'information utilisateur | `https://api.github.com/user/emails` |
| Clé de courriel de l'utilisateur | `$[?(@.primary==true)].email` |
| Portée | `user:email` |

Sélectionnez un courriel public dans votre GitHub profil à utiliser `https://api.github.com/user` avec `User Email Key = email`. Si ce point d'arrivée revient `email: null`, utilisez le `/user/emails` configuration ci-dessus.

Référence: [Création d'une application OAuth](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### Faire Linux {#linux-do}

- Créer une application à [Linux Do Connect](https://connect.linux.do/) pour obtenir `Client ID` et `Client Secret`
- Linux Do retourne un ID utilisateur au lieu d'un e-mail, vous devez donc activer la fonctionnalité Format de messagerie

### Authentik {#authentik}

- [Authentik OAuth2 Fournisseur](https://docs.goauthentik.io/docs/providers/oauth2/)

## Configurez OAuth2 dans le moteur de recherche Admin {#configure-oauth2-in-admin-backend}

![oauth2](/feature/oauth2.png)

### Champs de configuration {#configuration-fields}

| Champ | Désignation des marchandises |
|-------|-------------|
| Dénomination | Nom du fournisseur OAuth2 affiché sur la page de connexion |
| Numéro de client | ID de l'application OAuth2 |
| Client Secret | OAuth2 secret d'application |
| URL de l'autorisation | OAuth2 paramètre d'autorisation |
| Accès à l'URL token | Point d'arrivée pour obtenir le jeton d'accès |
| Format de jeton d'accès params | Format de requête token : `json` ou `urlencoded` |
| URL d'information utilisateur | Endpoint pour obtenir des informations utilisateur |
| Clé de courriel de l'utilisateur | Clé pour le champ e-mail dans les informations utilisateur, prend en charge JSONPath (par exemple, `$[0].email` ) |
| Rediriger l'URL | URL de callback OAuth2 |
| Portée | Portée de la permission OAuth2 |

`Redirect URL` doit correspondre exactement à l'URL de callback configurée dans l'application OAuth tierce.
par défaut callback chemin est :

```text
https://your-frontend-domain/user/oauth2/callback
```

Même si votre site utilise des itinéraires locaux préfixés, il est toujours recommandé de configurer l'OAuth
fournisseur avec l'URL callback sans préfixe local pour éviter les erreurs de callback entre
langues officielles.

### Transformation du format de courriel {#email-format-transformation}

Lorsque OAuth2 retourne un format de courriel non standard (p. ex., retourne un ID utilisateur), vous pouvez activer la fonction Format de courriel.

| Champ | Désignation des marchandises |
|-------|-------------|
| Activer le format d'email | Activer la transformation du format de courriel |
| Adresse électronique Regex Pattern | Expression régulière pour correspondre à la valeur originale, utilisez les groupes de capture `()` |
| Remplacer le modèle | Modèle de remplacement, utilisez `$1` , `$2` , etc. pour référencer les groupes de capture |

**Exemples:**

| Scénario | Valeur initiale | Modèle Regex | Remplacer le modèle | Résultat |
|----------|---------------|---------------|------------------|--------|
| ID vers le courriel | `12345` | `^(.+)$` | `linux_do_$1@oauth.linux.do` | `linux_do_12345@oauth.linux.do` |
| Changer de domaine | `john@old.com` | `^(.+)@old\.com$` | `$1@new.com` | `john@new.com` |
| Extraire le nom d'utilisateur | `john@corp.com` | `^(.+)@.*$` | `$1@mymail.com` | `john@mymail.com` |

### Adresse électronique Autoriser la liste {#email-address-allow-list}

Une fois activés, seuls les courriels provenant de domaines spécifiés peuvent se connecter.

## Tester la page de connexion de l'utilisateur {#test-user-login-page}

![oauth2 connexion](/feature/oauth2-login.png)
