# Cloudflare Email Routing {#cloudflare-email-routing}

> [!IMPORTANT] O domínio é um pré-requisito essencial para a implantação
> A recepção de e-mails neste projeto é **totalmente dependente** do Cloudflare Email Routing. Antes de implantar o Worker / Pages, você deve já ter:
>
> - Um domínio cujo DNS está hospedado na Cloudflare.
> - Roteamento de e-mail ativado nesse domínio no painel Cloudflare, com o `Email DNS records` fornecido.
>
> Após o Worker ser implantado, você também deve configurar uma regra de roteamento Catch-all que entregue e-mails para aquele Worker. Sem completar ambas as fases, **não será recebido nenhum e-mail de entrada nem código de verificação**, mesmo que a implantação do Worker / Pages seja bem-sucedida.

1. Na consola CF para o domínio correspondente em `Email Routing`, configure os `Email DNS records`. Se houver vários domínios, você precisa configurar os `Email DNS records` para cada domínio.

2. Antes de associar um endereço de e-mail ao seu Worker, você precisa habilitar o roteamento de e-mails e ter pelo menos um endereço de e-mail verificado (endereço de destino).

3. Em um domínio raiz, aponte o endereço Catch-all para o Worker implantado.

![e-mail](/readme_assets/email.png)

Para um subdomínio fixo, ative o Email Routing nesse subdomínio e crie uma regra para cada endereço exato. O Catch-all da Cloudflare está disponível no domínio raiz. Para subdomínios aleatórios, consulte a [configuração com MX curinga e Catch-all na raiz](./feature/subdomain).

[Cloudflare Email Routing](https://developers.cloudflare.com/email-service/configuration/subdomains/)
