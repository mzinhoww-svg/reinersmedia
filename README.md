# reinersmedia

Arquivos do portal **reiners.agency**: o site da Reiners Media, estúdio de podcast e vídeo em Cuiabá/MT.

O site é **estático**: HTML, CSS e JavaScript puros, sem build e sem dependências. Basta servir a pasta raiz.

## Estrutura

| Caminho | URL | O que é |
|---|---|---|
| `index.html` | `/` | Home: topo com vídeo, escada de produtos, como trabalhamos, eventos, Sala de Decisão, cenários, perguntas frequentes e contato |
| `solo/index.html` | `/solo/` | Reiners Solo e programa Fundadores (link da bio do Instagram) |
| `entrevista/index.html` | `/entrevista/` | Reiners Entrevista, no estúdio ou na empresa |
| `programa/index.html` | `/programa/` | Programa da Marca (Essencial e Completo), Plano Presença, campanhas |
| `eventos/index.html` | `/eventos/` | Estúdio no Evento: como funciona, pacotes, calendário 2027 e briefing |
| `sala-de-decisao/index.html` | `/sala-de-decisao/` | Programa Sala de Decisão |
| `estudio/index.html` | `/estudio/` | Cenários, bastidores, Hora de Estúdio e endereço |
| `contato/index.html` | `/contato/` | Formulário que monta a mensagem do WhatsApp |
| `privacidade/index.html` | `/privacidade/` | Política de privacidade (LGPD, cookies, Apollo) |
| `404.html` | qualquer endereço inexistente | Página "Essa página saiu do ar" |
| `robots.txt`, `sitemap.xml` | | SEO |
| `assets/css/site.css` | | Estilo único do site |
| `assets/js/site.js` | | Script único: menu, vídeo, carrossel, formulários, barra de cookies, medição |
| `assets/img/` | | Fotos (WebP), logo da Sala de Decisão, favicon, imagens de compartilhamento |
| `assets/fonts/` | | Cormorant Garamond e DM Sans em WOFF2, auto-hospedadas |
| `assets/video/` | | `hero.mp4` (1280px) e `hero-640.mp4` (celular) |
| `mobile/index.html` | `/mobile` | Versão vertical antiga, arquivo único autocontido. Não faz parte do site novo e não foi alterada. |

## Caminhos

Todos os links e arquivos usam **caminhos absolutos a partir da raiz** (`/assets/css/site.css`, `/eventos/`). Assim a mesma folha de estilo funciona em `/`, em `/solo/` e na `404.html`, que o servidor entrega em qualquer pasta.

Consequência: o site precisa ser servido na **raiz de um domínio** (ex.: `reiners.agency`, `www.reiners.agency` ou `projeto.vercel.app`). Abrir o arquivo direto do disco (`file://`) ou publicar numa subpasta (ex.: `usuario.github.io/reinersmedia/`) quebra os caminhos. No GitHub Pages, use um domínio próprio.

## Prévia local

```bash
cd reinersmedia
python3 -m http.server 8000
# abra http://localhost:8000/
```

O `http.server` do Python não usa a `404.html`; para ver a página de erro, abra `http://localhost:8000/404.html`.

## Como publicar

Qualquer hospedagem estática serve. Não há comando de build; a pasta de publicação é a raiz do repositório.

- **Vercel**: importar o repositório, Framework Preset "Other", sem build command, output directory `.` (raiz). A `404.html` na raiz é usada automaticamente.
- **Netlify**: importar o repositório, build command vazio, publish directory `.`. A `404.html` na raiz é usada automaticamente.
- **GitHub Pages**: Settings > Pages > Deploy from a branch, pasta `/ (root)`, com domínio próprio (veja "Caminhos"). A `404.html` na raiz é usada automaticamente.
- **Outras (cPanel, S3, Cloudflare Pages)**: enviar tudo menos `.git`, e configurar a `404.html` como página de erro se a hospedagem pedir.

Depois de publicar, apontar o DNS de `reiners.agency` para a hospedagem escolhida.

## Configuração (assets/js/site.js)

No topo do `site.js` há um objeto `CONFIG`:

| Chave | Para quê |
|---|---|
| `apolloAppId` | appId do rastreador de visitantes do Apollo. Depois de preencher, descomentar `loadApollo()` em `onAccepted()`. Só carrega depois do aceite na barra de cookies. |
| `ga4Id` | ID de medição do GA4. Só carrega depois do aceite. |
| `vagasFundador` | `null` não mostra contagem; um número mostra "Restam N vagas"; `0` troca o bloco por "Vagas de Fundador esgotadas" e o preço para R$ 790. |
| `depoimentos` | Lista de depoimentos autorizados por escrito. Vazia = bloco escondido. |
| `trailerYoutubeId` | ID do trailer da Sala de Decisão. Vazio = bloco escondido. O player só carrega depois do clique. |
| `episodios` | Episódios publicados da Sala de Decisão. Vazio = "Primeiros episódios em janeiro de 2027". |

A escolha de cookies fica em `localStorage` na chave `rm-consent` (`accepted` ou `rejected`).

## Formulários

Não há backend. Os formulários de contato e de briefing de evento validam os campos no navegador, montam o texto e abrem `https://wa.me/5565999207108?text=...` (texto com `encodeURIComponent`). Nada fica salvo no site.

## Medição

Cliques em links do WhatsApp disparam `whatsapp_click` (com `produto` e `secao`, vindos de `data-produto` e `data-secao`), envios de formulário disparam `form_submit` e cliques no YouTube disparam `youtube_click`. Os eventos vão para `window.dataLayer` e para o GA4, se configurado e aceito.

## Pendências

- Horário de atendimento do estúdio (marcado com `TODO` no HTML e no JSON-LD).
- appId do Apollo e ID do GA4.
- Composição do Pacote Autoridade, do Plano Presença, da Temporada do Evento, do Expositor o Ano Todo e a diferença entre Programa Essencial e Completo.
- Data oficial da Expoagro 2027 (hoje é previsão, a confirmar com o Sindicato Rural).
- E-mail do encarregado de dados na política de privacidade.
- Fotos em alta resolução (as atuais são recortes do site antigo).
