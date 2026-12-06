# Verwaltungsleitfaden {#admin-walkthrough}

Öffnen Sie den Admin-Console unter `/admin` mit einem Admin-Passwort oder einer Account mit der Admin-Rolle. [Admin-Zugang und Berechtigungen](./admin)

## Postfächer, Benutzer und Rollen {#mailboxes-users-and-roles}

- In **Postfachverwaltung** können Adressen abgerufen oder sortiert werden, die Postenzahlen überprüft werden, Adressen in Batches erstellt und bestehende Postfächer verwaltet werden.
- Verwenden Sie den **E-Mails**-Abschnitt, um eingegangene, unbekannte-Adressen- und gesendete E-Mails zu überprüfen.
- Verwenden Sie die Empfängerzugriffs Einstellungen, um das Versenden zu erlauben oder einzuschränken.

[Postfachverwaltung und Batch-Export](./admin) · [Versandkonfiguration](../config-send-mail)

[![Liste der Admin-Postfächer mit Adressen-spezifischen Operationen](/screenshots/addresses-de.webp)](/screenshots/addresses-de.webp)

- In **User** können Sie die gebundenen Adressen eines Accounts überprüfen, seine Rolle zuweisen oder den Zugriff verwalten.
- Die Per-Rolle-Limitierungen bestimmen, wie viele Adressen ein Benutzer binden kann.
- Die Arbeitswerkzeugs-Einstellungen können auch Domains und Präfixe nach Rolle beschränken.

[Benutzerverwaltung](./admin-user-management) · [Arbeitswerkzeugs-Variablen](../worker-vars)

[![Liste der Konten im Admin-Konsole](/screenshots/users-de.webp)](/screenshots/users-de.webp)

[![Adressbegrenzungen für zwei Beispielrollen](/screenshots/roles-de.webp)](/screenshots/roles-de.webp)

Verwenden Sie die **OAuth2**-Einstellungen unter **User**, um einen Anbieter zu registrieren und dessen Callback zu konfigurieren.

[OAuth2-Guide](./user-oauth2)

[![OAuth2-Provider-Einstellungen](/screenshots/oauth-de.webp)](/screenshots/oauth-de.webp)

## Abusekontrollen und KI {#abuse-controls-and-ai}

- Die Verwaltung des Postfachs umfasst IP- und ASN-Einschränkungen, Fingerabdruckblockierung, Anfragen limits und Zugriff für Absender.
- Operatoren können auch Site-Passwörter, Turnstile, Spam-Regeln und Rücksendungen konfigurieren.

[Admin-Zugriffskontrollen](./admin) · [Arbeiterkonfiguration](../worker-vars) · [Sperrliste für Absender](./admin#received-email-sender-blocklist)

[![IP- und Anfragebegrenzungs Einstellungen](/screenshots/access-de.webp)](/screenshots/access-de.webp)

- Die Liste der erlaubten AI-Extraktionen bestimmt, welche Postfächer die eingehenden Codes und Links verarbeiten dürfen.
- Die Extraktion unterstützt lokale Regeln oder ein konfigurierter AI-Modell.
- Auf Anfrage erhältliche Zusammenfassungen und Übersetzungen haben separate Einstellungen.

[AI-Konfiguration](./ai-extract)

[![AI-Extraktion-Adressen-Ausnahmeliste](/screenshots/ai-de.webp)](/screenshots/ai-de.webp)

## Einlösecodes {#redemption-codes}

- Wählen Sie einen Vorteilstyp aus, generieren Sie Codes in Batches, dann suchen Sie, deaktivieren oder exportieren Sie die Codes nach Bedarf.
- Benutzer können einen Code vor der Anmeldung einsehen.

[Leitfaden zum Einlösecode](./redeem-code)

[![Typen von Einlösecodes und Batch-Aktionen](/screenshots/redeem-de.webp)](/screenshots/redeem-de.webp)

## Datenbank, Statistiken und Reinigung {#database-statistics-and-cleanup}

- **Schnelleinrichtung → Datenbank** zeigt die laufenden und erwarteten Schema-Versionen an.
- Verwenden Sie diese Seite, um die Datenbank zu initialisieren oder zu migrieren, wenn erforderlich.
- Wählen Sie den D1-Plan aus, um den Verbrauch mit seiner Kapazität zu vergleichen.
- Optionale Funktionen wie die Ablaufzeit der Adressen oder fragmentierte Rohe-Mails können eine Schema-Migration erfordern.

[D1-Einstellungen](../ui/d1) · [Worker-Funktionsflaggen](../worker-vars)

[![Schema-Versionen und Speicherkapazität D1](/screenshots/database-de.webp)](/screenshots/database-de.webp)

- **Statistiken** zeigt die Gesamtzahlen der E-Mails, Adressen und Konten sowie die täglichen Entwicklungen.
- Wählen Sie einen Zeitraum aus, um Veränderungen in den eingehenden E-Mails, den ausgehenden E-Mails, den Registrierungen und neuen Adressen zu untersuchen.

[Details zu den Statistiken](./admin#statistics)

[![Admin-Statistiken mit täglichen Trends aus Beispieldaten](/screenshots/statistics-de.webp)](/screenshots/statistics-de.webp)

- In **Wartung** wählen Sie eine Reinigungskategorie und einen Alterstestwert aus.
- Überprüfen Sie es vor dem Ausführen der Reinigung oder der Aktivierung der Scheduled Task.
- Die geplante Reinigung erfordert einen Cron-Trigger für einen Worker.
- Policies decken alte Post, inaktive oder unbunden Postfächer sowie abgelaufene Adressen ab.

[Cron-Konfiguration](../worker-vars)

[![Wartungskontrollen für geplante oder manuelle Reinigung](/screenshots/cleanup-de.webp)](/screenshots/cleanup-de.webp)
