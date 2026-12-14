import { BRAND_DESCRIPTION } from '@/content/brand'
import { publishedArticles } from '@/lib/publishedArticles'
import { SITE_NAME, SITE_URL } from '@/lib/site'

// Built once at build time from the published content (an experimental aid for AI systems, not a ranking factor).
export const dynamic = 'force-static'

/** /llms.txt (https://llmstxt.org): what the site is and where its main, public content lives. */
export function GET() {
  const articles = publishedArticles()
    .map(({ slug, frontmatter }) => `- [${frontmatter.title}](${SITE_URL}/artigo/${slug}): ${frontmatter.summary ?? frontmatter.description}`)
    .join('\n')

  const body = `# ${SITE_NAME}

> ${BRAND_DESCRIPTION}

Site em português do Brasil (pt-BR). Os artigos são escritos pelo Pr. Moacir Amaro e publicados pelo ${SITE_NAME}. A busca de igrejas usa as igrejas cadastradas pela equipe do projeto e o CEP informado pela pessoa.

## Páginas principais

- [Início](${SITE_URL}): o que é o ${SITE_NAME}, artigos, recursos, contato e perguntas frequentes.
- [Artigos](${SITE_URL}/artigos): todos os artigos, com um resumo de cada um.
- [Encontre uma igreja](${SITE_URL}/encontre-uma-igreja): busca por CEP das igrejas cadastradas mais próximas, a pé ou por transporte, com o caminho pelo Google Maps.

## Artigos

${articles}

## Opcional

- [Política de privacidade](${SITE_URL}/privacidade): quais dados o site coleta e por quê.
- [Feed RSS dos artigos](${SITE_URL}/feed.xml)
`

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
