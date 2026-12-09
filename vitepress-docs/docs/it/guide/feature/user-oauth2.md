# OAuth2 Login di terze parti {#oauth2-third-party-login}

> [!WARNING] Nota
> Il login di terze parti registrerà automaticamente un account utilizzando l'email dell'utente (le email con lo stesso indirizzo saranno considerate lo stesso account)
>
> Questo account è lo stesso di un account registrato e può anche impostare una password attraverso la funzione password dimenticata

## Registrare OAuth2 su piattaforme di terze parti {#register-oauth2-on-third-party-platforms}

### GitHub {#github}

- Si prega di creare prima un'app OAuth, quindi ottenere il `Client ID` e `Client Secret`
- Il modello predefinito GitHub utilizza `https://api.github.com/user` come endpoint e legge le informazioni utente
  il campo `email` dal campo JSON restituito . Se l'account GitHub nasconde la sua email pubblica, questo campo
  è `null` , e restituisce il login `[400]: Failed to get user email from OAuth2 provider` .
- Risolverlo rendendo pubblico l'email nel profilo GitHub, o utilizzando un provider/ API che restituisce
  Se il valore restituito non è un'e-mail standard, utilizzare il " Formato di posta elettronica
  Sezione "Trasformazione" qui sotto.

Se non si desidera esporre un'email pubblica GitHub, utilizzare l'elenco di posta elettronica GitHub API invece:

| Campo di applicazione | Valore |
|-------|-------|
| URL dell'Informazione utente | `https://api.github.com/user/emails` |
| Chiave di posta elettronica dell'utente | `$[?(@.primary==true)].email` |
| Ambito | `user:email` |

Seleziona un'email pubblica nel tuo GitHub profilo da usare `https://api.github.com/user` con `User Email Key = email`. Se il punto finale ritorna `email: null`, usare il `/user/emails` configurazione sopra.

Riferimento: [Creazione di un'app OAuth](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### Linux Do {#linux-do}

- Creare un'applicazione [Linux Do Collegamento](https://connect.linux.do/) per ottenere `Client ID` e `Client Secret`
- Linux Do restituisce un ID utente invece di un'e-mail, quindi è necessario abilitare la funzione Formato e-mail

### Authentik {#authentik}

- [Authentik OAuth2 Fornitore](https://docs.goauthentik.io/docs/providers/oauth2/)

## Configurare OAuth2 in Admin Backend {#configure-oauth2-in-admin-backend}

![Oauth2](/feature/oauth2.png)

### Campi di configurazione {#configuration-fields}

| Campo di applicazione | Designazione |
|-------|-------------|
| Nome | Nome del fornitore OAuth2, visualizzato nella pagina di login |
| ID cliente | ID applicazione OAuth2 |
| Segreto del cliente | Segreto dell'applicazione OAuth2 |
| URL dell'autore | Finepoint di autorizzazione OAuth2 |
| URL del token di accesso | Punto finale per ottenere l'accesso Token |
| Formato delle Params Token di accesso | Formato della richiesta di token: `json` o `urlencoded` |
| URL dell'Informazione utente | Endpoint per ottenere informazioni utente |
| Chiave di posta elettronica dell'utente | Key for email field in user info, supporta JSONPath (ad esempio, `$[0].email` ) |
| Redirect URL | URL di chiamata OAuth2 |
| Ambito | Campo di applicazione del permesso OAuth2 |

`Redirect URL` deve esattamente corrispondere all'URL di callback configurato nell'App OAuth di terze parti.
predefinito frontend callback percorso è:

```text
https://your-frontend-domain/user/oauth2/callback
```

Anche se il tuo sito utilizza percorsi prefissati locali, è comunque consigliabile configurare l'OAuth
provider con l'URL di callback senza prefisso locale per evitare errori di callback tra
lingue.

### Trasformazione del formato e-mail {#email-format-transformation}

Quando OAuth2 restituisce un formato e-mail non standard (ad esempio, restituisce un ID utente), è possibile abilitare la funzione Formato e-mail.

| Campo di applicazione | Designazione |
|-------|-------------|
| Abilitare il formato e-mail | Abilita la trasformazione del formato email |
| Email Regex Pattern | Espressione regolare per abbinare il valore originale, utilizzare i gruppi di cattura `()` |
| Sostituisci il modello | Modello di ricambio, utilizzare `$1` , `$2` , ecc per i gruppi di cattura di riferimento |

**Esempi:**

| Scenario | Valore originale | Modello Regex | Sostituisci il modello | Risultato |
|----------|---------------|---------------|------------------|--------|
| ID a Email | `12345` | `^(.+)$` | `linux_do_$1@oauth.linux.do` | `linux_do_12345@oauth.linux.do` |
| Cambiare il dominio | `john@old.com` | `^(.+)@old\.com$` | `$1@new.com` | `john@new.com` |
| Estrai il nome utente | `john@corp.com` | `^(.+)@.*$` | `$1@mymail.com` | `john@mymail.com` |

### Indirizzo e-mail Consentire l'elenco {#email-address-allow-list}

Quando abilitato, solo le email da domini specificati possono effettuare il login.

## Pagina di Login utente di prova {#test-user-login-page}

![oauth2 login](/feature/oauth2-login.png)
