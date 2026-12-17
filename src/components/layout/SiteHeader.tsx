'use client'

import { Menu } from 'lucide-react'
import Link from 'next/link'
import { BrandName } from '@/components/layout/BrandName'
import { usePathname, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import { AccessibilityPreferences } from '@/components/a11y/AccessibilityPreferences'
import { ReadAloud } from '@/components/a11y/ReadAloud'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { scrollToSection } from '@/lib/scrollToSection'
import { NAV_ITEMS, activeNavItem, isSectionId, type NavItemId, type SectionId } from '@/lib/navigation'
import { cn } from '@/lib/utils'

/** Header with the current section read from the URL (needs a Suspense boundary: see SiteHeaderFallback). */
export function SiteHeader() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  return <SiteHeaderView pathname={pathname} current={activeNavItem(pathname, searchParams.get('section'))} />
}

/** The same header, with no section marked, for the static HTML before the URL's query is known. */
export function SiteHeaderFallback() {
  return <SiteHeaderView pathname={null} current={null} />
}

interface SiteHeaderViewProps {
  pathname: string | null
  current: NavItemId | null
}

function SiteHeaderView({ pathname, current }: SiteHeaderViewProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  // A section chosen in the side menu: focus moves there once the menu has closed, not back to its button.
  const pendingSection = useRef<SectionId | null>(null)

  // Following a link to a section of the page already open scrolls to it even when the URL does not change.
  const onItemClick = (id: NavItemId) => {
    const section = isSectionId(id) ? id : null
    if (menuOpen) {
      pendingSection.current = section
      setMenuOpen(false)
      return
    }
    if (section && pathname === '/') scrollToSection(section)
  }

  const onMenuCloseAutoFocus = (event: Event) => {
    const id = pendingSection.current
    if (id === null) return
    pendingSection.current = null
    event.preventDefault()
    // Away from the home page, SectionScroller scrolls and focuses once the home page has loaded.
    scrollToSection(id)
  }

  const links = (variant: 'bar' | 'sheet') =>
    NAV_ITEMS.map(({ id, label, href }) => {
      const isCurrent = current === id
      return (
        <li key={id}>
          <Link
            href={href}
            // Sections scroll themselves (SectionScroller); pages open at the top as usual.
            // Stryker disable next-line BooleanLiteral: router scrolling jsdom cannot observe; the browser specs end on the section either way (checked with this mutant applied)
            scroll={isSectionId(id) ? false : undefined}
            aria-current={isCurrent ? 'page' : undefined}
            onClick={() => onItemClick(id)}
            className={cn(
              'relative inline-flex items-center rounded-md font-medium text-muted-foreground transition-colors hover:text-primary',
              variant === 'bar'
                ? 'h-10 px-3 text-sm after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-transparent aria-[current=page]:text-primary aria-[current=page]:after:bg-brand'
                : 'h-12 w-full px-3 text-base aria-[current=page]:bg-accent aria-[current=page]:text-primary',
            )}
          >
            {label}
          </Link>
        </li>
      )
    })

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-(--header-height) border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex h-full max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" aria-label="ApologetIA, página inicial" className="mr-auto flex min-h-11 items-center rounded-md lg:mr-0">
          {/* 19px bold on phones: WCAG "large text" (≥ 18.66px bold), so the orange "IA" keeps its required 3:1 even
              when the translucent header passes over dark content (at 18px it would need 4.5:1 and drops to ~4.1). */}
          <span className="text-[1.1875rem] font-bold tracking-tight whitespace-nowrap text-primary sm:text-xl">
            <BrandName />
          </span>
        </Link>

        <nav aria-label="Navegação principal" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-1">{links('bar')}</ul>
        </nav>

        <div className="flex items-center gap-1">
          <ReadAloud />
          <AccessibilityPreferences />
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu de navegação">
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(20rem,85vw)]" onCloseAutoFocus={onMenuCloseAutoFocus}>
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription className="sr-only">Navegação principal</SheetDescription>
              </SheetHeader>
              <nav aria-label="Navegação principal" className="px-2">
                <ul className="flex flex-col gap-1">{links('sheet')}</ul>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
