import type { Article, BreadcrumbList, ItemList, ListItem, Organization, Person, Question, WebSite } from 'schema-dts'
import { findAuthor, type Author } from '@/content/authors'
import { BRAND_DESCRIPTION, BRAND_PROFILES } from '@/content/brand'
import { SITE_LOCALE, SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site'

/**
 * schema.org structured data as one `@graph` per page. Every entity has a stable `@id`, and entities refer to
 * each other by id (an article's author and publisher, a page's website), so search engines and AI systems
 * see one consistent set of facts. Only what the page visibly shows goes in.
 */

export const ORGANIZATION_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`

/** `https://host` for the home page, `https://host/path` elsewhere (the canonical form of each page). */
const pageUrl = (path: string) => (path === '/' ? SITE_URL : absoluteUrl(path))
/** Fragment ids hang off the page URL; the home page's off `https://host/`, like the site-wide ids. */
const idBase = absoluteUrl
const ref = (id: string) => ({ '@id': id })
const iso = (date: string) => new Date(`${date}T00:00:00Z`).toISOString()

type Node = Record<string, unknown>

export interface JsonLdGraph {
  '@context': 'https://schema.org'
  '@graph': Node[]
}

const graphOf = (nodes: Node[]): JsonLdGraph => ({ '@context': 'https://schema.org', '@graph': nodes })

function organization(): Organization & Node {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL,
    description: BRAND_DESCRIPTION,
    logo: { '@type': 'ImageObject', url: absoluteUrl('/apologetia.png') },
    sameAs: BRAND_PROFILES,
  }
}

function website(): WebSite & Node {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: SITE_URL,
    description: BRAND_DESCRIPTION,
    inLanguage: SITE_LOCALE,
    publisher: ref(ORGANIZATION_ID),
  }
}

const authorId = (author: Author) => `${SITE_URL}/#${author.key}`

function person(author: Author): Person & Node {
  return {
    '@type': 'Person',
    '@id': authorId(author),
    name: author.name,
    ...(author.honorificPrefix && { honorificPrefix: author.honorificPrefix }),
  }
}

export interface Crumb {
  name: string
  path: string
}

function breadcrumbList(id: string, trail: Crumb[]): BreadcrumbList & Node {
  return {
    '@type': 'BreadcrumbList',
    '@id': id,
    itemListElement: trail.map(
      (crumb, index): ListItem => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: pageUrl(crumb.path) }),
    ),
  }
}

export interface FaqEntry {
  question: string
  answer: string
}

const questions = (faq: FaqEntry[]): Question[] =>
  faq.map((entry) => ({ '@type': 'Question', name: entry.question, acceptedAnswer: { '@type': 'Answer', text: entry.answer } }))

/** The crumbs every trail starts with, shared by the visible breadcrumbs and the BreadcrumbList. */
export const HOME_CRUMB: Crumb = { name: 'Início', path: '/' }
export const ARTICLES_CRUMB: Crumb = { name: 'Artigos', path: '/artigos' }

export interface PageInput {
  path: string
  name: string
  description: string
  /** The page's name in the breadcrumb trail (Início › …); omitted for the home page. */
  breadcrumb?: string
  /** Questions and answers shown on the page: they make it an FAQPage. */
  faq?: FaqEntry[]
}

function webPage({ path, name, description, breadcrumb, faq }: PageInput, extra: Node = {}): Node {
  const url = pageUrl(path)
  const base = idBase(path)
  const hasFaq = faq !== undefined && faq.length > 0
  return {
    '@type': hasFaq ? ['WebPage', 'FAQPage'] : 'WebPage',
    '@id': `${base}#webpage`,
    url,
    name,
    description,
    inLanguage: SITE_LOCALE,
    isPartOf: ref(WEBSITE_ID),
    ...(breadcrumb && { breadcrumb: ref(`${base}#breadcrumb`) }),
    ...(hasFaq && { mainEntity: questions(faq) }),
    ...extra,
  }
}

function crumbsFor({ path, breadcrumb }: PageInput): Node[] {
  return breadcrumb ? [breadcrumbList(`${idBase(path)}#breadcrumb`, [HOME_CRUMB, { name: breadcrumb, path }])] : []
}

/** Any page of the site (with its FAQ, if it shows one). */
export function pageGraph(page: PageInput): JsonLdGraph {
  return graphOf([organization(), website(), webPage(page), ...crumbsFor(page)])
}

/** The home page: the site and the organization behind it. */
export function homePageGraph(page: Omit<PageInput, 'path' | 'breadcrumb'> = { name: SITE_NAME, description: BRAND_DESCRIPTION }): JsonLdGraph {
  return graphOf([organization(), website(), webPage({ ...page, path: '/' }, { about: ref(ORGANIZATION_ID) })])
}

export interface CollectionInput extends Omit<PageInput, 'breadcrumb'> {
  items: Crumb[]
}

/** A listing page (/artigos): the list of items is the page's main entity. */
export function collectionPageGraph({ items, ...page }: CollectionInput): JsonLdGraph {
  const url = pageUrl(page.path)
  const list: ItemList & Node = {
    '@type': 'ItemList',
    '@id': `${url}#itemlist`,
    numberOfItems: items.length,
    itemListElement: items.map((item, index): ListItem => ({ '@type': 'ListItem', position: index + 1, name: item.name, url: pageUrl(item.path) })),
  }
  const withCrumb = { ...page, breadcrumb: page.name }
  return graphOf([
    organization(),
    website(),
    { ...webPage(withCrumb), '@type': 'CollectionPage', mainEntity: ref(list['@id'] as string) },
    list,
    ...crumbsFor(withCrumb),
  ])
}

export interface ArticleInput {
  slug: string
  title: string
  description: string
  image?: string
  imageAlt?: string
  datePublished?: string
  dateModified?: string
  author?: string
}

/** An article: written by its author, published by the organization, under Início › Artigos. */
export function articlePageGraph(input: ArticleInput): JsonLdGraph {
  const author = input.author ? findAuthor(input.author) : undefined
  if (input.author && !author) {
    throw new Error(`Unknown author "${input.author}"`)
  }
  const path = `/artigo/${input.slug}`
  const url = pageUrl(path)
  const article: Article & Node = {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: input.title,
    description: input.description,
    ...(input.image && {
      image: { '@type': 'ImageObject', url: absoluteUrl(input.image), ...(input.imageAlt && { caption: input.imageAlt }) },
    }),
    ...(input.datePublished && { datePublished: iso(input.datePublished) }),
    ...((input.dateModified ?? input.datePublished) && { dateModified: iso((input.dateModified ?? input.datePublished)!) }),
    inLanguage: SITE_LOCALE,
    ...(author && { author: ref(authorId(author)) }),
    publisher: ref(ORGANIZATION_ID),
    mainEntityOfPage: ref(`${url}#webpage`),
    isPartOf: ref(WEBSITE_ID),
  }
  const page = webPage({ path, name: input.title, description: input.description, breadcrumb: input.title })
  return graphOf([
    organization(),
    website(),
    ...(author ? [person(author)] : []),
    page,
    breadcrumbList(`${url}#breadcrumb`, [HOME_CRUMB, ARTICLES_CRUMB, { name: input.title, path }]),
    article,
  ])
}

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so content can never close the tag. */
export function serializeJsonLd(data: JsonLdGraph | Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
