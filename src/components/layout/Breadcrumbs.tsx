import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { Crumb } from '@/lib/structuredData'

const separator = <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />

/** Where the page sits (Início › Artigos › …): links to the pages above it, then the current page. Mirrors the BreadcrumbList. */
export function Breadcrumbs({ parents, current }: { parents: Crumb[]; current: string }) {
  return (
    <nav aria-label="Trilha de navegação" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-muted-foreground">
        {parents.map((crumb, index) => (
          <li key={crumb.path} className="flex items-center gap-1.5">
            {index > 0 && separator}
            <Link href={crumb.path} className="inline-flex min-h-11 items-center rounded-sm hover:text-primary hover:underline pointer-fine:min-h-6">
              {crumb.name}
            </Link>
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          {separator}
          <span aria-current="page" className="font-medium text-foreground">
            {current}
          </span>
        </li>
      </ol>
    </nav>
  )
}
