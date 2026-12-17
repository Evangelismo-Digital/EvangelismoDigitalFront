# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Portuguese-language (pt-BR) evangelism site published at `https://www.findhope.digital`. Next.js 16 (App Router) + React 19 + TypeScript (strict), Tailwind CSS v4 + shadcn/ui, deployed on Vercel. All user-facing copy is in Portuguese; keep it that way. Migration history and the decisions behind this stack: `docs/nextjs-migration-plan.md`.

## Commands

`package.json` lists every script. The ones with a catch:

- `npm run build` bakes `CONFIG_*` into the client bundle at build time.
- `npm run dev` first runs `predev` (`scripts/dev-cache.ts`): it clears Turbopack's `.next/dev` cache when the commit or `package-lock.json` changed since the last run (a stale cache served CSS missing new Tailwind classes).
- `npm run test:e2e` builds the app itself (into `.next-e2e`, fake backend URLs) and serves it with `next start` on 5199; stop anything on that port first.
- `scripts/playwright-docker.sh [args]` runs Playwright in the CI's image: needed for Firefox/WebKit on this machine and for visual baselines (`npm run test:visual:update`).
- `npm run test:api` / `npm run test:e2e:real` need `EvangelismoDigitalBackend` running locally (`docker compose up -d`, `npm run db:seed`, `npm run dev`); the real E2E starts `next dev` on 5173 for the backend's CORS.

Testing conventions, coverage exclusions, Playwright projects and baselines: `docs/testing.md`.

**Pre-push gate** — this project's gate is ESLint + Vitest (with the coverage gate) + Playwright + Stryker (not ruff/pytest/mutmut), run by `scripts/prepush.sh [base]`:
1. **lint** — `eslint . --max-warnings 0`, then `npm run typecheck`.
2. **unit** — `vitest run --coverage`: fails below 90% statements/lines/functions, 85% branches.
3. **e2e** — the full Playwright matrix in Docker (Chromium projects only when Docker is unavailable).
4. **mutation** — `scripts/mutation-gate.ts` runs Stryker only on the `src` lines added or changed in `base...HEAD` and fails on any `Survived`/`NoCoverage` mutant (kill it with a test, or mark a proven equivalent with `// Stryker disable next-line <Mutator>: <reason>`). Suspended on `feat/nextjs-migration` only, with the user's approval.

`base` defaults to the merge-base with `origin/main`. A local `.git/hooks/pre-push` calls the script. Re-run one step with `PREPUSH_ONLY=lint|unit|e2e|mutation npm run prepush`. Never bypass with `--no-verify` without the user's say-so.

`.npmrc` sets `save-exact=true`. `.env` holds `CONFIG_API_URL` and `CONFIG_WEB3FORMS_ACCESS_KEY` (public: `next.config.ts` `env` inlines them under these names, since Next only exposes `NEXT_PUBLIC_*` by itself) and the server-only `ANALYTICS_API_URL` / `ANALYTICS_PROXY_SECRET` (never prefix those with `CONFIG_`). `.env` is not committed.

## Architecture

Layout follows `~/MissionAppFrontend` (a read-only reference, MUI-based; only its identity was ported): `src/app` (routes), `src/components/<feature>` + `src/components/ui` (shadcn), `src/lib` (logic), `src/services` (HTTP), `src/schemas` (Zod), `src/hooks`, `src/content` (copy and articles), `src/types`.

**Routes** — `/` (home: hero, then the sections `artigos` (cards), `recursos`, `quem-somos`, `contato`, `perguntas-frequentes` and, last, `encontre-uma-igreja` (the full CEP search, also on its own page; links and buttons point to the page)), `/artigos` (every article), `/encontre-uma-igreja` (the CEP search, how it works, FAQ), `/artigo/[artigoId]` (static for every article, any other slug is a real 404 via `notFound()` and the segment's `not-found.tsx`), `/privacidade`, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/feed.xml`, and the `/analytics/[...path]` route handler. All pages are statically generated. Old URLs (camelCase article slugs, `/?section=artigos|encontre-uma-igreja`) answer 301 (`src/lib/redirects.ts`, used by `next.config.ts`).

**Navigation** — `NAV_ITEMS` (`src/lib/navigation.ts`): "Artigos" and "Encontre uma igreja" are pages; "Recursos", "Quem somos" and "Contato" go to `/?section=<id>` on the home page. `SectionScroller` (inside `Suspense`, it reads `useSearchParams`) scrolls the section into view once fonts and images have loaded and never pulls back someone who already scrolled; `SectionLink` and the header also scroll when the URL does not change. Sections carry `scroll-mt-(--header-height)` and `tabIndex={-1}`: focus moves to the section, below the fixed 64px header. The header is URL-aware, so the layout renders it inside `Suspense` with `SiteHeaderFallback` for the static HTML.

**Loading feedback** — `NavigationProgress` (layout, inside `Suspense`; store in `src/lib/navigation/progress.ts`) watches clicks on links to other pages; when the page takes longer than `NAVIGATION_FEEDBACK_DELAY_MS` (150ms, so prefetched pages never flicker) it shows an orange bar under the header, covers the content with the target page's placeholder (`LoadingScreens.tsx`, by pathname) and announces "Carregando página…" in a polite status. Cards and link-buttons wrap their icon in `PendingIcon href=…`, which becomes a spinner for the clicked link. All of it is client-only: do not add route `loading.tsx` files, Next would put the placeholder in the static HTML and hide the content from readers and crawlers without JavaScript (`e2e/seo.spec.ts` fails).

**Hydration** — everything is server-rendered first, so client state must not change the first render: consent is `unknown` on the server (`useConsent`, `useSyncExternalStore`), read-aloud support and accessibility preferences use server snapshots too. Fixed ids per page instead of `useId()` where tests or `aria-describedby` rely on them (one form per page).

**Articles are MDX** — `src/content/articles/<slug>.mdx` (descriptive kebab-case slug) with YAML frontmatter, compiled by `@next/mdx` with `remark-frontmatter` + `remark-mdx-frontmatter` (named in `next.config.ts` as strings, for Turbopack). `src/lib/articles.ts` imports each module into a registry and validates the frontmatter with Zod at build time (slug must equal the file name, dates `YYYY-MM-DD`, `author` must be in `src/content/authors.ts`; `summary` is the answer-first summary, not shown on pages: it feeds `/llms.txt` and the RSS feed). `##` headings get stable ids (`src/mdx-components.tsx`) used by the table of contents (`src/lib/articleOutline.ts`). Adding an article touches four places:
1. `src/content/articles/<slug>.mdx` — content and frontmatter (`dateModified` puts it in the sitemap).
2. `src/lib/articles.ts` — import it into `MODULES`.
3. `src/content/articlesIndex.ts` — the card (same title as the article; `id` = slug).
4. `src/content/callToAction.ts` — keyed by slug, `default` fallback.
`src/lib/articles.test.ts` fails when a piece is missing or a card title differs from the article's.

**SEO / AEO** — details and maintenance: `docs/seo-aeo.md`. `src/lib/seo.ts` builds each page's `Metadata` (title, description, canonical, Open Graph incl. article dates and author, Twitter, robots, RSS link). `src/lib/structuredData.ts` builds one schema.org `@graph` per page (typed with `schema-dts`; stable `@id`s; Organization, WebSite, WebPage/FAQPage, Article + Person author, BreadcrumbList, CollectionPage/ItemList), rendered by `JsonLd`. The brand definition lives once in `src/content/brand.ts`; FAQs in `src/content/faq.ts` (visible text and FAQPage data together; only facts the site guarantees). `robots.ts` names every search and AI crawler (all allowed). Head and graph per route must match `e2e/baseline/seo.json` (re-record with `CHARACTERIZE_UPDATE=1` after an intended change). Base URL and names: `src/lib/site.ts`.

**Backend calls** — the backend (`~/EvangelismoDigitalBackend`, NestJS on Fastify) is called only by `GET /churches/nearest?cep=&mode=pedestrian|transport` in `src/services/nearestChurches.service.ts`, which validates the payload with Zod and maps HTTP status + backend `code` to the approved pt-BR messages (`NEAREST_CHURCHES_MESSAGES`). Backend errors are `{ message, code }` (`src/lib/isErrorResponse.ts`). Both forms post to Web3Forms (`src/services/web3forms.service.ts`): the contact form via `useFormSubmission`, every church search via `churchSearchLead.service.ts` (email, phone, CEP, travel mode, nearest church, sent once the result is known). Phones are optional and Brazilian (`src/lib/phone.ts`: DDD + 8/9 digits, masked, kept as digits; the backend applies the same rule).

**Forms** — `ContactForm` (react-hook-form + Zod, `src/schemas/contactForm.schema.ts`) in `ContactSection` (`home` or `article` copy); the result is a `ResultDialog` that stays open until closed (no timer, WCAG 2.2.1). `FindNearestChurch` (`src/schemas/churchSearch.schema.ts`): travel mode radios ("A pé" default / "Por transporte"; changing it after a search repeats it), CEP and email required, phone optional; results replace the illustration (beside the form from `lg`, below it on smaller screens) and are scrolled into view. `ChurchListView` draws the route from the CEP through each church; each card is a stretched link to Google Maps directions starting at the backend's `origin` (`src/lib/googleMapsUrl.ts`). Results come from `useNearestChurches` (TanStack Query keyed by CEP); `Providers` persists only successful nearest-church queries to `localStorage` for 7 days (`src/lib/query/persistence.ts`); bump `PERSIST_BUSTER` when the cached shape changes. Submit handlers are wrapped as `onSubmit={(e) => void handleSubmit(fn)(e)}`: calling `handleSubmit(fn)` during render trips the React Compiler `refs` rule.

**Cookies and analytics** — first-party, consent-gated (`src/lib/analytics/`; design: `docs/cookie-consent-analytics-plan.md`; backend contract: `EvangelismoDigitalBackend/docs/analytics-cookie-architecture.md`).
- **Proxy:** the browser only calls same-origin `/analytics/*`. `src/app/analytics/[...path]/route.ts` forwards POST/OPTIONS to `${ANALYTICS_API_URL}/analytics/...` with `x-analytics-proxy: $ANALYTICS_PROXY_SECRET`, passing cookies and `Set-Cookie` through, and answers 404 for any path outside the analytics routes or while unconfigured (`src/lib/analytics/proxy.ts`).
- **Consent:** `consent.ts` reads/writes `ed_consent` in the backend's exact format (`v1:analytics=1,marketing=0`; `CONSENT_VERSION` must match the backend's). `AnalyticsConsentProvider` starts/stops tracking and revokes server-side before storing a refusal. Global Privacy Control counts as "Recusar".
- **Banner:** `CookieConsentBanner`, approved copy, "Aceitar"/"Recusar" styled identically, never in the static HTML, reserves its height at the bottom while open; the footer's "Preferências de cookies" reopens it. `/privacidade` is a **draft pending legal review**.
- **Tracking** (only with consent, never on the server or in automated browsers without `__ANALYTICS_E2E__`): `AnalyticsRouteTracker` (`page_view`, `page_exit` with visible time and depth against `[data-analytics-article]`, `scroll_depth`, `outbound_click`), `FindNearestChurch` (`search`: mode, outcome, count; never CEP or email), `ContactForm` (`form_start`, `form_submit`). Batched by `EventQueue`. Accessibility features are never tracked.

**Accessibility** — target WCAG 2.2 AA. One h1 per page, sections as h2. Header controls: "Ouvir página" (`ReadAloud`: browser `speechSynthesis`, reads `main` block by block, skips forms, navigation and `[data-read-aloud="skip"]`, prefers a local pt-BR voice) and the preferences dialog (`AccessibilityPreferences`: text size 100/115/130%, high contrast, reduced motion, Atkinson Hyperlegible). Preferences live in `localStorage` (`src/lib/a11y/preferences.ts`) and become `data-a11y-*` attributes on `<html>`, set before first paint by `A11Y_BOOT_SCRIPT` in the layout (hence `suppressHydrationWarning` on `<html>`); `globals.css` turns them into styles. Use `scrollBehavior()` for any JS scroll so reduced motion is honoured. Any video or audio added to the site must have captions or a transcript.

**Styling** — Tailwind v4 tokens in `src/app/globals.css` (navy `--primary` #0D2B5C, orange `--brand` #C2410C, DM Sans via `next/font`, 10px radius); every text pair is AA, ratios noted there. shadcn/ui components in `src/components/ui` (tuned: 44px buttons/inputs on touch, `brand` button variant); native radios/checkboxes styled with Tailwind where react-hook-form needs real inputs. Responsive grids need an explicit `grid-cols-1` base (an implicit `auto` column grows to an image's intrinsic width). Images are `next/image` from `public/` (root-relative paths). Light theme only.
