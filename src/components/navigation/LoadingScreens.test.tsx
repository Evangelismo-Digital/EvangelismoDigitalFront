import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LoadingScreenFor } from '@/components/navigation/LoadingScreens'

const SCREENS: [string, string, { cards?: number; width: string }][] = [
  ['/', 'home', { width: 'max-w-6xl' }],
  ['/artigos', 'artigos', { cards: 3, width: 'max-w-6xl' }],
  ['/artigo/deus-existe', 'artigo', { width: 'max-w-3xl' }],
  ['/encontre-uma-igreja', 'encontre-uma-igreja', { width: 'max-w-6xl' }],
  ['/privacidade', 'privacidade', { width: 'max-w-3xl' }],
]

describe.each(SCREENS)('placeholder for %s', (target, name, { cards, width }) => {
  it("is grey blocks in the page's own column, hidden from assistive tech", () => {
    const { container } = render(<LoadingScreenFor target={target} />)

    const placeholder = container.querySelector('[data-loading-screen]')!
    expect(placeholder).toHaveAttribute('data-loading-screen', name)
    expect(placeholder).toHaveAttribute('aria-hidden', 'true')
    expect(placeholder).toHaveClass('mx-auto', width)
    expect(placeholder).toHaveTextContent('')
    expect(placeholder.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(3)
    expect(placeholder.querySelectorAll('[data-skeleton-card]')).toHaveLength(cards ?? 0)
  })
})

it('has nothing for a page without a placeholder', () => {
  const { container } = render(<LoadingScreenFor target="/feed.xml" />)

  expect(container).toBeEmptyDOMElement()
})
