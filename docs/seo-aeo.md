# SEO, AEO and GEO

How the site is made discoverable by search engines (SEO) and quotable by AI answer engines (AEO/GEO). Branch `feat/seo-aeo`; decisions settled with the user on 2026-12-13. Nothing here guarantees rankings, rich results or AI citations: it removes obstacles and states the site's facts clearly.

## Scope

Only what already exists was optimized: no church pages, no geographic pages, no new backend endpoints (the backend has only name, address and coordinates per church, and no public listing). Paid ChatGPT ads and the OpenAI conversion pixel were left out: they are off-site marketing, and a third-party pixel would contradict the consent-gated, first-party-only privacy policy.

## Initial audit (before, on `main` at `2e4d93c`)

| Area | Finding |
|---|---|
| Titles | Home titled "Razão & Fé": did not say what the site is |
| Pages | Articles and the church finder existed only as home sections (`/?section=`, canonical `/`): nothing to rank for "encontrar igreja perto de mim" |
| URLs | camelCase article slugs (`/artigo/deusExiste`, `/artigo/oMal`) |
| Structured data | One loose JSON-LD object per page; no Organization, WebSite, BreadcrumbList, ItemList or FAQPage; no stable `@id`; author was the organization |
| Content | No summaries, related articles, breadcrumbs, FAQ or question-style headings; card and article titles differed |
| Crawling | `robots.txt` allowed all but named no crawler; no `llms.txt`, no feed |
| Lighthouse (production build) | SEO, accessibility, best practices 100 everywhere; performance 100 except home on mobile (90, TBT 410 ms) |

## What was implemented

| Area | Implementation |
|---|---|
| Crawling | `src/app/robots.ts`: every search/answer crawler (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, Applebot, DuckDuckBot) and model-training crawler (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot, Meta-ExternalAgent) named and allowed; `/analytics/` (POST-only proxy) disallowed. Lists in `src/lib/crawlers.ts` |
| Sitemap | `src/app/sitemap.ts`: home, `/artigos`, `/encontre-uma-igreja`, `/privacidade` and every article (dated by frontmatter) |
| URLs | Descriptive slugs; `src/lib/redirects.ts` → `next.config.ts` `redirects()`: old article URLs and `/?section=artigos|encontre-uma-igreja` answer **301** |
| Metadata | `src/lib/seo.ts` `buildMetadata()`: unique title, description, canonical, Open Graph (article dates and author), Twitter card, robots, RSS link on every page; 404 is `noindex` |
| Structured data | `src/lib/structuredData.ts` (typed with `schema-dts`): one `@graph` per page with stable ids (`/#organization`, `/#website`, `/#autor-moacir-amaro`, `<url>#webpage`, `#article`, `#breadcrumb`, `#itemlist`); references resolve inside each graph; FAQ pages are `["WebPage","FAQPage"]` with the visible questions |
| Pages | `/artigos` (CollectionPage + ItemList), `/encontre-uma-igreja` (answer-first intro, the CEP search, how it works, FAQ); navigation points at both |
| Articles | Author **Pr. Moacir Amaro** (Person) with the organization as publisher; answer-first `summary` in `/llms.txt` and the RSS feed (not shown on the page); table of contents with stable heading anchors; breadcrumbs; "Leia também"; consistent titles |
| Home | Descriptive h1 and first paragraph, visible FAQ with the brand definition, then the full CEP search at the bottom (the hero and the header link to the finder page) |
| Entity | One brand definition (`src/content/brand.ts`) reused by the home FAQ, footer, Organization data and `llms.txt`; `sameAs` lists only real profiles (TikTok) |
| AI files | `/llms.txt` (llmstxt.org format, generated from the articles; experimental) and `/feed.xml` (RSS 2.0 with `dc:creator`) |

### AEO principles applied (from the brief and the supplied HubSpot transcript)

- **Brand recognition:** the same one-sentence definition of the project everywhere.
- **Intent mapping:** headings and FAQs written as the long, conversational questions people ask ("Como encontrar uma igreja perto de mim?", "Não sei o meu CEP. O que faço?", "Se Deus é bom, por que o mal existe?").
- **Presence quality (citable structure):** each answer stands alone; article summaries answer the title's question in two or three sentences; sections have stable anchors; content is server-rendered and readable without JavaScript.
- **Earned, not bought:** everything is organic content and markup.

## Architecture

```
src/content/brand.ts        BRAND_DESCRIPTION, BRAND_PROFILES (single source of the entity description)
src/content/authors.ts      known authors (frontmatter `author` must match one)
src/content/faq.ts          HOME_FAQ, CHURCH_FINDER_FAQ (visible text and FAQPage data)
src/lib/seo.ts              buildMetadata(), FEED_LINK
src/lib/structuredData.ts   homePageGraph(), pageGraph(), collectionPageGraph(), articlePageGraph(), serializeJsonLd()
src/lib/redirects.ts        permanentRedirects() (used by next.config.ts)
src/lib/crawlers.ts         crawler lists for robots.ts
src/lib/articleOutline.ts   article sections for the table of contents (read from the MDX at build time)
src/app/{robots,sitemap}.ts, src/app/llms.txt/route.ts, src/app/feed.xml/route.ts
src/components/seo/{JsonLd,Faq}.tsx, src/components/layout/Breadcrumbs.tsx
```

Everything is statically generated; metadata and JSON-LD are in the server HTML.

## Maintaining it

- **New article:** add the `.mdx` (frontmatter `title`, `slug` = file name, `description`, `summary`, `author`, dates, images), import it in `src/lib/articles.ts` `MODULES`, add its card to `src/content/articlesIndex.ts` (same title) and its call to action to `src/content/callToAction.ts`. Sitemap, `/artigos`, `llms.txt`, the feed and the related articles pick it up; `src/lib/articles.test.ts` fails if a piece is missing or a title differs.
- **New author:** add them to `src/content/authors.ts` (never invent credentials).
- **Renaming a URL:** add a 301 to `src/lib/redirects.ts`.
- **FAQ:** edit `src/content/faq.ts`; the page and its structured data change together.

## Tests

Seams agreed with the user: (1) builders in `src/lib` (`structuredData`, `seo`, `redirects`, `navigation` tests); (2) route outputs (`routes.test.ts`, `llms.txt`/`feed.xml` route tests); (3) pages rendered from their Server Components (`src/app/**/page.test.tsx`); (4) Playwright on the production build: `e2e/seo.spec.ts` (`@seo`: 301s and status codes, content with JavaScript disabled, unique titles/descriptions/canonicals, one valid graph per page, crawler files, internal links), plus the updated characterization baseline (`e2e/baseline/seo.json`), accessibility, screen and visual suites.

## Measurements

See "Before and after" in `docs/seo-aeo-report.md`.
