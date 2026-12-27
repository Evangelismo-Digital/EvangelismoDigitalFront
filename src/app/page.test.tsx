import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import HomePage, { metadata } from '@/app/page'
import { renderWithProviders } from '@/test/render'
import { setUrl } from '@/test/nextNavigation'

// Next compiles the font at build time. Keep the requested font faces visible in the rendered test HTML.
vi.mock('next/font/google', () => ({
  Lora: ({ variable, subsets, weight, style, display }: Parameters<typeof import('next/font/google').Lora>[0] = {}) => ({
    variable: [variable, subsets, weight, style, display].flat().join(' '),
  }),
}))
vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

beforeEach(() => setUrl('/'))

describe('home page', () => {
  it('provides the Latin editorial font in both styles with fallback text while loading', () => {
    renderWithProviders(<HomePage />)

    const title = screen.getByRole('heading', { level: 1 })
    expect(title.closest('.--font-lora')).toHaveClass('latin', '500', 'normal', 'italic', 'swap')
  })

  it('says in its h1 and first paragraph what the site is and who it is for', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Respostas para as grandes questões da fé')
    const intro = screen.getByText('Explore a fé cristã com artigos e recursos selecionados pela nossa equipe. Encontre uma igreja perto de você.')
    expect(screen.getByRole('heading', { level: 1 }).compareDocumentPosition(intro) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('has every section, each a focusable scroll target with its h2, ending with the church search', () => {
    const { container } = renderWithProviders(<HomePage />)

    const ids = [...container.querySelectorAll('section[id]')].map((section) => section.id)
    expect(ids).toEqual(['temas', 'artigos', 'recursos', 'ia-conversacional', 'quem-somos', 'contato', 'perguntas-frequentes', 'encontre-uma-igreja'])
    const topics = within(screen.getByRole('region', { name: 'Temas da apologética cristã' }))
    expect(topics.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Ciência e Fé', 'Arqueologia Bíblica', 'Defesa da Fé', 'Grandes Questões',
    ])
    for (const item of topics.getAllByRole('listitem')) {
      expect(item).toHaveTextContent(/\?$/)
    }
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
    expect(finder).toHaveTextContent('Informe seu CEP e e-mail e escolha se vai a pé ou por transporte. Veja as igrejas cadastradas mais próximas e como chegar até elas.')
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

    const articles = screen.getByRole('region', { name: 'Artigos' })
    expect(articles).toHaveTextContent('Pr. Moacir Amaro')
    for (const title of within(articles).getAllByRole('heading', { level: 3 })) {
      expect(title).toHaveClass('font-editorial')
    }
    expect(within(articles).getByText('Ciência e Fé')).toBeVisible()
    expect(within(articles).getByText('Defesa da Fé')).toBeVisible()
    expect(within(articles).getByText('Grandes Questões')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Deus existe?' })).toHaveAttribute('href', '/artigo/deus-existe')
    expect(screen.getByRole('link', { name: 'Todos os caminhos levam a Deus?' })).toHaveAttribute('href', '/artigo/todos-os-caminhos-levam-a-deus')
    expect(screen.getByRole('link', { name: 'Se Deus é bom, por que o mal existe?' })).toHaveAttribute('href', '/artigo/se-deus-e-bom-por-que-existe-o-mal')
  })

  it('distinguishes the forthcoming assistant from the only two approved external resources', () => {
    renderWithProviders(<HomePage />)

    const preview = within(screen.getByRole('region', { name: 'IA conversacional' }))
    expect(preview.getByText('Em breve')).toBeVisible()
    expect(preview.getByText('No futuro, traremos aqui uma IA treinada em defesa da fé cristã, ciência e fé e outras grandes questões do cristianismo.')).toBeVisible()
    expect(preview.queryByRole('textbox')).toBeNull()
    const resources = within(screen.getByRole('region', { name: 'Recursos externos' }))
    expect(resources.getAllByRole('link').map((link) => link.getAttribute('href')).sort()).toEqual([
      'https://apologist.ai/', 'https://pt.reasonablefaith.org/artigos/',
    ])
  })

  it('opens the external resources in a new tab and says so', () => {
    renderWithProviders(<HomePage />)

    const resource = screen.getByRole('link', { name: /Apologist AI/ })
    expect(resource).toHaveTextContent('IA de terceiros')
    expect(resource).toHaveTextContent(/dúvidas e objeções à fé cristã/)
    expect(screen.getByRole('link', { name: /Reasonable Faith/ })).toHaveTextContent(/ressurreição de Cristo/)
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
    expect(questions).toContain('A IA do ApologetIA já está disponível?')

    const scripts = container.querySelectorAll('script[type="application/ld+json"]')
    expect(scripts).toHaveLength(1)
    const graph = JSON.parse(scripts[0].textContent!)['@graph'] as Array<Record<string, unknown>>
    expect(graph.map((node) => node['@type'])).toEqual(['Organization', 'WebSite', ['WebPage', 'FAQPage']])
    expect((graph[2].mainEntity as Array<{ name: string }>).map((question) => question.name)).toEqual(questions)
  })

  it('has a title and description that say what the site offers', () => {
    expect(metadata.title).toEqual({ absolute: 'Apologética cristã e igrejas perto de você | ApologetIA' })
    expect(metadata.description).toBe(
      'Leia artigos de apologética cristã e explore a relação entre ciência e fé. Encontre uma igreja pelo CEP. IA conversacional em breve.',
    )
    expect(metadata.keywords).toEqual([
      'apologética cristã', 'ciência e fé', 'arqueologia bíblica', 'defesa da fé cristã', 'encontrar igrejas perto de mim', 'IA conversacional cristã',
    ])
    expect(metadata.openGraph?.images).toEqual([{
      url: 'https://www.findhope.digital/apologetia-social.png',
      alt: 'ApologetIA — Apologética cristã e igrejas perto de você',
    }])
    expect(metadata.alternates?.canonical).toBe('https://www.findhope.digital/')
  })
})
