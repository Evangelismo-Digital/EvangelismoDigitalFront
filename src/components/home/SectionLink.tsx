'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps } from 'react'
import { sectionHref, type SectionId } from '@/lib/navigation'
import { scrollToSection } from '@/lib/scrollToSection'

type SectionLinkProps = Omit<ComponentProps<typeof Link>, 'href' | 'scroll'> & { section: SectionId }

/** A link to a home page section (`/?section=<id>`) that also scrolls there when the URL is already that one. */
export function SectionLink({ section, onClick, ...props }: SectionLinkProps) {
  const pathname = usePathname()
  return (
    <Link
      {...props}
      href={sectionHref(section)}
      scroll={false}
      onClick={(event) => {
        onClick?.(event)
        if (pathname === '/') scrollToSection(section)
      }}
    />
  )
}
