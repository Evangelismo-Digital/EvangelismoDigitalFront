import { render, screen } from '@testing-library/react'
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

    expect(screen.getByRole('heading', { level: 1, name: 'Todos os Caminhos Levam a Deus?' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(container.querySelector('[data-analytics-article]')).toContainElement(screen.getByRole('heading', { level: 2, name: 'O Farol e o Caminho Correto' }))
    expect(screen.getByText('Publicado em', { exact: false })).toHaveTextContent('Publicado em 1 de novembro de 2025')
    expect(screen.getByText('Atualizado em', { exact: false })).toHaveTextContent('Atualizado em 6 de dezembro de 2025')
    expect(screen.getByRole('img', { name: 'Imagem de uma mulher segurando a bíblia com as mãos' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Chega de andar perdido!' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Quer saber mais? Entre em contato hoje!' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Encontre uma igreja perto de você' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Todos os artigos/ })).toHaveAttribute('href', '/?section=artigos')
  })

  it('renders the Article JSON-LD and metadata from the frontmatter', async () => {
    const { container } = renderWithProviders(await ArticlePage(params('se-deus-e-bom-por-que-existe-o-mal')))

    const jsonLd = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!)
    expect(jsonLd).toMatchObject({ '@type': 'Article', url: 'https://www.findhope.digital/artigo/se-deus-e-bom-por-que-existe-o-mal', datePublished: '2025-11-01T00:00:00.000Z' })
    const metadata = await generateMetadata(params('se-deus-e-bom-por-que-existe-o-mal'))
    expect(metadata.alternates?.canonical).toBe('https://www.findhope.digital/artigo/se-deus-e-bom-por-que-existe-o-mal')
    expect(metadata.openGraph).toMatchObject({ type: 'article' })
  })

  it('answers 404 for an unknown slug, with the article message', async () => {
    await expect(ArticlePage(params('inexistente'))).rejects.toThrow('NEXT_NOT_FOUND')
    expect(await generateMetadata(params('inexistente'))).toEqual({})

    render(<ArticleNotFound />)
    expect(screen.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument()
    expect(screen.getByText('O artigo solicitado não existe.')).toBeInTheDocument()
  })
})
