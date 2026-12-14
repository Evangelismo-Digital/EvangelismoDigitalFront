import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TableOfContents } from '@/components/article/TableOfContents'

const entry = (n: number) => ({ id: `secao-${n}`, text: `Seção ${n}` })

describe('TableOfContents', () => {
  it('links to each section of an article with three or more', () => {
    render(<TableOfContents outline={[entry(1), entry(2), entry(3)]} />)

    const nav = screen.getByRole('navigation', { name: 'Neste artigo' })
    expect(within(nav).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['#secao-1', '#secao-2', '#secao-3'])
  })

  it('is left out of a short article', () => {
    const { container } = render(<TableOfContents outline={[entry(1), entry(2)]} />)

    expect(container).toBeEmptyDOMElement()
  })
})
