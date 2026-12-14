import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArticleView } from '@/components/article/ArticleView'
import { RelatedArticles } from '@/components/article/RelatedArticles'
import { CallToAction } from '@/components/article/CallToAction'
import { FindNearestChurch } from '@/components/church/FindNearestChurch'
import { ContactSection } from '@/components/contact/ContactSection'
import { JsonLd } from '@/components/seo/JsonLd'
import { articlesIndex } from '@/content/articlesIndex'
import { getCallToActionContent } from '@/content/callToAction'
import { articleOutline } from '@/lib/articleOutline'
import { articleSlugs, getArticle, type Article } from '@/lib/articles'
import { buildMetadata, type PageSeo } from '@/lib/seo'
import { articlePageGraph } from '@/lib/structuredData'

interface ArticlePageProps {
  params: Promise<{ artigoId: string }>
}

/** Every article is generated at build time; any other slug is answered on request with a 404. */
export function generateStaticParams() {
  return articleSlugs().map((artigoId) => ({ artigoId }))
}

function articleSeo({ slug, frontmatter }: Article): PageSeo {
  return {
    title: frontmatter.title,
    description: frontmatter.description,
    path: `/artigo/${slug}`,
    image: frontmatter.imgMainCoverPage ?? frontmatter.imgArticle,
    imageAlt: frontmatter.imgAlt ?? frontmatter.title,
    ogType: 'article',
    datePublished: frontmatter.datePublished,
    dateModified: frontmatter.dateModified,
    author: frontmatter.author,
  }
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const article = getArticle((await params).artigoId)
  return article ? buildMetadata(articleSeo(article)) : {}
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { artigoId } = await params
  const article = getArticle(artigoId)
  if (!article) {
    notFound()
  }

  const callToAction = getCallToActionContent(artigoId)

  return (
    <>
      <JsonLd
        data={articlePageGraph({
          slug: article.slug,
          title: article.frontmatter.title,
          description: article.frontmatter.description,
          image: article.frontmatter.imgMainCoverPage ?? article.frontmatter.imgArticle,
          imageAlt: article.frontmatter.imgAlt ?? article.frontmatter.title,
          datePublished: article.frontmatter.datePublished,
          dateModified: article.frontmatter.dateModified,
          author: article.frontmatter.author,
        })}
      />
      <ArticleView article={article} outline={articleOutline(article.slug)} />
      <RelatedArticles articles={articlesIndex.filter((card) => card.id !== article.slug)} />
      <CallToAction title={callToAction.title} content={callToAction.content} />
      <ContactSection variant="article" />
      <FindNearestChurch />
    </>
  )
}
