import type { MetadataRoute } from 'next'
import { articleSlugs, getArticle } from '@/lib/articles'
import { SITE_URL } from '@/lib/site'

/** Generated at build time: every public page. Articles (and their listing) are dated by their frontmatter. */
export default function sitemap(): MetadataRoute.Sitemap {
  const buildDate = new Date().toISOString().split('T')[0]
  const articles = articleSlugs().flatMap((slug) => {
    const lastModified = getArticle(slug)?.frontmatter.dateModified
    return lastModified ? [{ slug, lastModified }] : []
  })
  const newestArticle = articles.map((article) => article.lastModified).sort().at(-1) ?? buildDate

  return [
    { url: SITE_URL, lastModified: buildDate, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/artigos`, lastModified: newestArticle, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/encontre-uma-igreja`, lastModified: buildDate, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/privacidade`, lastModified: buildDate, changeFrequency: 'yearly', priority: 0.3 },
    ...articles.map(
      ({ slug, lastModified }): MetadataRoute.Sitemap[number] => ({ url: `${SITE_URL}/artigo/${slug}`, lastModified, changeFrequency: 'monthly', priority: 0.8 }),
    ),
  ]
}
