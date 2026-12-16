import { describe, expect, it } from 'vitest'
import { articleOutline, outlineOf } from '@/lib/articleOutline'

describe('outlineOf', () => {
  it('lists the second-level headings with the text and id they render with', () => {
    const source = ['# Título', '', '## 1. O **farol** da razão ', 'Texto com ## no meio.', '### Subseção', '## A `pergunta` final'].join('\n')

    expect(outlineOf(source)).toEqual([
      { id: '1-o-farol-da-razao', text: '1. O farol da razão' },
      { id: 'a-pergunta-final', text: 'A pergunta final' },
    ])
  })
})

describe('articleOutline', () => {
  it('reads an article’s sections from its MDX file', () => {
    const outline = articleOutline('deus-existe')

    expect(outline.length).toBeGreaterThanOrEqual(3)
    for (const entry of outline) expect(entry.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })
})
