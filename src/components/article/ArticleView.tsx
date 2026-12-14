import Image from 'next/image'
import { TableOfContents } from '@/components/article/TableOfContents'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import type { OutlineEntry } from '@/lib/articleOutline'
import type { Article } from '@/lib/articles'
import { formatLongDate } from '@/lib/dates'

interface ArticleViewProps {
  article: Article
  outline: OutlineEntry[]
}

/**
 * An article, answer first: breadcrumb, title, byline and dates, then the summary ("Em resumo") before the
 * cover and the full text, with a table of contents for its sections.
 */
export function ArticleView({ article, outline }: ArticleViewProps) {
  const { slug, frontmatter, Content } = article
  const { title, description, summary, author, datePublished, dateModified, imgArticle, imgAlt } = frontmatter

  return (
    <article data-analytics-article className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
      <Breadcrumbs
        trail={[
          { name: 'Início', path: '/' },
          { name: 'Artigos', path: '/artigos' },
          { name: title, path: `/artigo/${slug}` },
        ]}
      />

      <header className="mt-6">
        <p className="text-sm font-semibold tracking-wide text-brand uppercase">Artigo</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-primary sm:text-5xl sm:leading-[1.1]">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{description}</p>
        <p className="mt-6 flex flex-wrap gap-x-2 gap-y-1 border-t pt-4 text-sm text-muted-foreground">
          {author && <span className="font-semibold text-foreground">{`Por ${author}`}</span>}
          {datePublished && (
            <span>
              {'· Publicado em '}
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

      {summary && (
        <section aria-labelledby="article-summary-title" className="mt-8 rounded-xl border-l-4 border-brand bg-brand-soft p-5 sm:p-6">
          <h2 id="article-summary-title" className="text-sm font-bold tracking-wide text-brand-strong uppercase">
            Em resumo
          </h2>
          <p className="mt-2 text-base leading-relaxed text-foreground sm:text-lg">{summary}</p>
        </section>
      )}

      <TableOfContents outline={outline} />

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
