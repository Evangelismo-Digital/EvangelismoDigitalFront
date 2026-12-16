import { describe, expect, it } from 'vitest'
import { NAV_ITEMS, activeNavItem, isSectionId, sectionHref } from '@/lib/navigation'
import { formatLongDate } from '@/lib/dates'

describe('navigation', () => {
  it('goes to the articles and church finder pages, and to the other home sections', () => {
    expect(NAV_ITEMS.map((item) => [item.label, item.href])).toEqual([
      ['Artigos', '/artigos'],
      ['Recursos', '/?section=recursos'],
      ['Quem somos', '/?section=quem-somos'],
      ['Contato', '/?section=contato'],
      ['Encontre uma igreja', '/encontre-uma-igreja'],
    ])
    expect(sectionHref('contato')).toBe('/?section=contato')
  })

  it('recognises the home sections that remain', () => {
    expect(isSectionId('recursos')).toBe(true)
    expect(isSectionId('contato')).toBe(true)
    expect(isSectionId('admin')).toBe(false)
    expect(isSectionId(null)).toBe(false)
  })

  it.each([
    ['/artigos', null, 'artigos'],
    ['/encontre-uma-igreja', null, 'encontre-uma-igreja'],
    ['/', 'contato', 'contato'],
    ['/', 'quem-somos', 'quem-somos'],
    ['/', null, null],
    ['/', 'desconhecida', null],
    ['/artigo/deus-existe', null, null],
    ['/privacidade', 'contato', null],
  ])('on %s (section %s) marks %s as the current page', (pathname, section, expected) => {
    expect(activeNavItem(pathname, section)).toBe(expected)
  })
})

describe('formatLongDate', () => {
  it('writes calendar dates in pt-BR without any time-zone shift', () => {
    expect(formatLongDate('2025-11-01')).toBe('1 de novembro de 2025')
    expect(formatLongDate('2025-12-31')).toBe('31 de dezembro de 2025')
  })
})
