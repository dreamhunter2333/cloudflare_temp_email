# Postfach verwenden {#mailbox-walkthrough}

## E-Mails lesen und finden {#read-and-find-mail}

- Öffnen Sie **Postfach → Posteingang** und wählen Sie eine Nachricht aus.
- Der Absender, der Betreff und die Vorschau helfen dabei, ähnliche Nachrichten zu unterscheiden.
- Die Suchbox filtriert die aktuelle Seite.
- Verwenden Sie Paginierung für ältere E-Mails, aktivieren Sie die automatische Aktualisierung für eingehende Nachrichten oder wählen Sie mehrere Nachrichten für Batch-Aktionen aus.
- Wenn die Leseverfolgung aktiviert ist, ermöglicht das Nachrichtenmenü es Ihnen, E-Mails als gelesen oder ungeöffnet markieren.

[![Posteingangsliste, ausgewählte Nachricht und Leseverwaltung](/screenshots/inbox-de.webp)](/screenshots/inbox-de.webp)

- Öffnen Sie **Mehr**, um die verfügbaren Nachrichtenaktionen zu sehen.
- Wenn aktiviert, erstellt **Zusammenfassen** eine Zusammenfassung und **Übersetzen** übersetzt die Nachricht vor Ort.
- Verwenden Sie **Original anzeigen**, um zur Originalnachricht zurückzukehren.
- Die automatische Extraktion von Codes und Links wird separat konfiguriert.

[AI-Extraktion, Zusammenfassungen und Übersetzungen](./ai-extract)

## Komponieren, antworten und versenden {#compose-reply-and-forward}

- Verwenden Sie **E-Mail senden**, um den Absender auszuwählen, den Empfänger und den Betreff einzugeben, und dann in Text oder HTML zu schreiben.
- Verwenden Sie **Antworten** oder **Weiterleiten** im Leser, um mit der ausgewählten Nachricht zu beginnen.
- Prüfen Sie **Postausgang** nach der Versendung.
- Der Site ist eine konfigurierte Versandmethode erforderlich, und die Postfach benötigt Zugriff auf den Versand.

[Versandkonfiguration](../config-send-mail) · [Versand-API](./send-mail-api)

[![Compose-Formular mit Angabe des Absenders, verbleibenden Krediten und des Editors](/screenshots/compose-de.webp)](/screenshots/compose-de.webp)

## Anhänge {#attachments}

- Öffnen Sie eine Nachricht, um deren Anhänge anzusehen und unterstützte Bilder vorzustellen.
- Wenn der Administrator S3 oder R2 konfiguriert hat, speichern Sie die Anhangdatei der Nachricht und öffnen anschließend **S3-Anhang**, um die gespeicherte Kopie herunterzuladen oder zu löschen.

[Speicherkonfiguration und beispielhafte Darstellung](./s3-attachment)

[![Speicherter Anhang mit Download- und Löschen-Controls](/screenshots/attachments-de.webp)](/screenshots/attachments-de.webp)

## Automatische Antworten {#automatic-replies}

- Öffnen Sie **Automatische Antwort**, aktivieren Sie die Regel, geben Sie den Anzeigenamen, Betreff und Antwort ein und speichern Sie sie.
- Lassen Sie den Sender-Filter leer, um alle Sender zu erfassen, oder geben Sie den erforderlichen Präfix oder regulären Ausdruck ein.
- Neue passende Nachrichten lösen die Antwort aus.

Aktivieren Sie `ENABLE_AUTO_REPLY` im Worker, bevor Sie die Postfachregel einrichten. Setzen Sie reguläre Ausdrücke zwischen Schrägstriche, etwa `/@example\.com$/`.

Automatische Antworten erfordern eine Message-ID. Intern weitergeleitete Kopien lösen die automatische Antwort des Zielpostfachs nicht aus.

[![Automatisches Antwortformular und Senderfilter](/screenshots/auto-reply-de.webp)](/screenshots/auto-reply-de.webp)

## Darstellung und Leselayout {#appearance-and-reading-layout}

- Verwenden Sie den Header, um das Farbschema oder die Sprache zu wechseln.
- **Darstellung** steuert die Breite des geteilten Fensters, den vollbreiten Liste-Modus, die Voransichtlinien und die Aktualisierungsintervalle.
- Der Hauptposteingang und der einfache Modus verwenden standardmäßig „Zurück“ und „Weiter“. Aktiviere **Gesamtzahl der Seiten anzeigen** unter **Darstellung**, um die genaue Anzahl abzufragen. Der Hauptposteingang zeigt dann am Desktop nummerierte Schaltflächen und auf Mobilgeräten ein Seitenzahlfeld sowie die Gesamtzahl der Seiten; im einfachen Modus bleiben die Schaltflächen erhalten und bei mehreren E-Mails werden die aktuelle Position und die Gesamtzahl angezeigt. Gibt ein älterer Worker `count` zurück, gilt dasselbe Verhalten. Die Einstellung wird im aktuellen Browser gespeichert.
- **Einfacher Modus** öffnet einen kompakten Leser.
- HTML-E-Mails werden getrennt von den Seitenstilen angezeigt.

[![Anordnung der Postfach, Vorherinformationen und Aktualisierungssteuerungen](/screenshots/appearance-de.webp)](/screenshots/appearance-de.webp)

[![Nachricht in der Kompaktansicht](/screenshots/simple-de.webp)](/screenshots/simple-de.webp)
