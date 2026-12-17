# Caixa de entrada do Miuix em três painéis

O Miuix exibe lado a lado a navegação pelas caixas de e-mail, a lista de mensagens e a mensagem selecionada. Inclui uma caixa de entrada unificada e um painel administrativo (`/admin`). A interface está disponível em chinês simplificado e inglês.

[![Caixa de entrada do Miuix em três painéis](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

Use seu Worker atual ou siga o [guia de início rápido](./quick-start) para implantar o backend. Importe o repositório em um novo projeto do Cloudflare Pages com estas configurações:

- Diretório raiz: `miuix_frontend`
- Comando de build: `npm run build`
- Diretório de saída: `dist`
- Variável de ambiente: `VITE_API_BASE=https://your-backend.example.com`

Substitua a URL de exemplo pela origem HTTPS do backend, sem `/api`. Após a implantação, abra a aba “Rede” nas ferramentas de desenvolvedor do navegador e recarregue a página inicial. Verifique se o backend responde com HTTP 200 e dados em JSON à solicitação para `/open_api/settings`.
