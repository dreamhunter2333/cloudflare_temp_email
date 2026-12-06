# Cloudflare Email Routing {#cloudflare-email-routing}

> [!IMPORTANT] Ein Domain ist eine harte Voraussetzung für die Implementierung
> Die E-Mail-Erkennung in diesem Projekt ist **vollständig von** Cloudflare Email Routing abhängig. Bevor Sie Worker / Pages deployen, müssen Sie bereits:
>
> - Ein Domain, deren DNS bei Cloudflare hostet.
> - E-Mail-Routing auf dieser Domäne im Cloudflare-Dashboard aktiviert, wobei das `Email DNS records` bereitgestellt wird.
>
> Nach dem Deployen des Workers müssen Sie auch eine Catch-all-Routing-Regel konfigurieren, die die E-Mails an diesen Worker übermittelt. Ohne die beiden Phasen abgeschlossen zu haben, **werden weder E-Mails noch Verifizierungscodes empfangen**, selbst wenn die Bereitstellung des Workers / Pages erfolgreich ist.

1. In der CF-Konsole für die entsprechende Domäne unter `Email Routing` konfigurieren Sie die `Email DNS records`. Wenn mehrere Domänen vorhanden sind, müssen Sie `Email DNS records` für jede Domäne konfigurieren.

2. Bevor Sie eine E-Mail-Adresse an Ihren Worker binden, müssen Sie die E-Mail-Routing-Funktion aktivieren und mindestens eine verifizierte E-Mail-Adresse (Zieladresse) haben.

3. Leiten Sie auf einer Hauptdomain die Catch-all-Adresse an den bereitgestellten Worker weiter.

![E-Mail](/readme_assets/email.png)

Aktivieren Sie für eine feste Subdomain Email Routing auf dieser Subdomain und richten Sie eine Regel für jede genaue Postfachadresse ein. Cloudflare bietet Catch-all für die Hauptdomain der Zone an. Für zufällige Subdomains siehe die [Einrichtung mit Wildcard-MX und Catch-all auf der Hauptdomain](./feature/subdomain).

[Cloudflare Email Routing](https://developers.cloudflare.com/email-service/configuration/subdomains/)
