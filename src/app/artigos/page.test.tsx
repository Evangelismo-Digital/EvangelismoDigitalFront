import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ArticlesPage, { metadata } from '@/app/artigos/page'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

const ARTICLES = [
  ['Deus existe?', '/artigo/deus-existe'],
  ['Todos os caminhos levam a Deus?', '/artigo/todos-os-caminhos-levam-a-deus'],
  ['Se Deus é bom, por que o mal existe?', '/artigo/se-deus-e-bom-por-que-existe-o-mal'],
]

const SUBTITLES = ['A razão pode nos levar a Deus?', 'Nem todos os caminhos levam aonde você pensa...', 'Uma resposta para a dor e o sofrimento no mundo']

describe('articles page (/artigos)', () => {
  it('says what the articles are about under one h1, with no lead paragraph', () => {
    render(<ArticlesPage />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Diversos artigos sobre ciência, razão e a fé cristã$/)
    expect(screen.queryByText(/Reflexões curtas que respondem/)).not.toBeInTheDocument()
  })

  it('lists every article with author, date and its short subtitle (no summary), each card one link named by its title', () => {
    render(<ArticlesPage />)

    const items = within(screen.getByRole('list', { name: 'Todos os artigos' })).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    items.forEach((item, index) => {
      const [title, href] = ARTICLES[index]
      expect(within(item).getByRole('heading', { level: 2, name: title })).toHaveClass('text-lg', 'font-semibold')
      expect(item).not.toHaveTextContent(/Ciência e Fé|Grandes Questões|Defesa da Fé/)
      // The whole card is the click target (a stretched link): one tab stop, no hidden duplicate link.
      expect(item.querySelectorAll('a')).toHaveLength(1)
      expect(within(item).getByRole('link', { name: title })).toHaveAttribute('href', href)
      const [byline, subtitle] = [...item.querySelectorAll('p')].map((paragraph) => paragraph.textContent)
      expect(byline).toBe('Por Pr. Moacir Amaro · Atualizado em 13 de dezembro de 2026')
      expect(subtitle).toBe(SUBTITLES[index])
    })
    expect(items[0]).not.toHaveTextContent(/argumento cosmológico/)
  })

  it('loads the first image right away (the largest paint on phones) and the others lazily', () => {
    render(<ArticlesPage />)

    const images = within(screen.getByRole('list', { name: 'Todos os artigos' })).getAllByRole('presentation')
    expect(images.map((image) => [image.getAttribute('loading'), image.getAttribute('fetchpriority')])).toEqual([
      ['eager', 'high'],
      ['lazy', null],
      ['lazy', null],
    ])
  })

  it('places itself under Início with a breadcrumb trail', () => {
    render(<ArticlesPage />)

    const trail = screen.getByRole('navigation', { name: 'Trilha de navegação' })
    expect(within(trail).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Início', 'Artigos'])
    expect(within(trail).getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/')
  })

  it('publishes the list as a CollectionPage whose ItemList matches what is shown', () => {
    const { container } = render(<ArticlesPage />)

    const graph = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph']
    const list = graph.find((node: { '@type': string }) => node['@type'] === 'ItemList')
    expect(graph.map((node: { '@type': string }) => node['@type'])).toContain('CollectionPage')
    expect(list.itemListElement.map((item: { name: string; url: string }) => [item.name, item.url.replace('https://www.findhope.digital', '')])).toEqual(ARTICLES)
  })

  it('has its own title, description and canonical URL', () => {
    expect(metadata.title).toEqual({ absolute: 'Diversos artigos sobre ciência, razão e a fé cristã | ApologetIA' })
    // The removed lead paragraph lives on as the meta description (search snippet).
    expect(metadata.description).toMatch(/^Reflexões curtas que respondem/)
    expect(metadata.alternates?.canonical).toBe('https://www.findhope.digital/artigos')
  })
})
