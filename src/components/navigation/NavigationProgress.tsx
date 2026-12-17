'use client'

import { Loader2 } from 'lucide-react'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, type ReactNode } from 'react'
import { LoadingScreenFor } from '@/components/navigation/LoadingScreens'
import { finishNavigation, navigationTarget, startNavigation, useNavigationPendingTo, usePendingNavigation } from '@/lib/navigation/progress'
import { cn } from '@/lib/utils'

/**
 * Page-change feedback for the whole site: watches clicks on links to other pages and, once the page takes longer
 * than a moment, shows a thin orange bar under the header, covers the content with a placeholder in the shape of the
 * page on its way and announces "Carregando página…". Rendered on the client only (the static HTML keeps the real
 * content for readers and crawlers without JavaScript); reads the URL, so it renders inside Suspense.
 */
export function NavigationProgress() {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const target = usePendingNavigation()
  const pending = target !== null

  useEffect(() => {
    // Capture phase: next/link cancels the click's default action, but this runs before it.
    const onClick = (event: MouseEvent) => {
      const target = navigationTarget(event, new URL(window.location.href))
      if (target) startNavigation(target)
    }
    document.addEventListener('click', onClick, true)
    // A page shown again from the back/forward cache is not loading anything.
    window.addEventListener('pageshow', finishNavigation)
    // Teardown is unobservable: this lives in the root layout and never unmounts, a new instance starts idle (the URL
    // effect below runs on mount) and a listener left behind would only repeat the same idempotent start/finish calls.
    // Stryker disable next-line BlockStatement: see above
    return () => {
      // Stryker disable next-line StringLiteral,BooleanLiteral,CallExpression: see above
      document.removeEventListener('click', onClick, true)
      // Stryker disable next-line StringLiteral,CallExpression: see above
      window.removeEventListener('pageshow', finishNavigation)
    }
  }, [])

  // The new page's URL is the router's: the click's page has arrived (or its loading screen has).
  useEffect(() => {
    finishNavigation()
  }, [pathname, search])

  return (
    <>
      {pending && (
        // Below the header, over the page being left; the old page stays put underneath.
        <div className="fixed inset-x-0 top-(--header-height) bottom-0 z-40 overflow-hidden bg-background">
          <LoadingScreenFor target={target} />
        </div>
      )}
      {pending && (
        <div data-navigation-progress aria-hidden="true" className="fixed inset-x-0 top-(--header-height) z-50 h-0.5 overflow-hidden bg-brand/20">
          <div className="navigation-progress-bar h-full w-2/5 bg-brand" />
        </div>
      )}
      <p role="status" className="sr-only">
        {pending ? 'Carregando página…' : ''}
      </p>
    </>
  )
}

/**
 * The icon of a link to `href` (an arrow, a pin: the children, an element so server components can pass it),
 * swapped for a spinner while the page it leads to loads. Without an icon the spinner is added on its own.
 * Decorative: the status is announced once by NavigationProgress.
 */
export function PendingIcon({ href, className, children = null }: { href: string; className?: string; children?: ReactNode }) {
  const pending = useNavigationPendingTo(href)
  return pending ? <Loader2 data-spinner aria-hidden="true" className={cn('animate-spin', className)} /> : children
}
