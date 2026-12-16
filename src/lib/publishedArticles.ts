import { articlesIndex } from '@/content/articlesIndex'
import { getArticle, type Article } from '@/lib/articles'

/** The published articles in the editors' order (the order of the home page and /artigos). */
export function publishedArticles(): Article[] {
  return articlesIndex.map((card) => getArticle(card.id)).filter((article): article is Article => article !== undefined)
}
