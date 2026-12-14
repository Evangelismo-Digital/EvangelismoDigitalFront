import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArticleView } from '@/components/article/ArticleView'
import { CallToAction } from '@/components/article/CallToAction'
import { FindNearestChurch } from '@/components/church/FindNearestChurch'
import { ContactSection } from '@/components/contact/ContactSection'
import { JsonLd } from '@/components/seo/JsonLd'
import { getCallToActionContent } from '@/content/callToAction'
import { articleSlugs, getArticle, type Article } from '@/lib/articles'
import { buildJsonLd, buildMetadata, type PageSeo } from '@/lib/seo'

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
    schemaType: 'Article',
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
      <JsonLd data={buildJsonLd(articleSeo(article))} />
      <ArticleView article={article} />
      <CallToAction title={callToAction.title} content={callToAction.content} />
      <ContactSection variant="article" />
      <FindNearestChurch />
    </>
  )
}
