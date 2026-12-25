# Desenho de dezembro de 2026

Site e painel foram redesenhados em 25/12/2026. O banco (tabelas, permissões, Edge Functions) não mudou.

## Onde fica cada coisa

| O quê | Arquivo |
|---|---|
| Página pública | `src/public/render.ts` (casca e abertura) e `src/public/sections.ts` (uma função por seção) |
| Menu do celular | `src/public/menu.ts` e `src/styles/site/menu.css` |
| Links de WhatsApp, mapa e rota | `src/public/links.ts` |
| Entrada do texto e das fotos na tela | `src/public/reveal.ts` e `src/styles/site/motion.css` |
| Título, descrição, ícones e dados para buscadores | `src/public/seo.ts` |
| HTML pronto no servidor | `functions/_middleware.js` |
| Cores, letras e medidas | `src/styles/tokens.css` |
| Estilo do site | `src/styles/site/` (um arquivo por seção) |
| Painel: casca, telas e campos | `src/admin/render.ts`, `src/admin/views/`, `src/admin/fields.ts` |
| Estilo do painel | `src/styles/admin/` |
| Favicon e imagem do link compartilhado | `arte/` gera `public/favicon.svg`, os PNG e `public/og.jpg` |

## Cores e letras

Vinho `#561925`, vinho escuro `#30060d`, nude `#fbe9dd`, pele `#efd3c4`, papel `#fffdfb`. Títulos em Ortica, texto em Albert Sans. As duas são livres e ficam em `public/assets/fontes`, com a licença ao lado.

## Textos novos e o banco (edição `2026-12`)

O desenho novo veio com textos e fotos novos, e o banco ainda tinha os antigos. `src/lib/edition-2026-12.ts` guarda os pares "antigo, novo". `src/lib/edition.ts` troca um valor só quando ele ainda é exatamente o antigo: o que a Catarina já tiver mudado fica como está.

A troca vale para o site e para o painel. No primeiro salvamento, ou no botão "Gravar agora" do Início, o painel grava os textos novos no banco e marca `theme.edition = "2026-12"`. Depois disso o banco manda sozinho e a troca não roda mais.

## Abertura

`hero` em `cq_site_settings` aceita `image_url` (computador), `cutout_url` (a mesma foto sem o fundo, que faz a primeira linha do título passar por trás da modelo), `mobile_image_url`, `share_image_url`, `footer_title` e `footer_note`. Trocar a foto do computador limpa o recorte e a do celular, porque pertencem à foto antiga.

A mulher da abertura foi gerada por IA. As fotos de tratamento são de banco livre. A foto da Catarina é dela.

## WhatsApp

Os botões gerais usam o campo "WhatsApp dos botões principais", que pode ser um link de rastreio. Os de cada tratamento usam o telefone do site com a mensagem do tratamento. Antes, com o link de rastreio cadastrado, os botões de tratamento abriam o WhatsApp sem destinatário.

## Testar sem o banco de verdade

`npm run check` roda tipos, lint, testes e build. Para ver o painel sem senha, aponte `VITE_SUPABASE_URL` para um servidor local que responda como o Supabase.

## Voltar para o desenho antigo

```bash
git checkout antes-do-site-novo-2026-12-25
```

A tag guarda o código anterior inteiro. O conteúdo antigo continua no banco enquanto ninguém salvar pelo painel.
