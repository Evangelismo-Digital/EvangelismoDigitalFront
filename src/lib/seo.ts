import type { Metadata } from 'next'
import { DEFAULT_SHARE_IMAGE, SITE_LOCALE, SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site'

export interface PageSeo {
  title: string
  description: string
  /** Root-relative path of the page, e.g. `/artigo/oMal`. */
  path: string
  /** Root-relative share image; the site default when absent. */
  image?: string
  imageAlt?: string
  ogType?: 'website' | 'article'
  schemaType?: 'WebPage' | 'Article'
  datePublished?: string
  dateModified?: string
  author?: string
}

const fullTitle = (title: string) => `${title} | ${SITE_NAME}`

/** Title, description, canonical, Open Graph and Twitter tags for a page (the same set the SPA wrote). */
export function buildMetadata({ title, description, path, image, imageAlt, ogType = 'website', author = SITE_NAME }: PageSeo): Metadata {
  const titleText = fullTitle(title)
  const url = absoluteUrl(path)
  const imageUrl = absoluteUrl(image ?? DEFAULT_SHARE_IMAGE)

  return {
    title: { absolute: titleText },
    description,
    authors: [{ name: author }],
    robots: { index: true, follow: true },
    alternates: { canonical: url },
    openGraph: {
      type: ogType,
      title: titleText,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'pt_BR',
      images: [{ url: imageUrl, ...(imageAlt && { alt: imageAlt }) }],
    },
    twitter: {
      card: 'summary_large_image',
      title: titleText,
      description,
      images: [imageUrl],
    },
  }
}

const toIso = (date?: string) => (date ? new Date(date).toISOString() : undefined)

/** schema.org JSON-LD for a page; articles with a publication date also get dates, publisher and main entity. */
export function buildJsonLd({ title, description, path, image, imageAlt, schemaType = 'WebPage', datePublished, dateModified, author = SITE_NAME }: PageSeo): Record<string, unknown> {
  const url = absoluteUrl(path)
  const published = toIso(datePublished)
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    headline: fullTitle(title),
    description,
    image: {
      '@type': 'ImageObject',
      url: absoluteUrl(image ?? DEFAULT_SHARE_IMAGE),
      ...(imageAlt && { caption: imageAlt }),
    },
    url,
    inLanguage: SITE_LOCALE,
    author: { '@type': 'Organization', name: author },
  }

  if (schemaType === 'Article' && published) {
    jsonLd.datePublished = published
    jsonLd.dateModified = toIso(dateModified) ?? published
    jsonLd.publisher = {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
    }
    jsonLd.mainEntityOfPage = { '@type': 'WebPage', '@id': url }
  }

  return jsonLd
}

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so content can never close the tag. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
