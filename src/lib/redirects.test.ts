import { describe, expect, it } from 'vitest'
import { articleSlugs } from '@/lib/articles'
import { permanentRedirects } from '@/lib/redirects'

describe('permanent redirects', () => {
  it('moves the old camelCase article URLs to their descriptive slugs with a 301', () => {
    expect(permanentRedirects()).toEqual([
      { source: '/artigo/deusExiste', destination: '/artigo/deus-existe', statusCode: 301 },
      { source: '/artigo/caminhos', destination: '/artigo/todos-os-caminhos-levam-a-deus', statusCode: 301 },
      { source: '/artigo/oMal', destination: '/artigo/se-deus-e-bom-por-que-existe-o-mal', statusCode: 301 },
    ])
  })

  it('only ever points at a published article', () => {
    for (const { destination } of permanentRedirects()) {
      expect(articleSlugs()).toContain(destination.replace('/artigo/', ''))
    }
  })
})
