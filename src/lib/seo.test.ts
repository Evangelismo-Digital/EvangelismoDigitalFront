import { describe, expect, it } from 'vitest'
import { buildJsonLd, buildMetadata, serializeJsonLd } from '@/lib/seo'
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
      alternates: { canonical: 'https://www.findhope.digital/artigo/deusExiste' },
      openGraph: {
        type: 'article',
        title: 'Deus existe? | Evangelismo Digital',
        description: 'Argumentos.',
        url: 'https://www.findhope.digital/artigo/deusExiste',
        siteName: 'Evangelismo Digital',
        locale: 'pt_BR',
        images: [{ url: 'https://www.findhope.digital/deus-existe.webp', alt: 'Uma galáxia' }],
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

describe('buildJsonLd', () => {
  it('describes an article with its dates, publisher and main entity', () => {
    expect(buildJsonLd(article)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Deus existe? | Evangelismo Digital',
      description: 'Argumentos.',
      image: { '@type': 'ImageObject', url: 'https://www.findhope.digital/deus-existe.webp', caption: 'Uma galáxia' },
      url: 'https://www.findhope.digital/artigo/deusExiste',
      inLanguage: 'pt-BR',
      author: { '@type': 'Organization', name: 'Equipe' },
      datePublished: '2025-11-01T00:00:00.000Z',
      dateModified: '2025-12-06T00:00:00.000Z',
      publisher: {
        '@type': 'Organization',
        name: 'Evangelismo Digital',
        logo: { '@type': 'ImageObject', url: 'https://www.findhope.digital/logo.png' },
      },
      mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://www.findhope.digital/artigo/deusExiste' },
    })
  })

  it('uses the publication date as the modification date when there is none', () => {
    expect(buildJsonLd({ ...article, dateModified: undefined }).dateModified).toBe('2025-11-01T00:00:00.000Z')
  })

  it('adds no article fields to a plain page, nor to an article without a publication date', () => {
    const page = buildJsonLd({ title: 'Página', description: 'd', path: '/x' })
    expect(page['@type']).toBe('WebPage')
    expect(page).not.toHaveProperty('datePublished')
    expect(page.image).toEqual({ '@type': 'ImageObject', url: 'https://www.findhope.digital/default-article-image.webp' })

    expect(buildJsonLd({ ...article, datePublished: undefined })).not.toHaveProperty('publisher')
  })
})

describe('serializeJsonLd', () => {
  it('escapes "<" so the content can never close the script tag', () => {
    const json = serializeJsonLd({ description: '</script><script>alert(1)</script>' })

    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual({ description: '</script><script>alert(1)</script>' })
  })
})
