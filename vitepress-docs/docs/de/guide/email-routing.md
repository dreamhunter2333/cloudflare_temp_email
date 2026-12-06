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

3. Konfigurieren Sie die `Catch-all address` in den Routing-Regeln der `Email Routing` jeder Domäne, um sie an `worker` zu senden.

![E-Mail](/readme_assets/email.png)

> [!WARNING] Subdomains müssen separat konfiguriert werden
> Wenn Sie E-Mails auf einem **Subdomain** erhalten möchten (z. B. `mail.example.com`), müssen Sie in der CF-Dashboard-Übersicht `Email Routing` auf **diese Subdomain** aktivieren und deren E-Mail-DNS-Records sowie die Catch-all-Regel separat konfigurieren. Die Aktivierung des E-Mail-Routing nur auf dem Apex-Domain **umfasst keine Subdomains**, und eine Subdomain **erbt nicht** die E-Mail-Routing-Konfiguration ihres Elterndomains – E-Mails an eine Subdomain, die nicht individuell aktiviert wurde, **werden nicht zugestellt**.
