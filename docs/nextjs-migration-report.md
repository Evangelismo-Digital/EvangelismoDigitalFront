# Next.js migration: report

Branch `feat/nextjs-migration` (from `b7b179c`). Decisions: `docs/nextjs-migration-plan.md`. Testing guide: `docs/testing.md`. All results below come from runs on 2026-12-13 in this repository.

## Architecture and technology

| Before | After |
|---|---|
| Vite 6 SPA, React Router 7, client render saved as HTML by Puppeteer (`@prerenderer`) | Next.js 16.5 App Router, statically generated (`/`, `/privacidade`, 3 articles via `generateStaticParams`), Server Components by default |
| Bootstrap 5 (CSS + JS), CSS Modules | Tailwind CSS 4.3 + shadcn/ui (Radix), design tokens in `src/app/globals.css` |
| SEO tags written by an effect (`SEO.tsx`), static fallback in `index.html` | Metadata API + server-rendered JSON-LD (`src/lib/seo.ts`), identical to the recorded baseline |
| `scripts/generate-sitemap.ts` + legacy `articlesData/*.ts`, static `robots.txt` | `app/sitemap.ts` from the MDX frontmatter, `app/robots.ts` |
| `/analytics/*` via `vercel.json` `routes` | Route handler `app/analytics/[...path]` (same contract, restricted to the analytics paths) |
| Unknown article: HTTP 200 with "Página não encontrada" | Real HTTP 404 with the same message |
| TypeScript 5.7 | TypeScript 6.0 strict |

Folder layout follows `~/MissionAppFrontend` (`app/`, `components/<feature>`, `components/ui`, `lib/`, `services/`, `schemas/`, `hooks/`, `content/`). The reference is MUI-based; only its visual identity was ported (navy `#0D2B5C`, orange `#C2410C`, DM Sans, 10px radius), as decided.

## Design and usability

- New home page: hero with the two main journeys (articles, church search), section eyebrows, article cards that are real links (the old cards were `div`s with `onClick`, unreachable by keyboard), resources, an "about" band, contact and church search side by side with their illustrations.
- Article page: back link, author and dates, cover image, prose typography, call to action, contact form and church search.
- Consistent states: skeleton while searching, inline error panel with retry, modal result dialogs for the contact form (now staying open until closed, WCAG 2.2.1), styled 404.
- Responsive from 320 px: sections stack, the navigation becomes a side menu below 1024 px, the travel-mode switch stacks below 370 px; 44 px targets on touch devices, compact sizes only with a mouse.
- Accessibility features (beyond WCAG 2.2 AA): text size 100/115/130%, high contrast, reduced motion and Atkinson Hyperlegible (saved, applied before first paint); "Ouvir página" read-aloud on every page; captions policy for future media.

### New or changed pt-BR copy (for review)

- Hero: "Razão & Fé" · "Respostas honestas para as grandes perguntas da vida" · "Artigos curtos e acolhedores sobre Deus, a fé e o sentido da vida, e uma equipe pronta para conversar com você e ajudar a encontrar uma igreja perto de casa." · "Ler os artigos" · "Encontre uma igreja".
- Section eyebrows: "Leia e reflita", "Continue buscando", "Nossa missão", "Fale conosco", "Comunidade", "Artigo", "Privacidade", "Erro 404".
- Articles: "Reflexões curtas e claras sobre fé, razão e o sentido da vida. Clique para ler!" (was "Clique para ler!"), "Ler artigo", "Todos os artigos", "Publicado em …", "· Atualizado em …".
- "Quem Somos" → "Quem somos"; its arrow ("Ir para baixo") → button "Fale com a gente".
- Church search: "Mostramos as igrejas mais próximas do seu CEP, com a distância e o caminho até cada uma pelo Google Maps."
- Header and footer: "Pular para o conteúdo", "Abrir menu de navegação" (was "Toggle navigation"), "Menu", "Navegação", "Privacidade", "Respostas com respeito e clareza para perguntas sobre fé e questões existenciais.", "© {ano} Evangelismo Digital".
- Accessibility dialog and player: "Acessibilidade", "Ajuste a leitura do site. Suas escolhas ficam salvas neste navegador.", "Tamanho do texto" (Padrão/Grande/Maior), "Alto contraste", "Reduzir movimento", "Fonte mais legível" with one-line descriptions, "Restaurar padrão", "Ouvir página", "Lendo a página", "Leitura pausada", "Pausar", "Continuar", "Parar".
- 404 for any other URL: "O endereço que você abriu não existe ou foi movido." · "Ver os artigos" · "Ir para o início".
- Privacy draft: new "Acessibilidade" section; "Fontes do site" rewritten (fonts are now self-hosted, Google Fonts no longer receives visitors' IPs) and Google Fonts removed from "Com quem compartilhamos"; "O uso dos recursos de acessibilidade não é medido."; date 12 de dezembro de 2026. Still pending legal review.
- Alt texts: hero "Pessoa lendo a Bíblia"; the form illustrations ("Contact message") are now decorative (`alt=""`).

## Dependencies

- **Removed:** `bootstrap`, `react-router-dom`, `vite`, `@vitejs/plugin-react-swc`, `@mdx-js/rollup` (kept only as a dev dependency for Vitest), `@prerenderer/rollup-plugin`, `@prerenderer/renderer-puppeteer`, `puppeteer`, `puppeteer-core`, `@sparticuz/chromium`, `eslint-plugin-react-refresh`, `typescript-eslint`, `eslint-plugin-react-hooks`, `globals`, `@eslint/js` (the last four come with `eslint-config-next`).
- **Added:** `next`, `@next/mdx`, `@mdx-js/loader`, `tailwindcss`, `@tailwindcss/postcss`, `@tailwindcss/typography`, `tw-animate-css`, `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `eslint-config-next`, `@tanstack/eslint-plugin-query`, `msw`, `@vitejs/plugin-react`; `react`/`react-dom` pinned to 19.3.1, `typescript` 6.0.3.

## Test results

| Suite | Implemented | Executed | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|---:|
| Vitest: unit (lib, services, schemas, content, scripts) | 417 | 417 | 417 | 0 | 0 |
| Vitest: integration (components, hooks, pages, route handler, layout) | 192 | 192 | 192 | 0 | 0 |
| Playwright: functional, characterization, a11y (6 projects) | 426 | 426 | 426 | 0 | 0 |
| Playwright: screen sweep (27 projects) | 243 | 243 | 243 | 0 | 0 |
| Playwright: visual regression (27 projects, 270 baselines) | 243 | 243 | 243 | 0 | 0 |
| API contract vs. real backend (`api-tests/`) | 24 | 24 | 24 | 0 | 0 |
| Playwright vs. real backend (`e2e-real/`, 3 projects) | 48 | 48 | 48 | 0 | 0 |

The full Playwright matrix (33 projects, in `mcr.microsoft.com/playwright:v1.64.1-noble`, without retries) ran 912 tests in 11.6 min: **912 passed, 0 failed, 0 flaky, 0 skipped**. (An earlier version skipped 42 runs: keyboard tests on touch devices, viewport-independent checks on touch devices and the mobile-menu scan on wide screens; all of them now run on every project.) Keyboard tests on the 6 emulated devices (desktop Chromium/Firefox/WebKit, Chromium tablet, Pixel 7, iPhone 15): 48/48 passed.

**Coverage** (`npm run test:coverage`, thresholds 90/90/90/85): statements **99.61%**, branches **97.45%**, functions **99.68%**, lines **99.79%**. Exclusions are justified in `docs/testing.md`.

**Screen sweep:** every page (home, 3 articles, privacy, 404) plus church results, navigation and cookie banner, at 320×568, 375×812, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080 and 2560×1440, on Chromium, Firefox and WebKit: no horizontal overflow, h1 clear of the header, no clipped or off-screen text, no broken images. All 243 passed; screenshots were also reviewed by eye.

**Accessibility:** axe-core (WCAG 2.0/2.1/2.2 A + AA) on 6 pages and 7 interactive states, on all 6 functional projects: 0 violations. Keyboard, focus, target size, text spacing (1.4.12), 130% text and reduced motion checks pass. Manual screen-reader passes (NVDA, VoiceOver, TalkBack) were not performed.

**Build, types, lint:** `npm run build` succeeds (all pages static), `npm run typecheck` and `eslint --max-warnings 0` clean. `actionlint` passes on the CI workflow, and its first run on PR #6 succeeded (quality job and the four E2E jobs green); the Vercel preview of the PR built and deployed as Next.js.

## Defects found and fixed

| Defect | Found by | Fix |
|---|---|---|
| Article cards were `div`s with `onClick`: not reachable or operable by keyboard | migration review | real links (stretched over the card) |
| Several `h1`s per page | migration review | one `h1`, sections as `h2` |
| JSON-LD publisher logo pointed at a missing `/logo.png` | characterization | `public/logo.png` added |
| Privacy draft said visitors download Google Fonts (untrue after self-hosting) | migration review | text corrected |
| Card links removed their focus outline | a11y E2E (focus visible) | focus ring drawn around the card |
| Logo link 36 px tall on phones; buttons 40 px on touch tablets | a11y E2E (target size) | 44 px for every touch pointer (`pointer-fine:` for compact sizes) |
| Horizontal overflow at 320 px (implicit grid column sized by image width) | screen sweep | explicit `grid-cols-1` base |
| Header wordmark wrapping and cookie names breaking mid-word at 320 px | screenshot review | wordmark visually hidden below 360 px, cookie names unbroken |
| "Por transporte" wrapping in the travel switch | screenshot review | options stack below 370 px |
| Doubled quotation marks in article blockquotes | screenshot review | typography quotes removed |
| Hero image too tall and an orphan article card on tablets | screenshot review | 16:9 hero below 1024 px, 3 cards per row from 768 px |
| Result dialogs disappearing after 5–6 s (WCAG 2.2.1) | a11y review | stay open until closed (approved) |
| `e2e-real` specs still used pre-`b7b179c` copy and links | real-backend run | updated to the current UI |
| E2E clicks could land before hydration on a loaded machine (link reloads, focus lost) | pre-push gate (WebKit, no retries) | `page.goto` waits for `html[data-hydrated]` (`e2e/support/test.ts`) |
| Buttons faded opacity when leaving `disabled` (`transition-all`), making contrast scans timing-dependent | pre-push gate (WebKit) | buttons transition colors only |
| Consent spec left the page in the same frame the view was recorded | pre-push gate (WebKit) | waits for the tracker's animation frame |
| Choosing a section in the mobile side menu returned focus to the menu button, not the section | keyboard tests on touch devices (previously skipped) | focus moves to the section once the menu has closed |

## Remaining limitations and follow-ups

- Instagram and YouTube in the footer still link to `#` (kept by decision until the real profiles exist).
- The PR's Vercel preview builds and deploys as Next.js. Still to check on that preview: that `ANALYTICS_API_URL`/`ANALYTICS_PROXY_SECRET` reach the route handler (accept cookies, then `/analytics/session` answers 2xx), the church search and the contact form.
- Mutation testing was out of scope; the Stryker step is suspended on this branch only and runs again on every other branch.
- Visual baselines (270 PNGs, ~100 MB) live in git, as decided; regenerate them in Docker after intentional design changes.
- Firefox/WebKit cannot run on this machine's host (missing system libraries, no passwordless sudo); they run in Docker locally and natively in CI.
- Automated accessibility checks are not proof of WCAG conformance; a manual screen-reader walkthrough is still recommended. The privacy page remains a draft pending legal review.

## Running locally

```bash
npm ci && cp .env.example .env && npm run dev     # http://localhost:3000
npm run test:coverage                             # unit + integration with the coverage gate
npm run test:e2e                                  # Playwright, production build (Chromium needs no setup)
scripts/playwright-docker.sh                      # the whole CI matrix (all engines, 27 screens, visual)
npm run test:visual:update -- --project='screen-*' # regenerate visual baselines (Docker)
npm run validate                                  # typecheck, lint, coverage, build, E2E
```
