import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ArticlesPage, { metadata } from '@/app/artigos/page'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

const ARTICLES = [
  ['Deus existe?', '/artigo/deus-existe'],
  ['Todos os caminhos levam a Deus?', '/artigo/todos-os-caminhos-levam-a-deus'],
  ['Se Deus é bom, por que o mal existe?', '/artigo/se-deus-e-bom-por-que-existe-o-mal'],
]

describe('articles page (/artigos)', () => {
  it('says what the articles are about, answer first, under one h1', () => {
    render(<ArticlesPage />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Artigos sobre fé, Deus e o sentido da vida')
    expect(screen.getByText(/^Reflexões curtas que respondem/)).toBeInTheDocument()
  })

  it('lists every article with its summary, author and date, each linking to the article', () => {
    render(<ArticlesPage />)

    const items = within(screen.getByRole('list', { name: 'Todos os artigos' })).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    items.forEach((item, index) => {
      const [title, href] = ARTICLES[index]
      expect(within(item).getByRole('heading', { level: 2, name: title })).toBeInTheDocument()
      expect(within(item).getByRole('link', { name: title })).toHaveAttribute('href', href)
      expect(item).toHaveTextContent('Por Pr. Moacir Amaro · Atualizado em 13 de dezembro de 2026')
      // The second link to the article (the "Ler o artigo" arrow) is for the pointer only: hidden and out of the tab order.
      const arrow = item.querySelector('a[aria-hidden="true"]')
      expect(arrow).toHaveAttribute('href', href)
      expect(arrow).toHaveAttribute('tabindex', '-1')
    })
    expect(items[0]).toHaveTextContent(/argumento cosmológico/)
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
    expect(metadata.title).toEqual({ absolute: 'Artigos sobre fé, Deus e o sentido da vida | Evangelismo Digital' })
    expect(metadata.description).toMatch(/^Reflexões curtas que respondem/)
    expect(metadata.alternates?.canonical).toBe('https://www.findhope.digital/artigos')
  })
})
