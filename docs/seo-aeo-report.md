# SEO / AEO / GEO: report

Branch `feat/seo-aeo` (from `main` at `2e4d93c`). Architecture and maintenance: `docs/seo-aeo.md`. Every number below comes from runs on 2026-12-13/14 in this repository.

## Before and after

Lighthouse 13.8 on production builds (`npx tsx scripts/lighthouse.ts`, median of 3 runs per page, `LH_RUNS=3`), mobile emulation unless noted. `main` was built in a temporary worktree and measured the same way.

| Page | Performance (mobile) | LCP (mobile) | TBT (mobile) | A11y / Best practices / SEO | Desktop performance |
|---|---|---|---|---|---|
| Home, before → after | 100 → 100 | 1.4 s → 1.4 s | 70 ms → 50 ms | 100 / 100 / 100 → same | 100 → 100 |
| Article, before → after | 100 → 100 | 1.4 s → 0.9 s | 70 ms → 70 ms | 100 / 100 / 100 → same | 100 → 100 |
| Privacy, before → after | 100 → 100 | 0.9 s → 0.9 s | 70 ms → 80 ms | 100 / 100 / 100 → same | 100 → 100 |
| `/artigos` (new) | 100 | 1.4 s | 70 ms | 100 / 100 / 100 | 100 |
| `/encontre-uma-igreja` (new) | 99 | 0.9 s | 150 ms | 100 / 100 / 100 | 100 |

JavaScript loaded before the `load` event (decompressed; `scripts/page-weight.ts`): home 752 → 725 KB, article 748 → 748 KB, privacy 626 → 627 KB; `/artigos` 626 KB, `/encontre-uma-igreja` 739 KB. CLS is 0 everywhere, before and after.

A single early run had shown the home page at 90 (TBT 410 ms); repeated runs showed that was noise, so the like-for-like comparison above uses medians. Performance was already at the ceiling: the gains of this work are in what crawlers and answer engines can read, not in speed. Lighthouse's SEO score was 100 before too, which is why it is not used as evidence here (see the checks below).

What changed for crawlers (verified by `e2e/seo.spec.ts` on the production build):

| | Before | After |
|---|---|---|
| Indexable pages | 5 (home, privacy, 3 articles) | 7 (+ `/artigos`, `/encontre-uma-igreja`) |
| Home title | "Razão & Fé \| Evangelismo Digital" | "Respostas sobre fé e uma igreja perto de você \| Evangelismo Digital" |
| Structured data per page | 1 object (WebPage or Article), author = organization, no ids | 1 `@graph`: Organization, WebSite, WebPage/FAQPage, Article + Person, BreadcrumbList, CollectionPage/ItemList; stable `@id`s, all references resolve |
| FAQ content | none | 6 questions on the home page, 7 on the church finder (visible + FAQPage) |
| Article URLs | `/artigo/deusExiste`, `/artigo/caminhos`, `/artigo/oMal` | descriptive slugs; old URLs 301 |
| Crawler files | robots.txt, sitemap.xml | + named crawlers, `/llms.txt`, `/feed.xml` |

## Tests

| Suite | Result |
|---|---|
| Vitest (unit + integration, seams 1–3) | 713 passed, 0 failed |
| Coverage | statements 99.65%, branches 96.62%, functions 100%, lines 99.81% (gates 90/85/90/90) |
| Stryker on every changed `src` line (pre-push gate) | 524 killed, 0 survived, 0 without coverage; 1 documented equivalent (the header link's `scroll` option for sections) |
| Playwright full matrix (33 projects: Chromium, Firefox, WebKit; 9 viewports), no retries | 1,158 passed, 0 failed, 0 flaky, 0 skipped (incl. `seo.spec.ts` 108, characterization 102, accessibility 150, screens 297, visual 297) |
| Visual baselines | 324 PNGs regenerated in the Playwright image after review |
| Real backend (local `EvangelismoDigitalBackend`) | API contract 24/24; `e2e-real` (3 projects) 48/48 |

Tests by seam: builders (`structuredData.test.ts` 10, `redirects.test.ts` 3, `navigation.test.ts` 11, `seo.test.ts` 4, `articles.test.ts` 6), route outputs (`routes.test.ts` 18 for robots and sitemap, `llms.txt` 3, `feed.xml` 3), pages (`/artigos` 5, `/encontre-uma-igreja` 5, article 9, home 7), E2E `@seo` (18 tests per project: 301s and status codes, content without JavaScript, unique titles/descriptions, canonicals, one valid graph per page, 404 `noindex`, crawler files, internal links).

## New or changed pt-BR copy (for review)

- **Brand definition** (home intro, footer, first FAQ answer, Organization data, llms.txt): "O Evangelismo Digital é um projeto cristão que responde, com respeito e clareza, perguntas sobre fé e questões existenciais e ajuda pessoas a encontrar uma igreja perto de casa."
- **Home:** h1 "Respostas sobre Deus e a fé, e uma igreja perto de você"; "Ver todos os artigos"; finder teaser ("Digite o seu CEP, escolha se vai a pé ou por transporte e veja as igrejas cadastradas mais próximas, com o caminho até cada uma pelo Google Maps. Nossa equipe de voluntários pode ajudar você a conhecer uma delas.", button "Buscar igrejas pelo CEP"); FAQ (6 questions, `src/content/faq.ts` `HOME_FAQ`).
- **/artigos:** h1 "Artigos sobre fé, Deus e o sentido da vida"; intro "Reflexões curtas que respondem, com a Bíblia e a razão, a perguntas como: Deus existe? Todos os caminhos levam a Deus? Se Deus é bom, por que o mal existe?".
- **/encontre-uma-igreja:** intro "Para encontrar uma igreja perto de você, digite o seu CEP…"; section "Buscar igrejas pelo CEP" / "Leva menos de um minuto: CEP, e-mail e, se quiser, telefone."; "Como funciona a busca" (5 steps); FAQ (7 questions, `CHURCH_FINDER_FAQ`); "Quer conversar antes de visitar uma igreja? Fale com a nossa equipe."
- **Articles:** "Em resumo" summaries (3, in each article's frontmatter `summary`); "Por Pr. Moacir Amaro"; "Neste artigo"; "Leia também"; title "Todos os Caminhos Levam a Deus?" → "Todos os caminhos levam a Deus?"; the card "Se Deus é bom, por que existe o mal?" now uses the article's own title "Se Deus é bom, por que o mal existe?"; `dateModified` 2026-12-13.
- **Titles and descriptions:** home, `/artigos`, `/encontre-uma-igreja` (in each `page.tsx` `SEO`).
- **Navigation:** label "Navegação principal" (was "Seções da página inicial"); logo link "Evangelismo Digital, página inicial".
- **/llms.txt:** generated text in `src/app/llms.txt/route.ts`.

## Defects found and fixed along the way

| Defect | Found by | Fix |
|---|---|---|
| Card and article titles differed for the same article | consistency test | cards use the article title (test enforces it) |
| RSS link missing from every page | `seo.spec.ts` | Next merges metadata shallowly: the feed link is added by `buildMetadata` |
| A home card image preloaded with the hero on phones (below the fold) | Lighthouse LCP breakdown | home cards lazy; hero `preload` + `fetchPriority="high"` (Next 16 deprecates `priority`) |
| `/artigos` LCP 2.0 s (lazy first image) | Lighthouse | first card image eager, high priority (1.4 s) |
| The mutation gate refused Next.js route folders (`[artigoId]`) | pre-push gate | glob characters escaped in `scripts/mutation-gate.ts` (tested) |
| First mutation sweep: 130 survivors in the new code (untested fallbacks, copy, dead data) | Stryker | targeted tests; dead data removed (breadcrumb API, image fallback helper, id helper) |
| Lighthouse wrote Chrome profiles into the repo under WSL (`C:\Users\...`) and they were committed locally | Turbopack build failure | removed from the unpushed commits, `.gitignore` guard, Lighthouse runs from a temp dir |

## Limitations and recommendations

- **No guarantees:** structured data, FAQs and `llms.txt` make the site easier to understand and quote; they do not guarantee rich results, rankings or AI citations. Google shows FAQ rich results only for a few authoritative sites; the FAQPage data still describes the page.
- **Church data:** individual church and city pages were out of scope by decision. If churches gain descriptions, schedules, contacts or a public listing endpoint, `Church`/`PlaceOfWorship` pages would become worthwhile.
- **Measurement of AI traffic:** referrals from ChatGPT, Perplexity, Gemini and Copilot can't be told apart today without backend analytics changes (out of scope). ChatGPT links usually carry `utm_source=chatgpt.com`, which the session already records.
- **Author:** only the name is published (no bio or credentials were supplied, so none were invented). A short author bio would strengthen E-E-A-T signals.
- **Social profiles:** only TikTok is in `sameAs`; Instagram and YouTube links still point to `#`.
- **Search consoles:** submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools (outside the codebase).
- **Share image:** articles reuse square covers (2048×2048); a 1200×630 Open Graph image per article would preview better.
