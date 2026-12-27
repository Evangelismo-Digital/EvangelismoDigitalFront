# Página inicial do ApologetIA

A abertura leva a `/artigos` e `/encontre-uma-igreja`. A faixa temática apresenta perguntas sobre ciência e fé, arqueologia bíblica, defesa da fé e grandes questões. Cada artigo publicado indica seu tema. A equipe ainda não aprovou vídeos para a página.

O Apologist AI e o Reasonable Faith são recursos externos. A IA do ApologetIA aparece com o aviso “Em breve”, sem formulário de inscrição. A página conserva a busca por CEP, contato, preferências de acessibilidade e perguntas frequentes.

## SEO e desempenho

A página é pré-renderizada pelo Next.js. A ilustração usa `next/image` com tamanhos responsivos e prioridade alta. A fonte Lora é carregada por `next/font` somente na home e respeita a preferência de fonte legível.

O layout declara o modelo de título. A função `buildMetadata` usa o mesmo modelo para os títulos absolutos e sociais. A home tem URL canônica em `https://www.findhope.digital/`, palavras-chave próprias e imagem de compartilhamento de 1200 × 630 px. A descrição institucional alimenta o rodapé, o FAQ, o arquivo `/llms.txt` e o grafo JSON-LD. Os dados de `FAQPage` usam as mesmas perguntas e respostas visíveis.

## Identidade visual

- `public/apologetia.png` reproduz a assinatura tipográfica da plataforma em DM Sans e Sora para o campo `Organization.logo`. A prévia de compartilhamento fica em `public/apologetia-social.png`.
- O rodapé usa o [logo branco da FaithTech Brasil](https://www.faithtech.com.br/faithtech-lockup-white.png), salvo em `public/faithtech-white.png`. Os links levam ao [site nacional](https://www.faithtech.com.br/) e à [comunidade Rio–Niterói](https://www.faithtech.com/communities/rio---niteroi).
- A ilustração de abertura fica em `public/fe-e-razao.webp`. A ferramenta integrada ImageGen gerou a arte com o seguinte prompt.

> Standalone landscape 5:4 editorial illustration for a Christian apologetics website, no text at all. A beautifully engraved, substantial open Bible with a thin vermilion ribbon in the foreground, angled slightly, pages rendered with tiny indistinct ink line marks. A spectacular miniature ancient Holy Land landscape rises organically out of the open pages: layered craggy mountains, a few slender cypress trees, two ancient ruined fluted stone columns to the right. A simple small Christian cross silhouetted at the summit on the left. Behind the hills a large flat burnt-orange sun disk, surrounded by delicate dotted celestial orbit arcs with a tiny engraved Saturn and a few small four-point stars. Unified, airy, sophisticated contemporary printmaking composition, 19th century copperplate engraving with precise deep midnight navy hatching and stipple, warm parchment highlights, only one rich orange accent color for the sun and ribbon. Pure white background all around the isolated artwork, no paper sheet, no borders, no ground, no frame, no gradients, no lettering, no labels, no UI. Fill the canvas generously leaving a small clean white margin on all edges. Graceful, calm and timeless.
