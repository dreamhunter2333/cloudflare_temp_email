# Connexion Points d'entrée et lettres de créances {#login-entry-points-and-credentials}

La façade a trois points d'entrée pour différents objets, et ils ne partagent pas les mêmes identifiants :

| Point d'entrée | Objet | Pouvoirs |
|-------------|---------|-------------|
| `/` (ou `/:lang/`) | Ouvrez une boîte aux lettres et accédez à sa boîte aux lettres, à son courrier envoyé et aux paramètres de la boîte aux lettres | Boîte aux lettres token session (Adresse JWT)) Permettre `ENABLE_ADDRESS_PASSWORD` permet également l'accès à la boîte aux lettres-password; `ADDRESS_PASSWORD_LOGIN_ONLY` en même temps rend la page de connexion mot de passe seulement. |
| `/user` (ou `/:lang/user`) | Connectez-vous au Centre d'utilisateur et gérez plusieurs boîtes aux lettres liées à un compte utilisateur | Disponible lorsque `DISABLE_USER_SYSTEM` n'est pas activé; utilise le courriel de compte et le mot de passe, la clé de passe ou un fournisseur OAuth2 configuré |
| `/admin` (ou `/:lang/admin`) | Ouvrez la console Admin | `ADMIN_PASSWORDS` ; lorsque `DISABLE_USER_SYSTEM` n'est pas activé, un compte utilisateur dont le rôle correspond à `ADMIN_USER_ROLE` fonctionne également |

L'e-mail de compte utilisé pour se connecter au Centre d'utilisateur n'est pas automatiquement une adresse d'envoi ou de réception. **Boîte de réception** onglet; pour ouvrir une boîte aux lettres directement, sélectionnez **Ouvrir la boîte aux lettres** à partir de la liste de boîtes aux lettres. Se connecter à une boîte aux lettres ne se connecte pas non plus au Centre d'utilisateur.
