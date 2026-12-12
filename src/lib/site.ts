/** Canonical origin of the published site (also in robots.txt and the sitemap). */
export const SITE_URL = 'https://www.findhope.digital'
export const SITE_NAME = 'Evangelismo Digital'
export const DEFAULT_SHARE_IMAGE = '/default-article-image.webp'
export const SITE_LOCALE = 'pt-BR'

/** `/path` (or `path`) → absolute URL on the published site. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}
