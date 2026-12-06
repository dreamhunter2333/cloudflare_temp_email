# Anmeldung und Zugangsdaten {#login-entry-points-and-credentials}

Das Frontend hat drei Eingangspunkte für verschiedene Objekte, und sie teilen nicht dieselben Zugangsdaten:

| Eingangspunkt | Zweck | Zugangsdaten |
|-------------|---------|-------------|
| `/` (oder `/:lang/`) | Öffnen Sie eine Postfach und zugreifen Sie auf dessen Posteingang, gesendete E-Mails und Postfach-Einstellungen | Postfach-Sitzungstoken (Address JWT). Die Einstellung `ENABLE_ADDRESS_PASSWORD` ermöglicht auch den Login mit Postfach-Passwort; die gleichzeitige Einstellung `ADDRESS_PASSWORD_LOGIN_ONLY` macht die Loginseite nur mit Passwort zugänglich. |
| `/user` (oder `/:lang/user`) | Melden Sie sich im Benutzerzentrum an und verwalten Sie mehrere Postfächer, die mit einem Benutzerkonto verbunden sind. | Verfügbar, wenn `DISABLE_USER_SYSTEM` nicht aktiviert ist; verwendet die Account-E-Mail und Passwort, Passkey oder einen konfigurierten OAuth2-Provider |
| `/admin` (oder `/:lang/admin`) | Öffnen Sie den Admin-Console | `ADMIN_PASSWORDS`; wenn `DISABLE_USER_SYSTEM` nicht aktiviert ist, funktioniert auch ein Benutzerkonto mit der Rolle `ADMIN_USER_ROLE`. |

Die E-Mail-Adresse des Kontos, mit der man zum Benutzerzentrum eingeloggt wird, ist nicht automatisch eine Sendungs- oder Empfangsadresse. Nach Anmeldung können Sie die E-Mails aus der **Posteingang**-Tab unterhalb ansehen; um direkt eine Postfach zu öffnen, wählen Sie **Open Mailbox** aus der Postfachliste aus. Anmeldung in eine Postfach-Postfach führt auch nicht zur Anmeldung im Benutzerzentrum.
