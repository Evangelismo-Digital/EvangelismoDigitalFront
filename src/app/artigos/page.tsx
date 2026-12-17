import type { Metadata } from 'next'
import { ArticleCard } from '@/components/home/ArticleCard'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { JsonLd } from '@/components/seo/JsonLd'
import { articlesIndex } from '@/content/articlesIndex'
import { getArticle } from '@/lib/articles'
import { formatLongDate } from '@/lib/dates'
import { buildMetadata, type PageSeo } from '@/lib/seo'
import { ARTICLES_CRUMB, HOME_CRUMB, collectionPageGraph } from '@/lib/structuredData'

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
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20">
        <Breadcrumbs parents={[HOME_CRUMB]} current={ARTICLES_CRUMB.name} />
        <header className="mt-6 max-w-3xl">
          <p className="text-sm font-semibold tracking-wide text-brand uppercase">Artigos</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-primary sm:text-5xl sm:leading-[1.1]">{SEO.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{SEO.description}</p>
        </header>

        <ul aria-label="Todos os artigos" className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map(({ card, article }, index) => {
            const { summary, description, author, dateModified, datePublished } = article.frontmatter
            const updated = dateModified ?? datePublished
            return (
              <li key={article.slug} className="flex">
                <ArticleCard
                  article={card}
                  headingLevel={2}
                  text={summary ?? description}
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                  // The first card's image is this page's largest paint on phones.
                  priority={index === 0}
                  byline={
                    <>
                      {author && <span className="font-medium text-foreground">{`Por ${author}`}</span>}
                      {updated && (
                        <span>
                          {' · '}
                          <time dateTime={updated}>{`Atualizado em ${formatLongDate(updated)}`}</time>
                        </span>
                      )}
                    </>
                  }
                />
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
