import { describe, expect, it } from 'vitest'
import { buildMetadata } from '@/lib/seo'
import { serializeJsonLd } from '@/lib/structuredData'
import { absoluteUrl } from '@/lib/site'

const article = {
  title: 'Deus existe?',
  description: 'Argumentos.',
  path: '/artigo/deusExiste',
  image: '/deus-existe.webp',
  imageAlt: 'Uma galáxia',
  ogType: 'article' as const,
  schemaType: 'Article' as const,
  datePublished: '2025-11-01',
  dateModified: '2025-12-06',
  author: 'Equipe',
}

describe('absoluteUrl', () => {
  it('joins root-relative and bare paths to the site origin', () => {
    expect(absoluteUrl('/privacidade')).toBe('https://www.findhope.digital/privacidade')
    expect(absoluteUrl('privacidade')).toBe('https://www.findhope.digital/privacidade')
  })
})

describe('buildMetadata', () => {
  it('writes the full title, canonical, Open Graph and Twitter tags', () => {
    expect(buildMetadata(article)).toEqual({
      title: { absolute: 'Deus existe? | Evangelismo Digital' },
      description: 'Argumentos.',
      authors: [{ name: 'Equipe' }],
      robots: { index: true, follow: true },
      alternates: {
        canonical: 'https://www.findhope.digital/artigo/deusExiste',
        types: { 'application/rss+xml': [{ url: '/feed.xml', title: 'Evangelismo Digital: artigos' }] },
      },
      openGraph: {
        type: 'article',
        title: 'Deus existe? | Evangelismo Digital',
        description: 'Argumentos.',
        url: 'https://www.findhope.digital/artigo/deusExiste',
        siteName: 'Evangelismo Digital',
        locale: 'pt_BR',
        images: [{ url: 'https://www.findhope.digital/deus-existe.webp', alt: 'Uma galáxia' }],
        publishedTime: '2025-11-01T00:00:00.000Z',
        modifiedTime: '2025-12-06T00:00:00.000Z',
        authors: ['Equipe'],
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Deus existe? | Evangelismo Digital',
        description: 'Argumentos.',
        images: ['https://www.findhope.digital/deus-existe.webp'],
      },
    })
  })

  it('defaults to a website page by the project, with the default share image', () => {
    const metadata = buildMetadata({ title: 'Página', description: 'd', path: '/x' })

    expect(metadata.authors).toEqual([{ name: 'Evangelismo Digital' }])
    expect(metadata.openGraph).toMatchObject({ type: 'website', images: [{ url: 'https://www.findhope.digital/default-article-image.webp' }] })
  })
})

describe('article dates', () => {
  it('stay out of the Open Graph tags of a page that is not an article', () => {
    const metadata = buildMetadata({ title: 'Página', description: 'd', path: '/x', datePublished: '2025-11-01', dateModified: '2025-12-06' })

    expect(metadata.openGraph).not.toHaveProperty('publishedTime')
    expect(metadata.openGraph).not.toHaveProperty('modifiedTime')
  })
})

describe('serializeJsonLd', () => {
  it('escapes "<" so the content can never close the script tag', () => {
    const json = serializeJsonLd({ description: '</script><script>alert(1)</script>' })

    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual({ description: '</script><script>alert(1)</script>' })
  })
})
