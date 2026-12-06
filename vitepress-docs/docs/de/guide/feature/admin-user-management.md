# Benutzerverwaltung {#admin-user-management}

## Benutzerverwaltungsseite {#user-management-page}

![admin-user-management](/feature/admin-user-management.png)

## Benutzer Einstellungen {#user-settings}

Konfigurieren Sie hier die Benutzerregistrierung und die E-Mail-Verifizierung. Die Ablehnung der Registrierung schaltet das Anmelden für bestehende Benutzer nicht aus.

![Admin-User-Seite](/feature/admin-user-page.png)

## Deaktivieren des Benutzer-Systems {#disable-the-user-system}

Setzen Sie `DISABLE_USER_SYSTEM = true` im Worker, um das gesamte Benutzer-System zu deaktivieren: alle `/user_api/*` Endpunkte geben 403 zurück über ein gemeinsames Middleware, bestehende Benutzer-Admin-Token autorisieren keine Admin-Anfragen mehr, und das Frontend verdeckt Benutzerinterfaces, einschließlich des Benutzerzentrums, der Benutzerverwaltung und der Benutzer Einstellungen. Es unbelegt zu lassen bewahrt das bestehende Verhalten.

Anonyme Postfächer und Anmeldung mit Administrator-Passwort bleiben erhältlich. Deaktivieren Sie auch nicht `DISABLE_ANONYMOUS_USER_CREATE_EMAIL`, da dann die Erstellung von Postfächern durch den Benutzer selbst nicht möglich sein wird. Die Deaktivierung des Benutzer-Systems löscht keine bestehenden Benutzer oder Postfächer.
