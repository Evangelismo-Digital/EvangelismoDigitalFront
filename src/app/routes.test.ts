import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'

describe('robots.txt', () => {
  it('allows everything and points at the sitemap', () => {
    expect(robots()).toEqual({ rules: { userAgent: '*', allow: '/' }, sitemap: 'https://www.findhope.digital/sitemap.xml' })
  })
})

describe('sitemap.xml', () => {
  it('lists the home page, the privacy page and every article with its frontmatter date', () => {
    const entries = sitemap()
    const today = new Date().toISOString().split('T')[0]

    expect(entries).toEqual([
      { url: 'https://www.findhope.digital', lastModified: today, changeFrequency: 'weekly', priority: 1 },
      { url: 'https://www.findhope.digital/privacidade', lastModified: today, changeFrequency: 'yearly', priority: 0.3 },
      { url: 'https://www.findhope.digital/artigo/caminhos', lastModified: '2025-12-06', changeFrequency: 'monthly', priority: 0.8 },
      { url: 'https://www.findhope.digital/artigo/deusExiste', lastModified: '2025-12-06', changeFrequency: 'monthly', priority: 0.8 },
      { url: 'https://www.findhope.digital/artigo/oMal', lastModified: '2025-12-06', changeFrequency: 'monthly', priority: 0.8 },
    ])
  })
})
