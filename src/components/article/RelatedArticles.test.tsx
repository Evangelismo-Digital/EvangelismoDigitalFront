import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { RelatedArticles } from '@/components/article/RelatedArticles'
import { NavigationProgress } from '@/components/navigation/NavigationProgress'
import { articlesIndex } from '@/content/articlesIndex'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

describe('RelatedArticles', () => {
  it('links to the other articles under "Leia também"', () => {
    render(<RelatedArticles articles={articlesIndex.slice(1)} />)

    const section = screen.getByRole('region', { name: 'Leia também' })
    expect(within(section).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/artigo/todos-os-caminhos-levam-a-deus',
      '/artigo/se-deus-e-bom-por-que-existe-o-mal',
    ])
  })

  it('shows a spinner on the clicked article while its page loads', () => {
    vi.useFakeTimers()
    render(
      <>
        <NavigationProgress />
        <RelatedArticles articles={articlesIndex.slice(1)} />
      </>,
    )
    const clicked = screen.getByRole('link', { name: /^Todos os caminhos levam a Deus\?/ })
    clicked.addEventListener('click', (event) => event.preventDefault())

    fireEvent.click(clicked)
    act(() => vi.advanceTimersByTime(150))

    expect(clicked.querySelectorAll('[data-spinner]')).toHaveLength(1)
    expect(screen.getByRole('link', { name: /^Se Deus é bom/ }).querySelectorAll('[data-spinner]')).toHaveLength(0)
    vi.useRealTimers()
  })

  it('renders nothing when there is no other article', () => {
    const { container } = render(<RelatedArticles articles={[]} />)

    expect(container).toBeEmptyDOMElement()
  })
})
