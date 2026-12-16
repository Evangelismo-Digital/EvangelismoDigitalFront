import { render, screen } from '@testing-library/react'
import type { ComponentType, ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
// The MDX provider's component map (not a React hook, despite the name MDX requires).
import { useMDXComponents as mdxComponents } from '@/mdx-components'

const H2 = mdxComponents().h2 as ComponentType<{ children?: ReactNode }>

describe('article section headings', () => {
  it('get an id from their text, through inline marks and numbers', () => {
    render(
      <H2>
        {'Por que '}
        <strong>
          o <em>mal</em>
        </strong>
        {' existe? Parte '}
        {2}
        {false}
        {null}
      </H2>,
    )

    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('id', 'por-que-o-mal-existe-parte-2')
  })

  it('get an id from plain text', () => {
    render(<H2>Conclusão</H2>)

    expect(screen.getByRole('heading', { level: 2, name: 'Conclusão' })).toHaveAttribute('id', 'conclusao')
  })
})
