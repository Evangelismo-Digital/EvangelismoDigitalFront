import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { JsonLd } from '@/components/seo/JsonLd'
import { articlesIndex } from '@/content/articlesIndex'
import { getArticle } from '@/lib/articles'
import { formatLongDate } from '@/lib/dates'
import { buildMetadata, type PageSeo } from '@/lib/seo'
import { collectionPageGraph } from '@/lib/structuredData'

const SEO: PageSeo = {
  title: 'Artigos sobre fé, Deus e o sentido da vida',
  description:
    'Reflexões curtas que respondem, com a Bíblia e a razão, a perguntas como: Deus existe? Todos os caminhos levam a Deus? Se Deus é bom, por que o mal existe?',
  path: '/artigos',
}

export const metadata: Metadata = buildMetadata(SEO)

/** Every article, in the editors' order, with what the article says in brief. */
const articles = articlesIndex.map((card) => ({ card, article: getArticle(card.id)! }))

export default function ArticlesPage() {
  return (
    <>
      <JsonLd
        data={collectionPageGraph({
          path: SEO.path,
          name: SEO.title,
          description: SEO.description,
          items: articles.map(({ article }) => ({ name: article.frontmatter.title, path: `/artigo/${article.slug}` })),
        })}
      />
      <div className="mx-auto max-w-4xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
        <Breadcrumbs
          trail={[
            { name: 'Início', path: '/' },
            { name: 'Artigos', path: '/artigos' },
          ]}
        />
        <header className="mt-6 max-w-3xl">
          <p className="text-sm font-semibold tracking-wide text-brand uppercase">Artigos</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-primary sm:text-5xl sm:leading-[1.1]">{SEO.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{SEO.description}</p>
        </header>

        <ul aria-label="Todos os artigos" className="mt-10 space-y-6">
          {articles.map(({ card, article }, index) => {
            const { title, summary, description, author, dateModified, datePublished } = article.frontmatter
            const updated = dateModified ?? datePublished
            const href = `/artigo/${article.slug}`
            return (
              <li key={article.slug}>
                <article className="grid grid-cols-1 overflow-hidden rounded-xl border bg-card shadow-card sm:grid-cols-[14rem_1fr]">
                  <Image
                    src={`/${card.imgpath ?? 'default-image.webp'}`}
                    alt=""
                    width={448}
                    height={336}
                    sizes="(min-width: 640px) 224px, 100vw"
                    // The first card's image is this page's largest paint on phones.
                    {...(index === 0 ? { loading: 'eager' as const, fetchPriority: 'high' as const } : {})}
                    className="aspect-[16/10] h-full w-full object-cover sm:aspect-auto"
                  />
                  <div className="flex flex-col p-5 sm:p-6">
                    <h2 className="text-xl leading-snug font-semibold text-primary">
                      <Link href={href} className="hover:text-brand hover:underline">
                        {title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {author && <span className="font-medium text-foreground">{`Por ${author}`}</span>}
                      {updated && (
                        <span>
                          {' · '}
                          <time dateTime={updated}>{`Atualizado em ${formatLongDate(updated)}`}</time>
                        </span>
                      )}
                    </p>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground">{summary ?? description}</p>
                    <Link href={href} aria-hidden="true" tabIndex={-1} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                      Ler o artigo
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
