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

3. Configure o `Catch-all address` nas regras de roteamento do `Email Routing` de cada domínio para enviar para `worker`.

![e-mail](/readme_assets/email.png)

> [!WARNING] Os subdomínios devem ser configurados separadamente
> Se você quer receber e-mails em um **subdomínio** (por exemplo, `mail.example.com`), você deve ativar `Email Routing` em **Esse subdomínio.** no painel CF e configurar seus registros DNS de e-mail e regra Catch-all separadamente. Ativar o roteamento de e-mails apenas no domínio principal **não abrange subdomínios**, e um subdomínio **não herda** a configuração de roteamento de e-mails do domínio pai — e-mails enviados para um subdomínio que não foi ativado individualmente **falharão na entrega**.
