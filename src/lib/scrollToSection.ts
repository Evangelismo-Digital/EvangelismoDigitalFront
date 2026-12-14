import { scrollBehavior } from '@/lib/a11y/preferences'
import type { SectionId } from '@/lib/navigation'

/** Scrolls a home page section to the top, below the fixed header (see `scroll-margin-top` on sections). */
export function scrollToSection(id: SectionId): boolean {
  const target = document.getElementById(id)
  if (!target) return false
  target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  // Keyboard and screen-reader users continue from the section, not from the link they used.
  target.focus({ preventScroll: true })
  return true
}
