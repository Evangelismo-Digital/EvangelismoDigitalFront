import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LoadingScreenFor } from '@/components/navigation/LoadingScreens'

/** Blocks per placeholder: the page's shape (heading with or without breadcrumb, cards, form fields, text lines). */
const SCREENS: [string, string, { cards?: number; width: string; blocks: number; breadcrumb: boolean }][] = [
  ['/', 'home', { width: 'max-w-6xl', blocks: 8, breadcrumb: false }],
  ['/artigos', 'artigos', { cards: 3, width: 'max-w-6xl', blocks: 27, breadcrumb: true }],
  ['/artigo/deus-existe', 'artigo', { width: 'max-w-3xl', blocks: 15, breadcrumb: true }],
  ['/encontre-uma-igreja', 'encontre-uma-igreja', { width: 'max-w-6xl', blocks: 12, breadcrumb: true }],
  ['/privacidade', 'privacidade', { width: 'max-w-3xl', blocks: 15, breadcrumb: true }],
]

describe.each(SCREENS)('placeholder for %s', (target, name, { cards, width, blocks, breadcrumb }) => {
  it("is grey blocks in the page's own column, hidden from assistive tech", () => {
    const { container } = render(<LoadingScreenFor target={target} />)

    const placeholder = container.querySelector('[data-loading-screen]')!
    expect(placeholder).toHaveAttribute('data-loading-screen', name)
    expect(placeholder).toHaveAttribute('aria-hidden', 'true')
    expect(placeholder).toHaveClass('mx-auto', width)
    expect(placeholder).toHaveTextContent('')
    const skeletons = [...placeholder.querySelectorAll('[data-slot="skeleton"]')]
    expect(skeletons).toHaveLength(blocks)
    // Visible, pulsing grey blocks.
    skeletons.forEach((block) => expect(block).toHaveClass('animate-pulse', 'bg-muted'))
    expect(placeholder.querySelectorAll('[data-skeleton-card]')).toHaveLength(cards ?? 0)
    // The breadcrumb's short bar opens the page, except on the home page, which has none.
    expect(skeletons[0].classList.contains('mb-6')).toBe(breadcrumb)
  })

  it('draws paragraphs as full-width lines ending in a shorter one', () => {
    const { container } = render(<LoadingScreenFor target={target} />)

    for (const group of container.querySelectorAll('[data-skeleton-lines]')) {
      const lines = [...group.children]
      expect(lines.length).toBeGreaterThan(1)
      lines.forEach((line) => expect(line).toHaveClass('h-4'))
      expect(lines.slice(0, -1).every((line) => line.classList.contains('w-full') && !line.classList.contains('w-2/3'))).toBe(true)
      expect(lines.at(-1)).toHaveClass('w-2/3')
      expect(lines.at(-1)).not.toHaveClass('w-full')
    }
  })
})

it('has nothing for a page without a placeholder', () => {
  const { container } = render(<LoadingScreenFor target="/feed.xml" />)

  expect(container).toBeEmptyDOMElement()
})
