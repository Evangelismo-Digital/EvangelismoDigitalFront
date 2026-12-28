'use client'

import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { ArticleCard } from '@/components/home/ArticleCard'
import { PendingIcon } from '@/components/navigation/NavigationProgress'
import { Section } from '@/components/home/Section'
import { Button } from '@/components/ui/button'
import { articlesIndex, type ArticleSummary } from '@/content/articlesIndex'
import { cn } from '@/lib/utils'

export const ARTICLES_PER_PAGE = 3

export function ArticlesSection({ articles = articlesIndex }: { articles?: ArticleSummary[] }) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(articles.length / ARTICLES_PER_PAGE))
  const start = (page - 1) * ARTICLES_PER_PAGE
  const visible = articles.slice(start, start + ARTICLES_PER_PAGE)

  const goTo = (target: number) => setPage(Math.min(Math.max(1, target), totalPages))

  return (
    <Section id="artigos" labelledBy="artigos-title" className="bg-card">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="artigos-title" className="text-4xl tracking-tight text-primary sm:text-5xl">Artigos</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">Reflexões do Pr. Moacir Amaro sobre fé, razão e a vida cristã.</p>
        </div>
        <Link href="/artigos" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:text-brand hover:underline">
          Ver todos os artigos
          <PendingIcon href="/artigos" className="size-4">
            <ArrowRight className="size-4" aria-hidden="true" />
          </PendingIcon>
        </Link>
      </div>

      <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {visible.map((article) => (
          <li key={article.id} className="flex">
            <div className="flex w-full">
              <ArticleCard article={article} />
            </div>
          </li>
        ))}
      </ul>

      {totalPages > 1 && (
        <nav aria-label="Páginas de artigos" className="mt-10 flex justify-center">
          <ul className="flex items-center gap-1">
            <li>
              <Button variant="ghost" onClick={() => goTo(page - 1)} disabled={page === 1}>
                <ChevronLeft aria-hidden="true" />
                Anterior
              </Button>
            </li>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
              <li key={number}>
                <Button
                  variant={number === page ? 'default' : 'ghost'}
                  size="icon"
                  aria-current={number === page ? 'page' : undefined}
                  aria-label={`Página ${number}`}
                  onClick={() => goTo(number)}
                  className={cn(number === page && 'pointer-events-none')}
                >
                  {number}
                </Button>
              </li>
            ))}
            <li>
              <Button variant="ghost" onClick={() => goTo(page + 1)} disabled={page === totalPages}>
                Próxima
                <ChevronRight aria-hidden="true" />
              </Button>
            </li>
          </ul>
        </nav>
      )}
    </Section>
  )
}
