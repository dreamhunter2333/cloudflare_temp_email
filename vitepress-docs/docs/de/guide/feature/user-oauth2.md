# OAuth2 Third-Party Login {#oauth2-third-party-login}

> [!WARNING] Hinweis
> Der Login von Drittanbietern registriert automatisch eine Account mit dem E-Mail-Adresse des Benutzers (E-Mail-Adressen mit derselben Adresse gelten als ein und derselbe Account).
>
> Dieser Account ist identisch mit einem registrierten Account und kann auch ein Passwort über die Funktion „Passwort vergessen“ setzen.

## OAuth2 bei Drittanbieterplattformen registrieren {#register-oauth2-on-third-party-platforms}

### GitHub {#github}

- Erstellen Sie bitte eine OAuth-Anwendung, anschließend erhalten Sie den `Client ID` und den `Client Secret`.
- Der Standard-GitHub-Template verwendet `https://api.github.com/user` als Endpunkt für die Benutzerinformationen und liest
  Das `email`-Feld aus dem zurückgegebenen JSON. Wenn der GitHub-Konto seine öffentliche E-Mail nicht zeigt, ist dieses Feld
  ist `null`, und Login gibt `[400]: Failed to get user email from OAuth2 provider` zurück.
- Beseitigen Sie das Problem, indem Sie die E-Mail im GitHub-Profil öffentlich machen oder einen Anbieter/API verwenden, der zurückgibt.
  Eine E-Mail-Feld. Wenn der zurückgegebene Wert keine Standard-E-Mail ist, verwenden Sie das „E-Mail-Format“.
  Abschnitt „Transformation“ unten.

Wenn Sie keine öffentliche GitHub-E-Mail preisgeben möchten, verwenden Sie stattdessen die GitHub-E-Mail-Liste-API:

| Feld | Wert |
|-------|-------|
| Benutzerinfo-URL | `https://api.github.com/user/emails` |
| Benutzer-E-Mail-Kennzeichen | `$[?(@.primary==true)].email` |
| Gesamtumfang | `user:email` |

Wenn ein `Public email` im GitHub-Profil ausgewählt wird, ist der Standard `https://api.github.com/user`
Der Endpoint mit `User Email Key = email` kann weiterhin verwendet werden. Man muss lediglich die E-Mail von privat auf
Es ist sichtbar, ohne dass es als öffentliches E-Mail-Address ausgewählt wird – die `/user` API kann dennoch `email: null` zurückgeben.

Referenz: [Erstellen einer OAuth-Anwendung](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### Linux Do {#linux-do}

- Erstellen Sie eine Anwendung unter [Linux Do Connect](https://connect.linux.do/), um `Client ID` und `Client Secret` zu erhalten.
- Linux Do gibt einen Benutzer-ID anstelle eines E-Mail-Adresses zurück, daher müssen Sie die Funktion „E-Mail-Formatierung“ aktivieren.

### Authentik {#authentik}

- [Authentik OAuth2 Provider](https://docs.goauthentik.io/docs/providers/oauth2/)

## Konfigurieren von OAuth2 im Admin Backend {#configure-oauth2-in-admin-backend}

![oauth2](/feature/oauth2.png)

### Konfigurationsfelder {#configuration-fields}

| Feld | Beschreibung |
|-------|-------------|
| Name | Name des OAuth2-Providers, angezeigt auf der Anmeldeseite |
| Kunden-ID | OAuth2-Anwendungs-ID |
| Kundengeheimnis | OAuth2-Anwendungsgeheimnis |
| AutorisierungsURL | OAuth2-Autorisierung-Endpunkt |
| URL des Zugriffstokens | Endpunkt zur Erreichung des Zugriffstokens |
| Zugriffstoken-Parametern-Format | Token-Anfrage-Format: `json` oder `urlencoded` |
| Benutzerinfo-URL | Endpunkt zur Abfrage von Benutzerinformationen |
| Benutzer-E-Mail-Kennzeichen | Schlüssel für das E-Mail-Feld in den Benutzerinformationen, unterstützt JSONPath (z. B. `$[0].email`) |
| Redirekt-URL | OAuth2-Callback-URL |
| Gesamtumfang | OAuth2-Berechtigungsbereich |

`Redirect URL` muss genau mit dem in der OAuth App des Drittanbieters konfigurierten Rückruf URL übereinstimmen.
Der Standard-Frontend-Callback-Pfad ist:

```text
https://your-frontend-domain/user/oauth2/callback
```

Auch wenn Ihr Site route mit locale-fixierten Namen verwendet, wird es weiterhin empfohlen, OAuth zu konfigurieren
Anbieter mit der Callback-URL ohne Lokal-Präfix, um unterschiedliche Callback-Abhängigkeiten zu vermeiden
Sprachen.

### E-Mail-Format-Transformation {#email-format-transformation}

Wenn OAuth2 ein nicht-standardisiertes E-Mail-Format zurückgibt (z. B. eine Benutzer-ID), können Sie die E-Mail-Format-Funktion aktivieren.

| Feld | Beschreibung |
|-------|-------------|
| E-Mail-Format aktivieren | E-Mail-Format-Transformation aktivieren |
| E-Mail-Regex-Muster | Regulärer Ausdruck, um den ursprünglichen Wert zu finden, verwenden Sie Erfassungsgruppen `()` |
| Vorlage ersetzen | Ersatz-Template: Verwenden Sie `$1`, `$2` usw., um die Erfassungsgruppen zu referenzieren |

**Beispiele:**

| Szenario | Originalwert | Regex-Muster | Vorlage ersetzen | Ergebnis |
|----------|---------------|---------------|------------------|--------|
| ID zu E-Mail | `12345` | `^(.+)$` | `linux_do_$1@oauth.linux.do` | `linux_do_12345@oauth.linux.do` |
| Domain ändern | `john@old.com` | `^(.+)@old\.com$` | `$1@new.com` | `john@new.com` |
| Benutzername extrahieren | `john@corp.com` | `^(.+)@.*$` | `$1@mymail.com` | `john@mymail.com` |

### E-Mail-Adresse Erlaubnisliste {#email-address-allow-list}

Wenn aktiviert, können nur E-Mails aus bestimmten Domains angemeldet werden.

## Test-User-Anmeldungsseite {#test-user-login-page}

![OAuth2-Anmeldung](/feature/oauth2-login.png)
