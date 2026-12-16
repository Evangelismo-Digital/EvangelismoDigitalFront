import { describe, expect, it } from 'vitest'
import { callToActionContent, getCallToActionContent } from '@/content/callToAction'
import { articlesIndex } from '@/content/articlesIndex'

describe('getCallToActionContent', () => {
  it('returns the article-specific content for a known slug', () => {
    expect(getCallToActionContent('todos-os-caminhos-levam-a-deus')).toBe(callToActionContent['todos-os-caminhos-levam-a-deus'])
  })

  it('falls back to default for a missing or unknown slug', () => {
    expect(getCallToActionContent()).toBe(callToActionContent.default)
    expect(getCallToActionContent('inexistente')).toBe(callToActionContent.default)
  })

  it('has dedicated content for every listed article', () => {
    for (const artigo of articlesIndex) {
      expect(callToActionContent[artigo.id], artigo.id).toBeDefined()
    }
  })
})
