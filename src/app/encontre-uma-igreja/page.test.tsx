import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FindChurchPage, { metadata } from '@/app/encontre-uma-igreja/page'
import { renderWithProviders } from '@/test/render'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

const graphOf = (container: HTMLElement) =>
  JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph'] as Array<Record<string, unknown>>

describe('church finder page (/encontre-uma-igreja)', () => {
  it('answers first how to find a church, then offers the CEP search', () => {
    renderWithProviders(<FindChurchPage />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Encontre uma igreja perto de você')
    expect(screen.getByText(/^Para encontrar uma igreja perto de você, digite o seu CEP/)).toBeInTheDocument()
    expect(screen.getByLabelText('CEP')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Buscar igrejas/ })).toBeInTheDocument()
  })

  it('explains how the search works, step by step, without needing the search to run', () => {
    renderWithProviders(<FindChurchPage />)

    const how = screen.getByRole('region', { name: 'Como funciona a busca' })
    expect(within(how).getAllByRole('listitem').length).toBeGreaterThanOrEqual(4)
    expect(how).toHaveTextContent(/até cinco igrejas/)
    const steps = within(how).getAllByRole('listitem')
    expect(steps.map((step) => step.querySelector('[aria-hidden="true"]')?.textContent)).toEqual(['1', '2', '3', '4', '5'])
    for (const step of steps) expect(step.querySelector('p')?.textContent).toMatch(/^\p{Lu}.{20,}\.$/u)
    expect(within(how).getByText(/^Quer conversar antes de visitar uma igreja\?/)).toHaveTextContent('Quer conversar antes de visitar uma igreja? Fale com a nossa equipe.')
    expect(within(how).getByRole('link', { name: 'Fale com a nossa equipe' })).toHaveAttribute('href', '/?section=contato')
  })

  it('answers the common questions, visibly, and publishes the same ones as an FAQPage', () => {
    const { container } = renderWithProviders(<FindChurchPage />)

    const faq = screen.getByRole('region', { name: 'Perguntas frequentes' })
    const questions = within(faq).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    expect(questions).toContain('Como encontrar uma igreja perto de mim?')
    expect(questions).toContain('Não sei o meu CEP. O que faço?')
    expect(within(faq).getByRole('link', { name: /Correios/ })).toHaveAttribute('href', 'https://buscacepinter.correios.com.br/app/endereco/index.php')

    const page = graphOf(container).find((node) => [node['@type']].flat().includes('FAQPage'))!
    expect((page.mainEntity as Array<{ name: string }>).map((question) => question.name)).toEqual(questions)
  })

  it('places itself under Início with a breadcrumb trail', () => {
    renderWithProviders(<FindChurchPage />)

    const trail = screen.getByRole('navigation', { name: 'Trilha de navegação' })
    expect(within(trail).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Início', 'Encontre uma igreja'])
    expect(within(trail).getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/')
  })

  it('has its own title, description and canonical URL', () => {
    expect(metadata.title).toEqual({ absolute: 'Encontre uma igreja perto de você pelo CEP | Evangelismo Digital' })
    expect(metadata.description).toMatch(/CEP/)
    expect(metadata.alternates?.canonical).toBe('https://www.findhope.digital/encontre-uma-igreja')
  })
})
