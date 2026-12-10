# Gestione dell'utente {#admin-user-management}

## Pagina di gestione utente {#user-management-page}

![amministrazione-gestione utente](/feature/admin-user-management.png)

## Impostazioni utente {#user-settings}

Configurare la registrazione dell'utente e la verifica dell'e-mail qui. Disabilitare la registrazione non disabilita il login per gli utenti esistenti.

![pagina web dell'utente](/feature/admin-user-page.png)

## Disattivare il sistema utente {#disable-the-user-system}

Impostare `DISABLE_USER_SYSTEM = true` nella Worker per disabilitare l'intero sistema utente: tutti gli endpoint `/user_api/*` restituiscono 403 attraverso un middleware condiviso, i token di amministratore utente esistenti non autorizzano più le richieste di amministrazione, e il frontend nasconde le interfacce utente tra cui il centro utente, la gestione degli utenti e le impostazioni dell'utente.

Non attivare `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` , o la creazione di caselle di posta self-service non sarà disponibile. Disabilitare il sistema utente non elimina gli utenti o le caselle di posta esistenti.
