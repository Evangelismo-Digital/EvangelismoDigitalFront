/**
 * The site navigation. "Artigos" and "Encontre uma igreja" are pages of their own; the other entries are
 * sections of the home page, reached with `/?section=<id>` (the id is also the element scrolled to).
 */
export const HOME_SECTIONS = ['recursos', 'quem-somos', 'contato'] as const

export type SectionId = (typeof HOME_SECTIONS)[number]

export const sectionHref = (id: SectionId) => `/?section=${id}`

export const NAV_ITEMS = [
  { id: 'artigos', label: 'Artigos', href: '/artigos' },
  { id: 'recursos', label: 'Recursos', href: sectionHref('recursos') },
  { id: 'quem-somos', label: 'Quem somos', href: sectionHref('quem-somos') },
  { id: 'contato', label: 'Contato', href: sectionHref('contato') },
  { id: 'encontre-uma-igreja', label: 'Encontre uma igreja', href: '/encontre-uma-igreja' },
] as const

export type NavItemId = (typeof NAV_ITEMS)[number]['id']

/** Pages of their own, by path. */
const PAGE_ITEMS: Record<string, NavItemId> = {
  '/artigos': 'artigos',
  '/encontre-uma-igreja': 'encontre-uma-igreja',
}

export const isSectionId = (value: unknown): value is SectionId => HOME_SECTIONS.includes(value as SectionId)

/** The entry the navigation marks as the current page, if any. */
export function activeNavItem(pathname: string, section: string | null): NavItemId | null {
  if (pathname in PAGE_ITEMS) return PAGE_ITEMS[pathname]
  if (pathname === '/' && isSectionId(section)) return section
  return null
}
