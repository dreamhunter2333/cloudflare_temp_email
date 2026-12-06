# E-Mail-Adressen {#mailbox-addresses}

## Eine Postfach erstellen und erneut öffnen {#create-and-reopen-a-mailbox}

- Am Eingangspunkt der Postfach wählen Sie einen zulässigen Domänennamen aus und erstellen oder geben Sie einen Namen ein.
- Abhängig von der Site-Policy können Sie auch einen Subdomain oder eine Ablaufzeit wählen.
- Speichern Sie die Zugangsdaten oder setzen Sie ein Postfachpasswort, um die Adresse wieder zu öffnen.
- Administratoren können Adressen einzeln oder in Batches erstellen.

[Anmeldemethoden](../login) · [Subdomains](./subdomain) · [Adresserstellung-API](./new-address-api)

Postfachpasswörter sind verfügbar, wenn `ENABLE_ADDRESS_PASSWORD` aktiviert ist. Im reinen Passwortmodus läuft der Sitzungstoken nach 30 Tagen ab, sofern er nicht erneuert wird. Bewahren Sie das Postfachpasswort für die erneute Anmeldung auf.

[![Einzelnes Postfach öffnen oder Adresse anlegen](/screenshots/mailbox-login-de.webp)](/screenshots/mailbox-login-de.webp)

[![Erstellung einer Adresse im Admin-Konsole](/screenshots/create-de.webp)](/screenshots/create-de.webp)

## Postfacheinstellungen {#mailbox-settings}

- Öffnen Sie **Postfacheinstellungen**, um die verfügbaren Zugangsdaten anzusehen, das Passwort der Postfach zu ändern, empfangene oder gesendete E-Mails zu löschen oder die Adresse zu löschen, wenn dies möglich ist.
- Das Leeren des Postfachs und die Löschung einer Adresse beeinflussen die gespeicherten Daten.

[Postfach-API und Neuanmeldung](./mail-api) · [Löschung der Adresse](./delete-address)

[![Postfachzugangsdaten, Passwort und Reinigungsaktionen](/screenshots/mailbox-settings-de.webp)](/screenshots/mailbox-settings-de.webp)
