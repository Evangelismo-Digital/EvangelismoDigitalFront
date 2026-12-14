import { describe, expect, it, vi } from 'vitest'
import { publishedArticles } from '@/lib/publishedArticles'

vi.mock('@/content/articlesIndex', () => ({
  articlesIndex: [{ id: 'se-deus-e-bom-por-que-existe-o-mal' }, { id: 'ainda-nao-escrito' }, { id: 'deus-existe' }],
}))

describe('publishedArticles', () => {
  it('follows the editors’ order and skips a card whose article does not exist', () => {
    expect(publishedArticles().map((article) => article.slug)).toEqual(['se-deus-e-bom-por-que-existe-o-mal', 'deus-existe'])
  })
})
