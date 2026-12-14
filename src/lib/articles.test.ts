import { describe, expect, it } from 'vitest'
import { articleSlugs, getArticle, loadArticles } from '@/lib/articles'
import { articlesIndex } from '@/content/articlesIndex'
import { callToActionContent } from '@/content/callToAction'

const Content = () => null

describe('the article registry', () => {
  it('holds every published article, its slug matching the file name', () => {
    expect(articleSlugs().sort()).toEqual(['deus-existe', 'se-deus-e-bom-por-que-existe-o-mal', 'todos-os-caminhos-levam-a-deus'])
    for (const slug of articleSlugs()) {
      const article = getArticle(slug)!
      expect(article.frontmatter.slug).toBe(slug)
      expect(article.frontmatter.title).not.toBe('')
      expect(typeof article.Content).toBe('function')
    }
  })

  it('has a home page card and a call to action for every article (the other places an article touches)', () => {
    expect(articlesIndex.map((card) => card.id).sort()).toEqual(articleSlugs().sort())
    for (const slug of articleSlugs()) {
      expect(callToActionContent[slug]).toBeDefined()
    }
  })

  it('returns nothing for an unknown slug', () => {
    expect(getArticle('inexistente')).toBeUndefined()
  })

  it('rejects malformed frontmatter and a slug that does not match its file', () => {
    expect(() => loadArticles({ x: { default: Content, frontmatter: { title: 'T', slug: 'x' } } })).toThrow()
    expect(() =>
      loadArticles({ x: { default: Content, frontmatter: { title: 'T', slug: 'x', description: 'd', datePublished: '01/11/2025' } } }),
    ).toThrow(/YYYY-MM-DD/)
    expect(() => loadArticles({ x: { default: Content, frontmatter: { title: 'T', slug: 'y', description: 'd' } } })).toThrow(
      'Article "x.mdx" declares slug "y"',
    )
  })
})
