import type { MDXContent } from 'mdx/types'
import { z } from 'zod'
import { findAuthor } from '@/content/authors'
import * as deusExiste from '@/content/articles/deus-existe.mdx'
import * as oMal from '@/content/articles/se-deus-e-bom-por-que-existe-o-mal.mdx'
import * as caminhos from '@/content/articles/todos-os-caminhos-levam-a-deus.mdx'

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD')

export const articleFrontmatterSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
  datePublished: isoDate.optional(),
  dateModified: isoDate.optional(),
  author: z
    .string()
    .min(1)
    .refine((name) => findAuthor(name) !== undefined, 'unknown author (add them to src/content/authors.ts)')
    .optional(),
  /** Answer-first summary: the article's answer in two or three sentences, for /llms.txt and the RSS feed (not shown on the page). */
  summary: z.string().min(1).optional(),
  imgMainCoverPage: z.string().startsWith('/').optional(),
  imgArticle: z.string().startsWith('/').optional(),
  imgAlt: z.string().optional(),
})

export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>

export interface Article {
  slug: string
  frontmatter: ArticleFrontmatter
  Content: MDXContent
}

interface ArticleModule {
  default: MDXContent
  frontmatter: Record<string, unknown>
}

/** Every published article, keyed by its URL slug (`/artigo/<slug>`), which is also the file name. */
const MODULES: Record<string, ArticleModule> = {
  'deus-existe': deusExiste,
  'todos-os-caminhos-levam-a-deus': caminhos,
  'se-deus-e-bom-por-que-existe-o-mal': oMal,
}

/** Builds the registry, failing loudly (at build time) on a malformed or mismatched frontmatter. */
export function loadArticles(modules: Record<string, ArticleModule>): Map<string, Article> {
  const articles = new Map<string, Article>()
  for (const [slug, module] of Object.entries(modules)) {
    const frontmatter = articleFrontmatterSchema.parse(module.frontmatter)
    if (frontmatter.slug !== slug) {
      throw new Error(`Article "${slug}.mdx" declares slug "${frontmatter.slug}"`)
    }
    articles.set(slug, { slug, frontmatter, Content: module.default })
  }
  return articles
}

const ARTICLES = loadArticles(MODULES)

export const articleSlugs = (): string[] => [...ARTICLES.keys()]

export const getArticle = (slug: string): Article | undefined => ARTICLES.get(slug)
