# API zum Löschen von Adressen {#delete-address-api}

## Admin: Adress-API löschen {#admin-delete-address-api}

Löschen einer Adresse durch Adress-ID. Dieser Endpunkt erfordert Admin-Authentifizierung und löscht die damit verbundenen Daten (E-Mails, Absender-Einstellungen, Bindungen usw.).

```bash
DELETE /admin/delete_address/:id
```

Header:

- `x-admin-auth: <admin_password>`

Beispielantwort:

```json
{ "success": true }
```

## Benutzer-Adresse-Löschen API {#user-delete-address-api}

Löschen der Postfach durch Adresse JWT. Die Anfrage erfordert die Berechtigung für Adress-Token und löscht die damit verbundenen Daten (eingegangene E-Mails, gesendete Nachrichten, Auto-Reply-Daten, Senderbindungen, Benutzerbindungen, Telegram-Bindungsdaten).

```bash
DELETE /api/delete_address
```

Überschriften:

- `Authorization: Bearer <address_jwt>`

Hinweise:

- `ENABLE_USER_DELETE_EMAIL` muss aktiviert sein.
- Die Adressnachricht kann über `/api/new_address` oder `/admin/new_address` abgerufen werden.

Beispielantwort:

```json
{ "success": true }
```
