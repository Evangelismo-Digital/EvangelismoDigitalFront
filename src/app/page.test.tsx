import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import HomePage, { metadata } from '@/app/page'
import { renderWithProviders } from '@/test/render'
import { setUrl } from '@/test/nextNavigation'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

beforeEach(() => setUrl('/'))

describe('home page', () => {
  it('has one h1 and every section the navigation links to, in order', () => {
    const { container } = renderWithProviders(<HomePage />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Respostas honestas para as grandes perguntas da vida')
    const ids = [...container.querySelectorAll('section[id]')].map((section) => section.id)
    expect(ids).toEqual(['artigos', 'recursos', 'quem-somos', 'contato', 'encontre-uma-igreja'])
    for (const id of ids) {
      const section = container.querySelector(`#${id}`)!
      expect(section).toHaveAttribute('tabindex', '-1')
      expect(within(section as HTMLElement).getByRole('heading', { level: 2 })).toBeInTheDocument()
    }
  })

  it('links every article card to its article and the hero to the two main journeys', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getByRole('link', { name: 'Deus existe?' })).toHaveAttribute('href', '/artigo/deus-existe')
    expect(screen.getByRole('link', { name: 'Todos os Caminhos levam a Deus?' })).toHaveAttribute('href', '/artigo/todos-os-caminhos-levam-a-deus')
    expect(screen.getByRole('link', { name: 'Se Deus é bom, por que existe o mal?' })).toHaveAttribute('href', '/artigo/se-deus-e-bom-por-que-existe-o-mal')
    expect(screen.getByRole('link', { name: /Ler os artigos/ })).toHaveAttribute('href', '/?section=artigos')
    expect(screen.getAllByRole('link', { name: /Encontre uma igreja/ })[0]).toHaveAttribute('href', '/?section=encontre-uma-igreja')
  })

  it('opens the external resources in a new tab and says so', () => {
    renderWithProviders(<HomePage />)

    const resource = screen.getByRole('link', { name: /Apologist AI/ })
    expect(resource).toHaveAttribute('href', 'https://apologist.ai/')
    expect(resource).toHaveAttribute('target', '_blank')
    expect(resource).toHaveAttribute('rel', 'noopener noreferrer')
    expect(resource).toHaveTextContent('(abre em uma nova aba)')
  })

  it('renders the WebPage JSON-LD and the recorded metadata', () => {
    const { container } = renderWithProviders(<HomePage />)

    const jsonLd = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!)
    expect(jsonLd).toMatchObject({ '@type': 'WebPage', headline: 'Razão & Fé | Evangelismo Digital', url: 'https://www.findhope.digital/' })
    expect(metadata.title).toEqual({ absolute: 'Razão & Fé | Evangelismo Digital' })
    expect(metadata.alternates?.canonical).toBe('https://www.findhope.digital/')
  })
})
