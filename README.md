# Jornada de Fé — aplicativo

App de evangelização (PWA) em honra e glória de Jesus Cristo. Leve, gratuito e instalável no celular.

## Como abrir agora (no computador)
- Use o painel de **pré-visualização (Launch preview)** do editor, OU
- Dê dois cliques em `index.html` para abrir no navegador.

> Observação: aberto direto por `index.html` (file://), o app funciona normalmente, mas o modo offline (service worker) e a instalação só ativam quando o app é **hospedado** (servido por http/https).

## Como hospedar de graça (para usar no celular e compartilhar)
Qualquer um destes serviços gratuitos serve. Basta enviar a pasta `app/`:
- **Netlify** (netlify.com) — arrastar a pasta `app` na tela "Sites".
- **GitHub Pages** — subir a pasta num repositório e ativar Pages.
- **Cloudflare Pages** / **Vercel** — também gratuitos.

Depois é só abrir o link no celular e, no menu do navegador, escolher **"Adicionar à tela inicial"** — o app aparece com ícone, como um aplicativo comum.

## Estrutura dos arquivos
- `index.html` — a página do app.
- `styles.css` — aparência (com modo claro e escuro automáticos).
- `app.js` — a lógica: tela inicial, leitor de cápsulas, progresso salvo no aparelho.
- `data/capsulas.js` — **o conteúdo** (as cápsulas). É aqui que adicionamos novos textos.
- `manifest.webmanifest` — dados de instalação do app (nome, ícone, cores).
- `service-worker.js` — faz o app funcionar offline (quando hospedado).
- `icons/icon.svg` — o ícone do app.

## Conteúdo atual
- Trilha do Catecúmeno — **Movimento 1 (o querigma): 5 cápsulas** prontas.
- Movimentos 2 a 6: marcados como "em breve" (próximas etapas).

## Próximos passos possíveis
- Produzir o Movimento 2 (o Creio) e seguintes, adicionando em `data/capsulas.js`.
- Gerar ícones PNG (192/512) para melhor compatibilidade com lojas/Android.
- Hospedar e compartilhar o link.
