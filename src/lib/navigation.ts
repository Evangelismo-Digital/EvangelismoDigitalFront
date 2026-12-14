/** Home page sections, in page order; `id` is both the `?section=` value and the element id scrolled to. */
export const NAV_SECTIONS = [
  { id: 'artigos', label: 'Artigos' },
  { id: 'recursos', label: 'Recursos' },
  { id: 'quem-somos', label: 'Quem somos' },
  { id: 'contato', label: 'Contato' },
  { id: 'encontre-uma-igreja', label: 'Encontre uma igreja' },
] as const

export type SectionId = (typeof NAV_SECTIONS)[number]['id']

/** On the home page without `?section=`, the first section counts as current (as before the migration). */
export const DEFAULT_SECTION: SectionId = 'artigos'

export const sectionHref = (id: SectionId) => `/?section=${id}`

export const isSectionId = (value: unknown): value is SectionId => NAV_SECTIONS.some((section) => section.id === value)

/** The section the navigation marks as current, or `null` away from the home page. */
export function activeSection(pathname: string, section: string | null): SectionId | null {
  if (pathname !== '/') return null
  return isSectionId(section) ? section : section === null ? DEFAULT_SECTION : null
}
