# Supprimer l'adresse API {#delete-address-api}

## Admin Supprimer l'adresse API {#admin-delete-address-api}

Supprimer une adresse par l'identifiant d'adresse. Ce paramètre nécessite une auth admin et supprime les données connexes (mails, paramètres de l'expéditeur, liaisons, etc.).

```bash
DELETE /admin/delete_address/:id
```

En-tête:

- `x-admin-auth: <admin_password>`
- `x-custom-auth: <site_password>` — requis si un mot de passe d’accès au site est configuré

Exemple de réponse:

```json
{ "success": true }
```

## Supprimer l'adresse de l'utilisateur API {#user-delete-address-api}

Supprimer la boîte aux lettres par l'adresse JWT . La requête nécessite l'autorisation d'adresse et supprime les données connexes (messages reçus, éléments envoyés, données de réponse automatique, liaisons de l'expéditeur, liaisons utilisateur, fichiers de liaison télégramme).

```bash
DELETE /api/delete_address
```

En-têtes:

- `Authorization: Bearer <address_jwt>`
- `x-custom-auth: <site_password>` — requis si un mot de passe d’accès au site est configuré

Remarques:

- `ENABLE_USER_DELETE_EMAIL` doit être activé.
- Les certificats d'adresse peuvent être obtenus à partir de `/api/new_address` ou `/admin/new_address` .

Exemple de réponse:

```json
{ "success": true }
```
