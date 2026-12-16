import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'

describe('Breadcrumbs', () => {
  it('links every crumb but the current page, with a separator between crumbs only', () => {
    render(
      <Breadcrumbs
        parents={[
          { name: 'Início', path: '/' },
          { name: 'Artigos', path: '/artigos' },
        ]}
        current="Deus existe?"
      />,
    )

    const nav = screen.getByRole('navigation', { name: 'Trilha de navegação' })
    const items = within(nav).getAllByRole('listitem')
    expect(within(nav).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/', '/artigos'])
    expect(within(nav).getByText('Deus existe?')).toHaveAttribute('aria-current', 'page')
    expect(items.map((item) => item.querySelectorAll('svg').length)).toEqual([0, 1, 1])
  })
})
