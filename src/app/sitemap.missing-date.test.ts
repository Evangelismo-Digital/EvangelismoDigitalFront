import { describe, expect, it, vi } from 'vitest'
import sitemap from '@/app/sitemap'

vi.mock('@/lib/articles', () => ({
  articleSlugs: () => ['rascunho', 'publicado'],
  getArticle: (slug: string) => ({ frontmatter: slug === 'publicado' ? { dateModified: '2026-01-02' } : {} }),
}))

describe('sitemap.xml', () => {
  it('leaves out an article without a modification date (as the old generator did)', () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      'https://www.findhope.digital',
      'https://www.findhope.digital/artigos',
      'https://www.findhope.digital/encontre-uma-igreja',
      'https://www.findhope.digital/privacidade',
      'https://www.findhope.digital/artigo/publicado',
    ])
  })
})
