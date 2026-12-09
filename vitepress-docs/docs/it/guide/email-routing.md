# Cloudflare Email Routing {#cloudflare-email-routing}

> [!IMPORTANT] Un dominio è un prerequisito difficile per la distribuzione
> La ricezione di posta in questo progetto è **interamente dipendente** Cloudflare Email Routing. Prima di dispiegare Worker / Pagine, devi già avere:
>
> - Un dominio il cui DNS è ospitato su Cloudflare .
> - Email Routing abilitato su quel dominio nel cruscotto Cloudflare, con il fornito `Email DNS records`.
>
> Dopo il Worker è distribuito, è anche necessario configurare una regola di routing Catch-all che consegna la posta a questo Worker. Senza completare entrambe le fasi, **nessuna posta in entrata e nessun codice di verifica sarà mai ricevuto**anche se Worker / La distribuzione delle pagine ha successo.

1. Nella console CF per il dominio corrispondente sotto `Email Routing` , configurare `Email DNS records` . Se ci sono più domini, è necessario configurare `Email DNS records` per ogni dominio.

2. Prima di legare un indirizzo e-mail al tuo Worker , è necessario abilitare il routing e-mail e avere almeno un indirizzo e-mail verificato (indirizzo di destinazione).

3. Per un dominio apex, dirigere il suo indirizzo Catch-all al Worker schierato .

![e-mail](/readme_assets/email.png)

Per un sottodominio fisso, abilitare Email Routing per quel sottodominio e impostare una regola per ogni indirizzo e-mail esatto. CloudflareIl Catch-all è disponibile presso l’apice della zona. Per i sottodomini casuali, vedere il progetto [wildcard MX e apex Catch-all setup](./feature/subdomain).

[Cloudflare Email Routing](https://developers.cloudflare.com/email-service/configuration/subdomains/)
