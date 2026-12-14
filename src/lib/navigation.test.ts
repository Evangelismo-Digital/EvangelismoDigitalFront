import { describe, expect, it } from 'vitest'
import { NAV_SECTIONS, activeSection, isSectionId, sectionHref } from '@/lib/navigation'
import { formatLongDate } from '@/lib/dates'

describe('navigation', () => {
  it('lists the home page sections in page order', () => {
    expect(NAV_SECTIONS.map((s) => s.id)).toEqual(['artigos', 'recursos', 'quem-somos', 'contato', 'encontre-uma-igreja'])
    expect(sectionHref('contato')).toBe('/?section=contato')
  })

  it('recognises section ids only', () => {
    expect(isSectionId('recursos')).toBe(true)
    expect(isSectionId('admin')).toBe(false)
    expect(isSectionId(null)).toBe(false)
  })

  it('marks the section from the URL, "Artigos" on a plain home page, and nothing elsewhere', () => {
    expect(activeSection('/', 'contato')).toBe('contato')
    expect(activeSection('/', null)).toBe('artigos')
    expect(activeSection('/', 'desconhecida')).toBeNull()
    expect(activeSection('/artigo/oMal', 'contato')).toBeNull()
  })
})

describe('formatLongDate', () => {
  it('writes calendar dates in pt-BR without any time-zone shift', () => {
    expect(formatLongDate('2025-11-01')).toBe('1 de novembro de 2025')
    expect(formatLongDate('2025-12-31')).toBe('31 de dezembro de 2025')
  })
})
