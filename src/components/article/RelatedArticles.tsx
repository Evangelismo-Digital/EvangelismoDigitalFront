import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { PendingIcon } from '@/components/navigation/NavigationProgress'
import type { ArticleSummary } from '@/content/articlesIndex'

/** "Leia também": the other articles, so a reader (or crawler) finishing one finds the next. */
export function RelatedArticles({ articles }: { articles: ArticleSummary[] }) {
  if (articles.length === 0) return null
  return (
    <section aria-labelledby="related-articles-title" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
      <h2 id="related-articles-title" className="text-2xl font-bold tracking-tight text-primary">
        Leia também
      </h2>
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {articles.map((article) => (
          <li key={article.id}>
            <Link
              href={`/artigo/${article.id}`}
              className="group flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-primary/40 hover:shadow-card"
            >
              <span className="font-semibold text-primary">{article.title}</span>
              <span className="mt-1 flex-1 text-sm text-muted-foreground">{article.pre}</span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand" aria-hidden="true">
                Ler artigo
                <PendingIcon href={`/artigo/${article.id}`} className="size-4">
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </PendingIcon>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
