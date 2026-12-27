import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { PendingIcon } from '@/components/navigation/NavigationProgress'
import { cardImageSrc, type ArticleSummary } from '@/content/articlesIndex'

type ArticleCardProps = {
  article: ArticleSummary
  /** h3 inside a home section, h2 where the cards are the page's own content (/artigos). */
  headingLevel?: 2 | 3
  /** Author and date line under the title. */
  byline?: ReactNode
  /** The text under the title; the card's teaser by default. */
  text?: string
  /** The image's `sizes`, matching the grid the card sits in. */
  sizes?: string
  /** The page's largest paint: load the image right away. */
  priority?: boolean
}

/** A whole-card link to an article: image, question and teaser. */
export function ArticleCard({
  article,
  headingLevel = 3,
  byline,
  text = article.pre,
  sizes = '(min-width: 1024px) 360px, (min-width: 768px) 33vw, 100vw',
  priority = false,
}: ArticleCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const href = `/artigo/${article.id}`
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border bg-card shadow-card transition-shadow focus-within:shadow-raised hover:shadow-raised">
      <div className="aspect-[16/10] overflow-hidden bg-muted">
        <Image
          src={cardImageSrc(article)}
          alt=""
          width={640}
          height={400}
          sizes={sizes}
          {...(priority ? { loading: 'eager' as const, fetchPriority: 'high' as const } : {})}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        {headingLevel === 3 && article.topic && (
          <span className="mb-2 text-xs font-bold tracking-wider text-brand uppercase">{article.topic}</span>
        )}
        <Heading className={headingLevel === 3 ? 'font-editorial text-2xl leading-tight font-medium text-primary' : 'text-lg leading-snug font-semibold text-primary'}>
          {/* The stretched link makes the whole card clickable while the link's name stays the title. */}
          <Link href={href} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring">
            {article.title}
          </Link>
        </Heading>
        {byline && <p className="mt-1 text-sm text-muted-foreground">{byline}</p>}
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
        <span aria-hidden="true" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
          Ler artigo
          <PendingIcon href={href} className="size-4">
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </PendingIcon>
        </span>
      </div>
    </article>
  )
}
