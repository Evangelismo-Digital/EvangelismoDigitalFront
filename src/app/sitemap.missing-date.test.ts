import { describe, expect, it, vi } from 'vitest'
import sitemap from '@/app/sitemap'

vi.mock('@/lib/articles', () => ({
  articleSlugs: () => ['rascunho', 'publicado', 'recente', 'antigo'],
  getArticle: (slug: string) => ({ frontmatter: { publicado: { dateModified: '2026-01-02' }, recente: { dateModified: '2026-03-04' }, antigo: { dateModified: '2025-05-06' } }[slug] ?? {} }),
}))

describe('sitemap.xml', () => {
  it('leaves out an article without a modification date (as the old generator did)', () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      'https://www.findhope.digital',
      'https://www.findhope.digital/artigos',
      'https://www.findhope.digital/encontre-uma-igreja',
      'https://www.findhope.digital/privacidade',
      'https://www.findhope.digital/artigo/publicado',
      'https://www.findhope.digital/artigo/recente',
      'https://www.findhope.digital/artigo/antigo',
    ])
  })

  it('dates the article listing by its most recently changed article', () => {
    expect(sitemap().find((entry) => entry.url === 'https://www.findhope.digital/artigos')?.lastModified).toBe('2026-03-04')
  })
})
