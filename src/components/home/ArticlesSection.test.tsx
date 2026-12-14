import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ArticlesSection } from '@/components/home/ArticlesSection'
import type { ArticleSummary } from '@/content/articlesIndex'

const articles: ArticleSummary[] = Array.from({ length: 7 }, (_, index) => ({
  id: `artigo-${index + 1}`,
  title: `Artigo ${index + 1}`,
  pre: `Resumo ${index + 1}`,
  ...(index === 0 ? {} : { imgpath: 'o-mal.webp' }),
}))

const titles = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
const pagination = () => screen.getByRole('navigation', { name: 'Páginas de artigos' })

describe('ArticlesSection', () => {
  it('shows the published articles without pagination when they fit on one page', () => {
    render(<ArticlesSection />)

    expect(screen.getByRole('heading', { level: 2, name: 'Artigos' })).toBeInTheDocument()
    expect(titles()).toEqual(['Deus existe?', 'Todos os Caminhos levam a Deus?', 'Se Deus é bom, por que existe o mal?'])
    expect(screen.queryByRole('navigation', { name: 'Páginas de artigos' })).not.toBeInTheDocument()
  })

  it('pages through the articles three at a time', async () => {
    const user = userEvent.setup()
    render(<ArticlesSection articles={articles} />)

    expect(titles()).toEqual(['Artigo 1', 'Artigo 2', 'Artigo 3'])
    expect(within(pagination()).getByRole('button', { name: /Anterior/ })).toBeDisabled()
    expect(within(pagination()).getByRole('button', { name: 'Página 1' })).toHaveAttribute('aria-current', 'page')

    await user.click(within(pagination()).getByRole('button', { name: /Próxima/ }))
    expect(titles()).toEqual(['Artigo 4', 'Artigo 5', 'Artigo 6'])

    await user.click(within(pagination()).getByRole('button', { name: 'Página 3' }))
    expect(titles()).toEqual(['Artigo 7'])
    expect(within(pagination()).getByRole('button', { name: /Próxima/ })).toBeDisabled()
    expect(within(pagination()).getByRole('button', { name: 'Página 2' })).not.toHaveAttribute('aria-current')

    await user.click(within(pagination()).getByRole('button', { name: /Anterior/ }))
    expect(titles()).toEqual(['Artigo 4', 'Artigo 5', 'Artigo 6'])
  })

  it('falls back to the default image for an article without one', () => {
    const { container } = render(<ArticlesSection articles={articles} />)

    expect(container.querySelector('img')?.getAttribute('src')).toContain('default-image.webp')
  })
})
