# Gestion de l'utilisateur administrateur {#admin-user-management}

## Page de gestion de l'utilisateur {#user-management-page}

![gestion de l'utilisateur-administrateur](/feature/admin-user-management.png)

## Paramètres de l' utilisateur {#user-settings}

Configurez l'enregistrement des utilisateurs et la vérification de l'e-mail ici. Désactiver l'enregistrement ne désactive pas le login pour les utilisateurs existants.

![page utilisateur-administrateur](/feature/admin-user-page.png)

## Désactiver le système utilisateur {#disable-the-user-system}

Définissez `DISABLE_USER_SYSTEM = true` dans le Worker pour désactiver l'ensemble du système utilisateur : tous les paramètres `/user_api/*` retournent 403 via un middleware partagé, les jetons d'administration utilisateur existants n'autorisent plus les requêtes d'administration, et le frontend cache les interfaces utilisateur y compris le centre utilisateur, la gestion utilisateur et les paramètres utilisateur.

Les boîtes aux lettres anonymes et le mot de passe d'administration restent disponibles. Ne pas activer `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` , ou la création de boîte aux lettres en libre-service ne sera pas disponible.
