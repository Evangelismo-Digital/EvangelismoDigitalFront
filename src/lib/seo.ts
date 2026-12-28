import type { Metadata } from 'next'
import { DEFAULT_SHARE_IMAGE, SITE_NAME, absoluteUrl } from '@/lib/site'

export interface PageSeo {
  title: string
  description: string
  /** Root-relative path of the page, e.g. `/artigo/oMal`. */
  path: string
  /** Root-relative share image; the site default when absent. */
  image?: string
  imageAlt?: string
  ogType?: 'website' | 'article'
  datePublished?: string
  dateModified?: string
  author?: string
}

export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`

/** The articles feed, linked from every page (repeated here: a page's `alternates` replaces the layout's). */
export const FEED_LINK = { 'application/rss+xml': [{ url: '/feed.xml', title: `${SITE_NAME}: artigos` }] }

/** Title, description, canonical, Open Graph and Twitter tags for a page (the same set the SPA wrote). */
const toIso = (date?: string) => (date ? new Date(`${date}T00:00:00Z`).toISOString() : undefined)

export function buildMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  ogType = 'website',
  author = SITE_NAME,
  datePublished,
  dateModified,
}: PageSeo): Metadata {
  const titleText = TITLE_TEMPLATE.replace('%s', () => title)
  const url = absoluteUrl(path)
  const imageUrl = absoluteUrl(image ?? DEFAULT_SHARE_IMAGE)

  return {
    title: { absolute: titleText },
    description,
    authors: [{ name: author }],
    robots: { index: true, follow: true },
    alternates: { canonical: url, types: FEED_LINK },
    openGraph: {
      type: ogType,
      title: titleText,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'pt_BR',
      images: [{ url: imageUrl, ...(imageAlt && { alt: imageAlt }) }],
      ...(ogType === 'article' && {
        publishedTime: toIso(datePublished),
        modifiedTime: toIso(dateModified ?? datePublished),
        authors: [author],
      }),
    },
    twitter: {
      card: 'summary_large_image',
      title: titleText,
      description,
      images: [imageUrl],
    },
  }
}
