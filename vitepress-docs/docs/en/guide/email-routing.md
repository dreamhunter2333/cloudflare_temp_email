# Cloudflare Email Routing

> [!IMPORTANT] A domain is a hard prerequisite for deployment
> Mail reception in this project is **entirely dependent on** Cloudflare Email Routing. Before deploying Worker / Pages, you must already have:
>
> - A domain whose DNS is hosted on Cloudflare.
> - Email Routing enabled on that domain in the Cloudflare dashboard, with the `Email DNS records` provisioned.
>
> After the Worker is deployed, you must also configure a Catch-all routing rule that delivers mail to that Worker. Without completing both phases, **no inbound mail and no verification code will ever be received**, even if the Worker / Pages deployment itself succeeds.

1. In the CF console for the corresponding domain under `Email Routing`, configure the `Email DNS records`. If there are multiple domains, you need to configure `Email DNS records` for each domain.

2. Before binding an email address to your Worker, you need to enable email routing and have at least one verified email address (destination address).

3. For an apex domain, direct its Catch-all address to the deployed Worker.

![email](/readme_assets/email.png)

For a fixed subdomain, enable Email Routing for that subdomain and set a rule for each exact mailbox address. Cloudflare’s Catch-all is available at the zone apex. For random subdomains, see the project’s [wildcard MX and apex Catch-all setup](./feature/subdomain).

[Cloudflare Email Routing](https://developers.cloudflare.com/email-service/configuration/subdomains/)
