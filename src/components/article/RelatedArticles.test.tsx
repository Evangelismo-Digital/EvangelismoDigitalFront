import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RelatedArticles } from '@/components/article/RelatedArticles'
import { articlesIndex } from '@/content/articlesIndex'

describe('RelatedArticles', () => {
  it('links to the other articles under "Leia também"', () => {
    render(<RelatedArticles articles={articlesIndex.slice(1)} />)

    const section = screen.getByRole('region', { name: 'Leia também' })
    expect(within(section).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/artigo/todos-os-caminhos-levam-a-deus',
      '/artigo/se-deus-e-bom-por-que-existe-o-mal',
    ])
  })

  it('renders nothing when there is no other article', () => {
    const { container } = render(<RelatedArticles articles={[]} />)

    expect(container).toBeEmptyDOMElement()
  })
})
