import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'

describe('robots.txt', () => {
  const rules = () => [robots().rules].flat()
  const groupFor = (agent: string) => rules().find((rule) => [rule.userAgent].flat().includes(agent))

  it.each([
    // Search and answer engines (they fetch pages to answer and cite)
    'Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'Applebot', 'DuckDuckBot',
    // Model-training crawlers (allowed too, by decision: reach is the site's purpose)
    'GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Meta-ExternalAgent',
  ])('names %s and allows it to read the whole site', (agent) => {
    expect(groupFor(agent)).toMatchObject({ allow: '/', disallow: '/analytics/' })
  })

  it('allows every other crawler too, keeps the analytics proxy out of crawling and points at the sitemap', () => {
    expect(groupFor('*')).toMatchObject({ allow: '/', disallow: '/analytics/' })
    expect(robots().sitemap).toBe('https://www.findhope.digital/sitemap.xml')
  })
})

describe('sitemap.xml', () => {
  it('lists the home page, the privacy page and every article with its frontmatter date', () => {
    const entries = sitemap()
    const today = new Date().toISOString().split('T')[0]

    expect(entries).toEqual([
      { url: 'https://www.findhope.digital', lastModified: today, changeFrequency: 'weekly', priority: 1 },
      { url: 'https://www.findhope.digital/privacidade', lastModified: today, changeFrequency: 'yearly', priority: 0.3 },
      { url: 'https://www.findhope.digital/artigo/deus-existe', lastModified: '2025-12-06', changeFrequency: 'monthly', priority: 0.8 },
      { url: 'https://www.findhope.digital/artigo/todos-os-caminhos-levam-a-deus', lastModified: '2025-12-06', changeFrequency: 'monthly', priority: 0.8 },
      { url: 'https://www.findhope.digital/artigo/se-deus-e-bom-por-que-existe-o-mal', lastModified: '2025-12-06', changeFrequency: 'monthly', priority: 0.8 },
    ])
  })
})
