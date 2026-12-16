import { describe, expect, it, vi } from 'vitest'
import { GET } from '@/app/feed.xml/route'

vi.mock('@/lib/publishedArticles', () => ({
  publishedArticles: () => [
    { slug: 'sem-data', frontmatter: { title: 'Fé & razão', description: 'A descrição.' } },
  ],
}))

describe('/feed.xml with an article missing optional data', () => {
  it('describes it by its description, leaves out the author and date it lacks, and escapes its title', async () => {
    const xml = await GET().text()
    const item = new DOMParser().parseFromString(xml, 'application/xml').querySelector('item')!

    expect(item.querySelector('title')?.textContent).toBe('Fé & razão')
    expect(xml).toContain('<title>Fé &amp; razão</title>')
    expect(item.querySelector('description')?.textContent).toBe('A descrição.')
    expect(item.querySelector('pubDate')).toBeNull()
    expect(item.getElementsByTagName('dc:creator')).toHaveLength(0)
    expect(xml).toContain(
      [
        '    <item>',
        '      <title>Fé &amp; razão</title>',
        '      <link>https://www.findhope.digital/artigo/sem-data</link>',
        '      <guid isPermaLink="true">https://www.findhope.digital/artigo/sem-data</guid>',
        '      <description>A descrição.</description>',
        '    </item>',
      ].join('\n'),
    )
  })
})
