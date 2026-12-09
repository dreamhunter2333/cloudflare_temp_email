# Login Punti di Entrata e Credenziali {#login-entry-points-and-credentials}

Il frontend ha tre punti di ingresso per oggetti diversi, e non condividono le stesse credenziali:

| Punto d'ingresso | Oggetto | Credenziali |
|-------------|---------|-------------|
| `/` (o `/:lang/`) | Aprire una casella di posta e accedere alla sua casella di posta, posta inviata e impostazioni della casella di posta | Token di sessione di posta elettronica (indirizzo JWT). Abilitazione `ENABLE_ADDRESS_PASSWORD` consente anche di accedere alla mailbox-password; abilitare `ADDRESS_PASSWORD_LOGIN_ONLY` allo stesso tempo rende la pagina di login solo password. |
| `/user` (o `/:lang/user`) | Accedi al Centro utenti e gestisci più caselle di posta collegate a un account utente | Disponibile quando `DISABLE_USER_SYSTEM` non è abilitato; utilizza l'email dell'account e la password, il passkey o un provider OAuth2 configurato |
| `/admin` (o `/:lang/admin`) | Aprire la console Admin | `ADMIN_PASSWORDS`; quando `DISABLE_USER_SYSTEM` non è abilitato, un account utente il cui ruolo corrisponde a `ADMIN_USER_ROLE` funziona anche |

L'e-mail dell'account utilizzata per accedere al Centro utenti non è automaticamente un indirizzo di invio o di ricezione. **Posta in arrivo** scheda; per aprire una casella di posta direttamente, selezionare **Apri la casella di posta** Iscriversi a una casella di posta non si iscrive nemmeno al Centro Utente.
