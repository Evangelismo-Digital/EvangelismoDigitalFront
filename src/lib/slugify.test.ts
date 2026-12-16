import { describe, expect, it } from 'vitest'
import { slugify } from '@/lib/slugify'

describe('slugify', () => {
  it('turns a heading into a lowercase, accent-free fragment', () => {
    expect(slugify('1. O Argumento Cosmológico')).toBe('1-o-argumento-cosmologico')
  })

  it('joins words with a single hyphen, whatever separates them', () => {
    expect(slugify('Deus  —  existe')).toBe('deus-existe')
  })

  it('drops punctuation at either end', () => {
    expect(slugify('¿Por que o mal existe?!')).toBe('por-que-o-mal-existe')
  })
})
