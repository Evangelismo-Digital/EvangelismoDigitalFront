import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import HomePage, { metadata } from '@/app/page'
import { renderWithProviders } from '@/test/render'
import { setUrl } from '@/test/nextNavigation'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

beforeEach(() => setUrl('/'))

describe('home page', () => {
  it('says in its h1 and first paragraph what the site is and who it is for', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dúvidas sinceras merecem respostas claras')
    const intro = screen.getByText('O ApologetIA ajuda você a explorar dúvidas sobre a existência de Deus, a confiabilidade da Bíblia e outras grandes questões.')
    expect(screen.getByRole('heading', { level: 1 }).compareDocumentPosition(intro) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('has every section, each a focusable scroll target with its h2, ending with the church search', () => {
    const { container } = renderWithProviders(<HomePage />)

    const ids = [...container.querySelectorAll('section[id]')].map((section) => section.id)
    expect(ids).toEqual(['artigos', 'recursos', 'quem-somos', 'contato', 'perguntas-frequentes', 'encontre-uma-igreja'])
    // The FAQ sits inside its home section: one landmark, not a section nested in another.
    expect(screen.getAllByRole('region', { name: 'Perguntas frequentes' })).toHaveLength(1)
    for (const id of ids) {
      const section = container.querySelector(`#${id}`)!
      expect(section).toHaveAttribute('tabindex', '-1')
      expect(within(section as HTMLElement).getAllByRole('heading', { level: 2 })[0]).toBeInTheDocument()
    }
  })

  it('leads to the two main journeys: the articles and the church finder pages', () => {
    const { container } = renderWithProviders(<HomePage />)

    expect(screen.getByRole('link', { name: /Ler os artigos/ })).toHaveAttribute('href', '/artigos')
    expect(within(container.querySelector('#artigos') as HTMLElement).getByRole('link', { name: /Ver todos os artigos/ })).toHaveAttribute('href', '/artigos')
    expect(screen.getByRole('link', { name: /^Encontre uma igreja/ })).toHaveAttribute('href', '/encontre-uma-igreja')
  })

  it('ends with the church search itself, usable right there, as on its own page', () => {
    const { container } = renderWithProviders(<HomePage />)

    const finder = container.querySelector('section[id]:last-of-type') as HTMLElement
    expect(finder.id).toBe('encontre-uma-igreja')
    expect(within(finder).getByRole('heading', { level: 2, name: 'Encontre uma igreja perto de você' })).toBeInTheDocument()
    expect(within(finder).getByText('Comunidade')).toBeInTheDocument()
    expect(within(finder).getByLabelText('CEP', { exact: true })).toBeInTheDocument()
    expect(within(finder).getByRole('button', { name: /Buscar igrejas/ })).toHaveAttribute('type', 'submit')
    // One church search per page: the old teaser that linked away is gone.
    expect(screen.queryByRole('link', { name: /Buscar igrejas pelo CEP/ })).not.toBeInTheDocument()
  })

  it('shows the journeys as large (48px) buttons: articles filled, church finder outlined', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getByRole('link', { name: /Ler os artigos/ })).toHaveClass('h-12', 'bg-primary')
    expect(screen.getByRole('link', { name: /^Encontre uma igreja/ })).toHaveClass('h-12', 'border')
  })

  it('links every article card to its article, under the article’s own title', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getByRole('link', { name: 'Deus existe?' })).toHaveAttribute('href', '/artigo/deus-existe')
    expect(screen.getByRole('link', { name: 'Todos os caminhos levam a Deus?' })).toHaveAttribute('href', '/artigo/todos-os-caminhos-levam-a-deus')
    expect(screen.getByRole('link', { name: 'Se Deus é bom, por que o mal existe?' })).toHaveAttribute('href', '/artigo/se-deus-e-bom-por-que-existe-o-mal')
  })

  it('opens the external resources in a new tab and says so', () => {
    renderWithProviders(<HomePage />)

    const resource = screen.getByRole('link', { name: /Apologist AI/ })
    expect(resource).toHaveAttribute('href', 'https://apologist.ai/')
    expect(resource).toHaveAttribute('target', '_blank')
    expect(resource).toHaveAttribute('rel', 'noopener noreferrer')
    expect(resource).toHaveTextContent('(abre em uma nova aba)')
  })

  it('answers the common questions about the project and publishes the site, its organization and the FAQ', () => {
    const { container } = renderWithProviders(<HomePage />)

    const faq = within(container.querySelector('#perguntas-frequentes') as HTMLElement)
    const questions = faq.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    expect(questions).toContain('O que é o ApologetIA?')
    expect(questions).toContain('Quem escreve os artigos?')

    const scripts = container.querySelectorAll('script[type="application/ld+json"]')
    expect(scripts).toHaveLength(1)
    const graph = JSON.parse(scripts[0].textContent!)['@graph'] as Array<Record<string, unknown>>
    expect(graph.map((node) => node['@type'])).toEqual(['Organization', 'WebSite', ['WebPage', 'FAQPage']])
    expect((graph[2].mainEntity as Array<{ name: string }>).map((question) => question.name)).toEqual(questions)
  })

  it('has a title and description that say what the site offers', () => {
    expect(metadata.title).toEqual({ absolute: 'Respostas claras sobre Deus, a Bíblia e a fé | ApologetIA' })
    expect(metadata.description).toBe(
      'O ApologetIA ajuda você a explorar dúvidas sobre a existência de Deus, a confiabilidade da Bíblia e outras grandes questões.',
    )
    expect(metadata.alternates?.canonical).toBe('https://www.findhope.digital/')
  })
})
