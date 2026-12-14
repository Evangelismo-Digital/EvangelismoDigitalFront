# Next.js 16 migration and redesign

Migration of the Vite + React 19 SPA (Bootstrap 5, Puppeteer prerender) to Next.js 16 App Router with Tailwind CSS v4 and shadcn/ui, plus a redesign based on the visual identity of `~/MissionAppFrontend` (a read-only reference).

## Decisions (settled with the user on 2026-12-12)

| Topic | Decision |
|---|---|
| UI stack | Tailwind v4 + shadcn/ui. The reference uses MUI v9: only its tokens are ported (navy `#0D2B5C`, orange `#C2410C`, DM Sans, 10px radius, shadows). Light theme only. |
| Hosting | Standard Next build on Vercel; `/`, `/artigo/[artigoId]` (from `generateStaticParams`) and `/privacidade` are static. Unknown articles return a real 404. |
| Analytics proxy | `vercel.json` `routes` are replaced by the Next route handler `app/analytics/[...path]/route.ts`, which injects `ANALYTICS_PROXY_SECRET` on the server. `ANALYTICS_*` stay server-only. |
| Env vars | `CONFIG_API_URL` and `CONFIG_WEB3FORMS_ACCESS_KEY` keep their names, exposed through `next.config.ts` `env`. |
| Sitemap | `app/sitemap.ts` reads the MDX frontmatter; the legacy `articlesData/*.ts` files are deleted. |
| Accessibility | WCAG 2.2 AA; a preferences panel (text size, high contrast, reduced motion, readable font; localStorage, functional, not consent-gated); read-aloud (`speechSynthesis`, on every page, prefers a local voice); a captions policy for any future video/audio. No VLibras. `/privacidade` documents both features (still a legal-review draft). No analytics events for accessibility usage. |
| Copy | New pt-BR copy may be drafted; every new or changed text is listed in the final report. |
| Tests | Vitest + RTL + MSW, Playwright + axe-core. Coverage ≥ 90% statements/lines/functions, ≥ 85% branches. |
| CI | GitHub Actions; full matrix on every PR (Chromium/Firefox/WebKit × 9 viewports); screenshot baselines generated in the official Playwright Docker image. Backend mocked; the real-backend suites (`api-tests/`, `e2e-real/`) stay local and opt-in. |
| Mutation | Out of scope. The Stryker step of the pre-push gate is suspended on `feat/nextjs-migration` only, with the user's explicit approval. |
| Tooling | ESLint only (no Prettier/Husky/commitlint); npm. |
| Delivery | Branch `feat/nextjs-migration` off `b7b179c`; one local commit per phase; one push and one PR to `main` at the end. |

## Phases

1. Inventory + characterization: framework-agnostic Playwright specs and reference screenshots of the current app.
2. Scaffold Next.js 16, Tailwind v4, shadcn/ui, strict TS, Vitest + MSW, Playwright against `next build && next start`.
3. Port the logic layer (utils, analytics, hooks, query persistence) and its tests unchanged.
4. Port routes and components; MDX through `@next/mdx`; SEO through the Metadata API + JSON-LD.
5. Redesign the home page; apply the design system to articles, privacy and 404.
6. Accessibility features (preferences panel, read-aloud, captions policy).
7. E2E, axe, screen sweep (9 viewports × 3 browsers), visual baselines.
8. Remove Bootstrap, Vite, the prerender and legacy files; CI workflow; final validation and report.

## Status

All eight phases are done; results, copy changes and follow-ups are in `docs/nextjs-migration-report.md`. Later decisions: all 27 visual projects committed to git, result dialogs stay open until closed (WCAG 2.2.1), footer Instagram/YouTube links kept as `#`.

## Baseline (pre-migration, `b7b179c`)

- Vitest: 37 files, 563 tests passing.
- Coverage: statements 95.55%, branches 92.59%, functions 93.6%, lines 96.12%.
