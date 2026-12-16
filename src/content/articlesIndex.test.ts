import { describe, expect, it } from 'vitest'
import { cardImageSrc } from '@/content/articlesIndex'

describe('cardImageSrc', () => {
  it('serves the card image from the site root, or the shared default image', () => {
    expect(cardImageSrc({ imgpath: 'caminhos.webp' })).toBe('/caminhos.webp')
    expect(cardImageSrc({})).toBe('/default-image.webp')
  })
})
