/** Article URLs before the descriptive slugs (2026-12): kept alive forever with a permanent redirect. */
const RENAMED_ARTICLES: Record<string, string> = {
  deusExiste: 'deus-existe',
  caminhos: 'todos-os-caminhos-levam-a-deus',
  oMal: 'se-deus-e-bom-por-que-existe-o-mal',
}

/** Home sections that became pages of their own (2026-12): their old `/?section=` links lead to the page. */
const SECTIONS_NOW_PAGES: Record<string, string> = {
  artigos: '/artigos',
  'encontre-uma-igreja': '/encontre-uma-igreja',
}

export interface PermanentRedirect {
  source: string
  has?: Array<{ type: 'query'; key: string; value: string }>
  destination: string
  statusCode: 301
}

/**
 * Redirects for next.config.ts. 301 rather than Next's default 308 for `permanent`: every crawler and old
 * client understands it, and links and search history carry over to the new URL.
 */
export function permanentRedirects(): PermanentRedirect[] {
  const articles = Object.entries(RENAMED_ARTICLES).map(
    ([oldSlug, newSlug]): PermanentRedirect => ({ source: `/artigo/${oldSlug}`, destination: `/artigo/${newSlug}`, statusCode: 301 }),
  )
  const sections = Object.entries(SECTIONS_NOW_PAGES).map(
    ([section, destination]): PermanentRedirect => ({
      source: '/',
      has: [{ type: 'query', key: 'section', value: section }],
      destination,
      statusCode: 301,
    }),
  )
  return [...articles, ...sections]
}
