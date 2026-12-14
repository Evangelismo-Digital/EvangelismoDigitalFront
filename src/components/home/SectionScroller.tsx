'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { isSectionId } from '@/lib/navigation'
import { scrollToSection } from '@/lib/scrollToSection'

/** Resolves once the window has loaded (images included), or at once if it already has. */
const whenPageLoaded = () => {
  if (document.readyState === 'complete') {
    return Promise.resolve()
  }
  return new Promise((resolve) => window.addEventListener('load', resolve, { once: true }))
}

const USER_SCROLL_EVENTS = ['wheel', 'touchmove', 'keydown'] as const

/**
 * `/?section=<id>` scrolls that home page section into view. A plain `/` opens at the top, where "Artigos"
 * already is: no late scroll can then pull back someone who already scrolled down. Renders nothing.
 */
export function SectionScroller() {
  const section = useSearchParams().get('section')

  useEffect(() => {
    if (!isSectionId(section)) {
      return
    }

    let cancelled = false
    // Someone who starts scrolling while the page still loads has taken over: never yank them back.
    const userScrolled = () => {
      cancelled = true
    }
    USER_SCROLL_EVENTS.forEach((type) => window.addEventListener(type, userScrolled, { passive: true }))

    // A smooth scroll aims once, so wait until fonts and images above the section have their final size;
    // on a fresh load they otherwise shift the page mid-scroll and the heading ends up under the header.
    const timer = setTimeout(() => {
      void Promise.all([whenPageLoaded(), document.fonts?.ready]).then(() => {
        if (!cancelled) {
          scrollToSection(section)
        }
      })
    }, 100)

    return () => {
      cancelled = true
      USER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, userScrolled))
      clearTimeout(timer)
    }
  }, [section])

  return null
}
