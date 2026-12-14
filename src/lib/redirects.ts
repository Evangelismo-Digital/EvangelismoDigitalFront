/** Article URLs before the descriptive slugs (2026-12): kept alive forever with a permanent redirect. */
const RENAMED_ARTICLES: Record<string, string> = {
  deusExiste: 'deus-existe',
  caminhos: 'todos-os-caminhos-levam-a-deus',
  oMal: 'se-deus-e-bom-por-que-existe-o-mal',
}

export interface PermanentRedirect {
  source: string
  destination: string
  statusCode: 301
}

/**
 * Redirects for next.config.ts. 301 rather than Next's default 308 for `permanent`: every crawler and old
 * client understands it, and links and search history carry over to the new URL.
 */
export function permanentRedirects(): PermanentRedirect[] {
  return Object.entries(RENAMED_ARTICLES).map(([oldSlug, newSlug]) => ({
    source: `/artigo/${oldSlug}`,
    destination: `/artigo/${newSlug}`,
    statusCode: 301,
  }))
}
