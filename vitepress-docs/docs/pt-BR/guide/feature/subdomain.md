# Configurar e-mail em subdomínios {#configure-subdomain-email}

::: warning Nota
E-mails de subdomínio podem não conseguir enviar e-mails. Recomenda-se usar e-mails do domínio principal para envio e e-mails de subdomínio apenas para recebimento.

O canal de e-mail não é mais suportado. A referência abaixo se limita apenas à parte de recebimento.
:::

Referência

- [Configurar E-mail de Subdomínio](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/164#issuecomment-2082612710)

## Crie endereços de subdomínio de segundo nível aleatórios {#create-random-second-level-subdomain-addresses}

Se o roteamento de e-mails do domínio base já estiver configurado, você também pode permitir que os usuários criem caixas de correio
endereços com um subdomínio de segundo nível aleatório gerado automaticamente, por exemplo:

- Domínio base: `abc.com`
- Endereço criado: `name@x7k2p9q1.abc.com`

Isso é útil para a isolação de caixas de correio e para reduzir acessos repetidos ao mesmo endereço.

Adicione estas variáveis de trabalhador:

```toml
RANDOM_SUBDOMAIN_DOMAINS = ["abc.com"]
RANDOM_SUBDOMAIN_LENGTH = 8
```

- `RANDOM_SUBDOMAIN_DOMAINS`: domínios base que permitem subdomínios aleatórios ou inseridos manualmente
- `RANDOM_SUBDOMAIN_LENGTH`: comprimento da string aleatória, intervalo `1-63`, padrão `8`

As APIs create-address apenas geram um subdomínio aleatório quando a solicitação passa explicitamente por isso
`enableRandomSubdomain: true`. O frontend envia este campo quando a opção "habilitar subdomínio aleatório" estiver ativada
A opção está marcada. Se você chamar `/api/new_address` ou `/admin/new_address` por conta própria, inclua-a.
corpo da solicitação:

```json
{
  "name": "test",
  "domain": "abc.com",
  "enableRandomSubdomain": true
}
```

`domain` deve ser o domínio base configurado em `RANDOM_SUBDOMAIN_DOMAINS`, como `abc.com`.
Se você quiser criar um endereço sob um subdomínio específico, como `team.abc.com`, não passe
`enableRandomSubdomain: true`; use o fluxo de subdomínio direto abaixo em vez disso.

Para domínios base em `RANDOM_SUBDOMAIN_DOMAINS`, as páginas web e administrativas oferecem **Domain Normal**,
Use **Random Subdomain** e **Use Custom Subdomain** como modos de escolha única. No modo personalizado,
insira apenas `team`; o frontend combina como `team.abc.com`.

> [!NOTE]
> Esta funcionalidade apenas adiciona um subdomínio de segundo nível aleatório quando a caixa de correio é criada.
>
> Atualmente, não existe um switch de backend que force globalmente subdomínios aleatórios; chamadas de API que fazem
> Se não definir `enableRandomSubdomain: true`, o randômico não será feito automaticamente.

> [!IMPORTANT] Um registro MX DNS de wildcard é necessário para subdomínios aleatórios
> O trabalhador gera apenas endereços como `name@<random>.abc.com` — **mesmo que a mensagem realmente
> Chega depende inteiramente de DNS / Roteamento de E-mail sendo configurado para `*.abc.com`**, e
> O Roteamento de E-mails da Cloudflare **não** propaga a configuração do domínio base para subdomínios.
> Veja Cloudflare [Roteamento por e-mail — Subdomínios](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> documentação.
>
> Existem duas maneiras de fazer `*.abc.com` ser entregue:
>
> 1. **DNS-somente wildcard MX (melhor solução)** - Em seu DNS, copiem todos os MX existentes
>    registro em `abc.com`** para hospedar `*`, preservando cada registro em **Prioridade e valor alvo**.
>    Isso faz com que `*.abc.com` resolvam para os mesmos destinos MX do apex, de modo que a correspondência de e-mails ocorra
>    mesma zona de roteamento de e-mail da Cloudflare e é capturada pela regra Catch-all de apex que aponta para
>    no Worker. Nenhuma ação adicional do lado da Cloudflare é necessária.
> 2. **Painel do Cloudflare "Adicionar subdomínio"** — Adicione o subdomínio específico no Enviamento de E-mails
>    O painel de controle e a configuração de sua regra de roteamento DNS + Catch-all devem ser feitas separadamente. Isso abrange apenas o
>    Subdomínio específico que você adiciona, então não é adequado para subdomínios aleatórios.
>
> Para caixas de correio de subdomínio aleatório, a opção **(1)** é o caminho recomendado. Sem ela,
> A funcionalidade de subdomínio aleatório parecerá funcionar na UI, mas os e-mails de entrada nunca chegarão ao
> Trabalhador.
>
> Problema de referência: [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035)

## Deixe as APIs especificar outros subdomínios diretamente {#let-apis-specify-other-subdomains-directly}

Se um domínio base não estiver em `RANDOM_SUBDOMAIN_DOMAINS`, mas os chamadores da API ainda precisam criar
Endereços como `team.abc.com` diretamente, habilitar:

```toml
ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH = true
```

Quando isso é ativado, desde que `abc.com` esteja na lista de domínios base permitidos, o seguinte
Os endereços podem ser criados por meio de `/api/new_address` ou `/admin/new_address`:

- `name@team.abc.com`
- `name@dev.team.abc.com`

> [!NOTE]
> Esta chave apenas relaxa a validação do domínio da API create-address. Ela não altera o frontend.
> Escopo do domínio ou crie rotas de e-mail de subdomínio da Cloudflare para você.
>
> Se o painel de administrador já salvaru uma sobreposição uma vez, você pode revertê-la para **Seguir Variável de Ambiente** para limpar a sobreposição e retornar ao comportamento de fallback do ambiente.
