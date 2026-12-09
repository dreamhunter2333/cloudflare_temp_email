# Eliminare l'indirizzo API {#delete-address-api}

## Eliminare l'indirizzo API {#admin-delete-address-api}

Eliminare un indirizzo tramite ID indirizzo. Questo endpoint richiede l'autenticazione di admin ed elimina i dati relativi (mail, impostazioni del mittente, binding, ecc.).

```bash
DELETE /admin/delete_address/:id
```

Intestazione:

- `x-admin-auth: <admin_password>`
- `x-custom-auth: <site_password>` — obbligatorio se è configurata una password per il sito

Esempio di risposta

```json
{ "success": true }
```

## Cancella l'utente Indirizzo API {#user-delete-address-api}

Cancella la casella di posta per indirizzo JWT . La richiesta ha bisogno di indirizzare il permesso di token e cancella i dati relativi (ricevere mail, articoli inviati, dati di risposta automatica, binding del mittente, binding dell'utente, record di vincolo del telegramma).

```bash
DELETE /api/delete_address
```

Intestazioni:

- `Authorization: Bearer <address_jwt>`
- `x-custom-auth: <site_password>` — obbligatorio se è configurata una password per il sito

Osservazioni:

- `ENABLE_USER_DELETE_EMAIL` deve essere abilitato.
- Le credenziali di indirizzo possono essere ottenute da `/api/new_address` o `/admin/new_address` .

Esempio di risposta

```json
{ "success": true }
```
