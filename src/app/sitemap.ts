import type { MetadataRoute } from 'next'
import { articleSlugs, getArticle } from '@/lib/articles'
import { SITE_URL } from '@/lib/site'

/** Generated at build time: the home page, the privacy page and every article (dated by its frontmatter). */
export default function sitemap(): MetadataRoute.Sitemap {
  const buildDate = new Date().toISOString().split('T')[0]
  const articles: MetadataRoute.Sitemap = articleSlugs().flatMap((slug) => {
    const lastModified = getArticle(slug)?.frontmatter.dateModified
    return lastModified ? [{ url: `${SITE_URL}/artigo/${slug}`, lastModified, changeFrequency: 'monthly', priority: 0.8 }] : []
  })

  return [
    { url: SITE_URL, lastModified: buildDate, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/privacidade`, lastModified: buildDate, changeFrequency: 'yearly', priority: 0.3 },
    ...articles,
  ]
}
