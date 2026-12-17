import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ArticleNotFound from '@/app/artigo/[artigoId]/not-found'
import ArticlePage, { generateMetadata, generateStaticParams } from '@/app/artigo/[artigoId]/page'
import { renderWithProviders } from '@/test/render'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

const params = (artigoId: string) => ({ params: Promise.resolve({ artigoId }) })

describe('article page', () => {
  it('is generated at build time for every article', () => {
    expect(generateStaticParams()).toEqual([{ artigoId: 'deus-existe' }, { artigoId: 'todos-os-caminhos-levam-a-deus' }, { artigoId: 'se-deus-e-bom-por-que-existe-o-mal' }])
  })

  it('renders the article, its call to action, the contact form and the church search', async () => {
    const { container } = renderWithProviders(await ArticlePage(params('todos-os-caminhos-levam-a-deus')))

    expect(screen.getByRole('heading', { level: 1, name: 'Todos os caminhos levam a Deus?' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(container.querySelector('[data-analytics-article]')).toContainElement(screen.getByRole('heading', { level: 2, name: 'O Farol e o Caminho Correto' }))
    expect(screen.getByText('Publicado em', { exact: false })).toHaveTextContent('Publicado em 1 de novembro de 2025')
    expect(screen.getByText('Atualizado em', { exact: false })).toHaveTextContent('Atualizado em 13 de dezembro de 2026')
    expect(screen.getByRole('img', { name: 'Imagem de uma mulher segurando a bíblia com as mãos' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Chega de andar perdido!' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Quer saber mais? Entre em contato hoje!' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Encontre uma igreja perto de você' })).toBeInTheDocument()
  })

  it('names its author and places itself under Início › Artigos', async () => {
    renderWithProviders(await ArticlePage(params('deus-existe')))

    expect(screen.getByText('Por Pr. Moacir Amaro')).toBeInTheDocument()
    const trail = screen.getByRole('navigation', { name: 'Trilha de navegação' })
    expect(within(trail).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Início', 'Artigos', 'Deus existe?'])
    expect(within(trail).getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/')
    expect(within(trail).getByRole('link', { name: 'Artigos' })).toHaveAttribute('href', '/artigos')
    expect(within(trail).getByText('Deus existe?')).toHaveAttribute('aria-current', 'page')
  })

  it('opens with its title and short description, with no "Em resumo" summary box', async () => {
    renderWithProviders(await ArticlePage(params('deus-existe')))

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Deus existe?')
    expect(screen.queryByRole('region', { name: 'Em resumo' })).not.toBeInTheDocument()
    expect(screen.queryByText('Em resumo')).not.toBeInTheDocument()
    // The summary text is no longer on the page.
    expect(screen.getByRole('article')).not.toHaveTextContent(/O artigo apresenta dois argumentos/)
  })

  it('lists its sections in a table of contents whose links land on the headings', async () => {
    const { container } = renderWithProviders(await ArticlePage(params('se-deus-e-bom-por-que-existe-o-mal')))

    const toc = screen.getByRole('navigation', { name: 'Neste artigo' })
    const links = within(toc).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      'Deus não criou o mundo assim',
      'O mal nasce da escolha livre',
      'Deus colocou um freio no mal',
      'Mas o mal tem prazo de validade',
    ])
    for (const link of links) {
      const target = container.querySelector(link.getAttribute('href')!)
      expect(target?.tagName).toBe('H2')
      expect(target).toHaveTextContent(link.textContent!)
    }
    expect(links[0]).toHaveAttribute('href', '#deus-nao-criou-o-mundo-assim')
  })

  it('suggests the other articles', async () => {
    renderWithProviders(await ArticlePage(params('deus-existe')))

    const related = screen.getByRole('region', { name: 'Leia também' })
    expect(within(related).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/artigo/todos-os-caminhos-levam-a-deus',
      '/artigo/se-deus-e-bom-por-que-existe-o-mal',
    ])
  })

  it('publishes one structured-data graph: the article, its author, its breadcrumb', async () => {
    const { container } = renderWithProviders(await ArticlePage(params('se-deus-e-bom-por-que-existe-o-mal')))

    const scripts = container.querySelectorAll('script[type="application/ld+json"]')
    expect(scripts).toHaveLength(1)
    const types = JSON.parse(scripts[0].textContent!)['@graph'].map((node: { '@type': string }) => node['@type'])
    expect(types).toEqual(['Organization', 'WebSite', 'Person', 'WebPage', 'BreadcrumbList', 'Article'])
  })

  it('has metadata from the frontmatter, including the author and the article dates', async () => {
    const metadata = await generateMetadata(params('se-deus-e-bom-por-que-existe-o-mal'))

    expect(metadata.title).toEqual({ absolute: 'Se Deus é bom, por que o mal existe? | ApologetIA' })
    expect(metadata.alternates?.canonical).toBe('https://www.findhope.digital/artigo/se-deus-e-bom-por-que-existe-o-mal')
    expect(metadata.authors).toEqual([{ name: 'Pr. Moacir Amaro' }])
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      publishedTime: '2025-11-01T00:00:00.000Z',
      modifiedTime: '2026-12-13T00:00:00.000Z',
      authors: ['Pr. Moacir Amaro'],
    })
  })

  it('answers 404 for an unknown slug, with the article message', async () => {
    await expect(ArticlePage(params('inexistente'))).rejects.toThrow('NEXT_NOT_FOUND')
    expect(await generateMetadata(params('inexistente'))).toEqual({})

    render(<ArticleNotFound />)
    expect(screen.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument()
    expect(screen.getByText('O artigo solicitado não existe.')).toBeInTheDocument()
  })
})
