import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import { SectionLink } from '@/components/home/SectionLink'
import type { Article } from '@/lib/articles'
import { formatLongDate } from '@/lib/dates'

/** An article: header (title, author, dates), cover image and the MDX body as readable prose. */
export function ArticleView({ article }: { article: Article }) {
  const { frontmatter, Content } = article
  const { title, description, author, datePublished, dateModified, imgArticle, imgAlt } = frontmatter

  return (
    <article data-analytics-article className="mx-auto max-w-3xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14">
      <SectionLink
        section="artigos"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-muted-foreground hover:text-primary pointer-fine:min-h-8"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Todos os artigos
      </SectionLink>

      <header className="mt-6">
        <p className="text-sm font-semibold tracking-wide text-brand uppercase">Artigo</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-primary sm:text-5xl sm:leading-[1.1]">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{description}</p>
        <p className="mt-6 flex flex-wrap gap-x-2 gap-y-1 border-t pt-4 text-sm text-muted-foreground">
          {author && <span className="font-semibold text-foreground">{author}</span>}
          {datePublished && (
            <span>
              {'Publicado em '}
              <time dateTime={datePublished}>{formatLongDate(datePublished)}</time>
            </span>
          )}
          {dateModified && dateModified !== datePublished && (
            <span>
              {'· Atualizado em '}
              <time dateTime={dateModified}>{formatLongDate(dateModified)}</time>
            </span>
          )}
        </p>
      </header>

      {imgArticle && (
        <Image
          src={imgArticle}
          alt={imgAlt ?? title}
          width={1200}
          height={800}
          priority
          sizes="(min-width: 768px) 720px, 100vw"
          className="mt-8 aspect-[3/2] w-full rounded-2xl object-cover shadow-card"
        />
      )}

      <div className="prose prose-lg mt-10 max-w-none prose-slate prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-primary prose-a:text-primary prose-a:underline-offset-4 hover:prose-a:text-brand prose-strong:text-foreground prose-blockquote:border-brand prose-blockquote:text-foreground [&_blockquote_p]:before:content-none [&_blockquote_p]:after:content-none">
        <Content />
      </div>
    </article>
  )
}
