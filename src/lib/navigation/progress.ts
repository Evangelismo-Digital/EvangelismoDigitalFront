import { useEffect, useState, useSyncExternalStore } from 'react'

/**
 * Page-change feedback (top bar, spinner on the clicked link, "Carregando página…"): appears only when the next page
 * takes longer than this, so prefetched pages, the usual case, arrive without a flicker.
 */
export const NAVIGATION_FEEDBACK_DELAY_MS = 150

/** Path and query of the page a click is going to, until it arrives. */
let target: string | null = null
const listeners = new Set<() => void>()

function update(next: string | null) {
  target = next
  listeners.forEach((listener) => listener())
}

export function startNavigation(next: string) {
  update(next)
}

export function finishNavigation() {
  update(null)
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** True once `active` has stayed true for `delay` ms; false again as soon as it stops. */
function useDelayed(active: boolean, delay = NAVIGATION_FEEDBACK_DELAY_MS) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => setLate(true), delay)
    return () => {
      clearTimeout(timer)
      setLate(false)
    }
  }, [active, delay])
  return active && late
}

/** Where a click is taking the reader, once it has taken longer than the delay; null otherwise. */
export function usePendingNavigation() {
  // Nothing is ever loading in the server-rendered HTML.
  // Stryker disable next-line ArrowFunction: undefined renders the same on the server: useDelayed is never late on a first render, so the result is null either way
  const current = useSyncExternalStore(subscribe, () => target, () => null)
  return useDelayed(current !== null) ? current : null
}

/** The page at `href` is on its way because of a click (after the delay). */
export function useNavigationPendingTo(href: string) {
  return usePendingNavigation() === toTarget(new URL(href, 'http://localhost'))
}

const toTarget = (url: URL) => `${url.pathname}${url.search}`

/**
 * Where a click is taking the reader inside the site, or null when it does not change page here: modified or
 * non-primary clicks, new tabs, downloads, other sites, the current page, or an anchor on it.
 */
export function navigationTarget(event: MouseEvent, current: URL): string | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null
  if (!(link instanceof HTMLAnchorElement)) return null
  if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return null
  const url = new URL(link.href, current)
  if (url.origin !== current.origin) return null
  const target = toTarget(url)
  return target === toTarget(current) ? null : target
}
