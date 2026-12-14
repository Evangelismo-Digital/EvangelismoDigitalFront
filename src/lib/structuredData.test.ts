import { describe, expect, it } from 'vitest'
import {
  ORGANIZATION_ID,
  WEBSITE_ID,
  articlePageGraph,
  collectionPageGraph,
  homePageGraph,
  pageGraph,
} from '@/lib/structuredData'

type Node = Record<string, unknown> & { '@id'?: string; '@type'?: string | string[] }

const nodes = (graph: { '@graph': unknown[] }) => graph['@graph'] as Node[]
const ofType = (graph: { '@graph': unknown[] }, type: string) => nodes(graph).filter((node) => [node['@type']].flat().includes(type))
const one = (graph: { '@graph': unknown[] }, type: string) => {
  const found = ofType(graph, type)
  expect(found, `${type} nodes`).toHaveLength(1)
  return found[0]
}

/** Every `{ "@id": ... }` reference in the graph points at a node defined in the same graph. */
function expectReferencesResolve(graph: { '@graph': unknown[] }) {
  const defined = new Set(nodes(graph).map((node) => node['@id']))
  const references: string[] = []
  const walk = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(walk)
    else if (value && typeof value === 'object') {
      const entries = Object.entries(value as Record<string, unknown>)
      if (entries.length === 1 && entries[0][0] === '@id') references.push(entries[0][1] as string)
      else entries.forEach(([, child]) => walk(child))
    }
  }
  nodes(graph).forEach((node) => Object.entries(node).forEach(([key, child]) => key !== '@id' && walk(child)))
  expect(references.length).toBeGreaterThan(0)
  for (const reference of references) expect(defined, `unresolved ${reference}`).toContain(reference)
}

const article = {
  slug: 'deus-existe',
  title: 'Deus Existe?',
  description: 'Uma análise das evidências.',
  image: '/deus-existe.webp',
  imageAlt: 'Uma galáxia',
  datePublished: '2025-11-01',
  dateModified: '2025-12-06',
  author: 'Pr. Moacir Amaro',
}

describe('the organization', () => {
  it('is one entity with a stable id, its description, logo and only real public profiles', () => {
    const organization = one(homePageGraph(), 'Organization')

    expect(organization).toMatchObject({
      '@id': 'https://www.findhope.digital/#organization',
      name: 'Evangelismo Digital',
      url: 'https://www.findhope.digital',
      logo: { '@type': 'ImageObject', url: 'https://www.findhope.digital/logo.png' },
      sameAs: ['https://www.tiktok.com/@digitalevangelism1'],
    })
    expect(organization.description).toMatch(/^O Evangelismo Digital é um projeto cristão/)
    expect(ORGANIZATION_ID).toBe('https://www.findhope.digital/#organization')
  })
})

describe('home page graph', () => {
  it('describes the site, its publisher and the home page, in Brazilian Portuguese', () => {
    const graph = homePageGraph()

    expect(graph['@context']).toBe('https://schema.org')
    expect(one(graph, 'WebSite')).toMatchObject({ '@id': WEBSITE_ID, url: 'https://www.findhope.digital', inLanguage: 'pt-BR', publisher: { '@id': ORGANIZATION_ID } })
    expect(one(graph, 'WebPage')).toMatchObject({
      '@id': 'https://www.findhope.digital/#webpage',
      url: 'https://www.findhope.digital',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': ORGANIZATION_ID },
      inLanguage: 'pt-BR',
    })
    expectReferencesResolve(graph)
  })
})

describe('article page graph', () => {
  const graph = articlePageGraph(article)

  it('makes the article the main entity of its page, written by its author and published by the organization', () => {
    expect(one(graph, 'Article')).toMatchObject({
      '@id': 'https://www.findhope.digital/artigo/deus-existe#article',
      headline: 'Deus Existe?',
      description: 'Uma análise das evidências.',
      image: { '@type': 'ImageObject', url: 'https://www.findhope.digital/deus-existe.webp', caption: 'Uma galáxia' },
      datePublished: '2025-11-01T00:00:00.000Z',
      dateModified: '2025-12-06T00:00:00.000Z',
      inLanguage: 'pt-BR',
      author: { '@id': 'https://www.findhope.digital/#autor-moacir-amaro' },
      publisher: { '@id': ORGANIZATION_ID },
      mainEntityOfPage: { '@id': 'https://www.findhope.digital/artigo/deus-existe#webpage' },
      isPartOf: { '@id': WEBSITE_ID },
    })
  })

  it('names the author as a person, with the title he goes by', () => {
    expect(one(graph, 'Person')).toEqual({
      '@type': 'Person',
      '@id': 'https://www.findhope.digital/#autor-moacir-amaro',
      name: 'Moacir Amaro',
      honorificPrefix: 'Pr.',
    })
  })

  it('places the page under Início › Artigos with a breadcrumb trail', () => {
    expect(one(graph, 'BreadcrumbList')).toMatchObject({
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: 'https://www.findhope.digital' },
        { '@type': 'ListItem', position: 2, name: 'Artigos', item: 'https://www.findhope.digital/artigos' },
        { '@type': 'ListItem', position: 3, name: 'Deus Existe?', item: 'https://www.findhope.digital/artigo/deus-existe' },
      ],
    })
    expect(one(graph, 'WebPage')).toMatchObject({ breadcrumb: { '@id': 'https://www.findhope.digital/artigo/deus-existe#breadcrumb' } })
  })

  it('has every reference defined in the same graph', () => {
    expectReferencesResolve(graph)
  })

  it('rejects an author it does not know instead of inventing one', () => {
    expect(() => articlePageGraph({ ...article, author: 'Fulano' })).toThrow('Unknown author "Fulano"')
  })
})

describe('collection page graph (/artigos)', () => {
  it('lists the articles in order as the page’s main entity', () => {
    const graph = collectionPageGraph({
      path: '/artigos',
      name: 'Artigos',
      description: 'Todos os artigos.',
      items: [
        { name: 'Deus existe?', path: '/artigo/deus-existe' },
        { name: 'Se Deus é bom, por que existe o mal?', path: '/artigo/se-deus-e-bom-por-que-existe-o-mal' },
      ],
    })

    expect(one(graph, 'CollectionPage')).toMatchObject({ url: 'https://www.findhope.digital/artigos', mainEntity: { '@id': 'https://www.findhope.digital/artigos#itemlist' } })
    expect(one(graph, 'ItemList')).toMatchObject({
      numberOfItems: 2,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Deus existe?', url: 'https://www.findhope.digital/artigo/deus-existe' },
        { '@type': 'ListItem', position: 2, name: 'Se Deus é bom, por que existe o mal?', url: 'https://www.findhope.digital/artigo/se-deus-e-bom-por-que-existe-o-mal' },
      ],
    })
    expect(one(graph, 'BreadcrumbList')).toMatchObject({ itemListElement: [{ name: 'Início' }, { name: 'Artigos', item: 'https://www.findhope.digital/artigos' }] })
    expectReferencesResolve(graph)
  })
})

describe('FAQ', () => {
  it('makes a page with visible questions and answers an FAQPage, with the questions as its main entity', () => {
    const faq = [
      { question: 'Como encontrar uma igreja?', answer: 'Digite o seu CEP.' },
      { question: 'Quanto custa?', answer: 'Nada.' },
    ]
    const graph = pageGraph({ path: '/encontre-uma-igreja', name: 'Encontre uma igreja', description: 'd', breadcrumb: 'Encontre uma igreja', faq })

    expect(one(graph, 'FAQPage')).toMatchObject({
      '@id': 'https://www.findhope.digital/encontre-uma-igreja#webpage',
      '@type': ['WebPage', 'FAQPage'],
      mainEntity: [
        { '@type': 'Question', name: 'Como encontrar uma igreja?', acceptedAnswer: { '@type': 'Answer', text: 'Digite o seu CEP.' } },
        { '@type': 'Question', name: 'Quanto custa?', acceptedAnswer: { '@type': 'Answer', text: 'Nada.' } },
      ],
    })
    expectReferencesResolve(graph)
  })

  it('keeps a page without questions a plain WebPage', () => {
    const graph = pageGraph({ path: '/privacidade', name: 'Política de privacidade', description: 'd', breadcrumb: 'Política de privacidade' })

    expect(ofType(graph, 'FAQPage')).toHaveLength(0)
    expect(one(graph, 'WebPage')).not.toHaveProperty('mainEntity')
  })
})

describe('ids and optional parts', () => {
  it('names the site and the home page off https://host/, like every site-wide id', () => {
    expect(WEBSITE_ID).toBe('https://www.findhope.digital/#website')
    expect(one(homePageGraph(), 'WebPage')['@id']).toBe('https://www.findhope.digital/#webpage')
  })

  it('describes the home page with the brand name and definition when given nothing else', () => {
    expect(one(homePageGraph(), 'WebPage')).toMatchObject({
      name: 'Evangelismo Digital',
      description: expect.stringMatching(/^O Evangelismo Digital é um projeto cristão/) as unknown,
    })
  })

  it('keeps a page with an empty question list a plain WebPage', () => {
    const page = one(pageGraph({ path: '/x', name: 'X', description: 'd', faq: [] }), 'WebPage')

    expect(page['@type']).toBe('WebPage')
    expect(page).not.toHaveProperty('mainEntity')
  })

  it('gives a page without a breadcrumb name no trail', () => {
    const graph = pageGraph({ path: '/x', name: 'X', description: 'd' })

    expect(nodes(graph).map((node) => node['@type'])).toEqual(['Organization', 'WebSite', 'WebPage'])
    expect(one(graph, 'WebPage')).not.toHaveProperty('breadcrumb')
  })

  it('dates an article never revised by its publication', () => {
    const graph = articlePageGraph({ ...article, dateModified: undefined })

    expect(one(graph, 'Article')).toMatchObject({ datePublished: '2025-11-01T00:00:00.000Z', dateModified: '2025-11-01T00:00:00.000Z' })
  })

  it('names no person for an article without an author', () => {
    const graph = articlePageGraph({ ...article, author: undefined })

    expect(nodes(graph).map((node) => node['@type'])).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList', 'Article'])
    expect(one(graph, 'Article')).not.toHaveProperty('author')
    expectReferencesResolve(graph)
  })
})
