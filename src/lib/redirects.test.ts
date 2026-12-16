import { describe, expect, it } from 'vitest'
import { articleSlugs } from '@/lib/articles'
import { permanentRedirects } from '@/lib/redirects'

describe('permanent redirects', () => {
  it('moves the old camelCase article URLs to their descriptive slugs with a 301', () => {
    expect(permanentRedirects().filter((redirect) => redirect.source.startsWith('/artigo/'))).toEqual([
      { source: '/artigo/deusExiste', destination: '/artigo/deus-existe', statusCode: 301 },
      { source: '/artigo/caminhos', destination: '/artigo/todos-os-caminhos-levam-a-deus', statusCode: 301 },
      { source: '/artigo/oMal', destination: '/artigo/se-deus-e-bom-por-que-existe-o-mal', statusCode: 301 },
    ])
  })

  it('sends the old home sections that became pages to those pages', () => {
    expect(permanentRedirects()).toEqual(
      expect.arrayContaining([
        { source: '/', has: [{ type: 'query', key: 'section', value: 'artigos' }], destination: '/artigos', statusCode: 301 },
        { source: '/', has: [{ type: 'query', key: 'section', value: 'encontre-uma-igreja' }], destination: '/encontre-uma-igreja', statusCode: 301 },
      ]),
    )
  })

  it('only ever points an article redirect at a published article', () => {
    for (const { destination } of permanentRedirects().filter((redirect) => redirect.source.startsWith('/artigo/'))) {
      expect(articleSlugs()).toContain(destination.replace('/artigo/', ''))
    }
  })
})
