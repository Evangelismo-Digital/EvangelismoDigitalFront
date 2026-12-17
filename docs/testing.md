# Testing

| Layer | Tool | Where | Command |
|---|---|---|---|
| Unit + integration | Vitest, React Testing Library, MSW | `src/**/*.test.ts(x)`, `scripts/**/*.test.ts` | `npm test`, `npm run test:coverage` |
| E2E (functional, a11y, characterization) | Playwright + axe-core | `e2e/*.spec.ts` | `npm run test:e2e` |
| SEO / AEO (301s, no-JS content, head, structured data, crawler files, links) | Playwright | `e2e/seo.spec.ts` | `npm run test:seo` |
| Screen sweep + visual regression | Playwright | `e2e/screens.spec.ts`, `e2e/visual.spec.ts` | `npm run test:visual`, `npm run test:visual:update` |
| Real backend (opt-in) | Vitest / Playwright | `api-tests/`, `e2e-real/` | `npm run test:api`, `npm run test:e2e:real` |
| Everything CI runs | | | `npm run validate` (Chromium) or `scripts/playwright-docker.sh` (all engines) |

## Unit and integration (Vitest)

- `vitest.config.ts` compiles MDX the way `next.config.ts` does and sets `CONFIG_*` to fixed test values (`test.env`).
- Network is mocked at the network level by MSW (`src/test/msw/`): `onUnhandledFrame: 'error'` fails any request nobody answers. Override a route per test with `server.use(...)`; older suites spy on `fetch` directly, which also works.
- `next/navigation` is replaced per file with `vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)`; set the URL with `setUrl('/?section=contato')`.
- `renderWithProviders` (`src/test/render.tsx`) wraps a page in the query cache and the consent provider, as the app does.
- Async Server Components are tested by awaiting them: `render(await ArticlePage({ params: Promise.resolve({ artigoId: 'oMal' }) }))`. `next/font` is mocked in `src/app/layout.test.tsx` (it only works inside Next's compiler).
- Page-change feedback (`NavigationProgress`) is tested with fake timers: click a link whose `onClick` calls `preventDefault()` (as next/link does), advance past `NAVIGATION_FEEDBACK_DELAY_MS`, then `setUrl` + rerender with a new element to make the page "arrive". In Playwright (`e2e/navigation-feedback.spec.ts`) a slow page change is made by holding every `?_rsc=` request from before the page opens, so nothing is prefetched meanwhile.
- Code that must behave differently on the server uses `// @vitest-environment node` (e.g. `environment.server.test.ts`, the analytics route handler).

### Coverage gate

`npm run test:coverage` fails below **90% statements, lines and functions, 85% branches** (`vitest.config.ts` `thresholds`). Exclusions:

| Excluded | Why |
|---|---|
| `*.test.ts(x)`, `src/test/**` | test code |
| `src/types/**`, `*.d.ts` | types only, nothing runs |
| `src/components/ui/**` | shadcn/ui primitives copied from the registry (vendor code); every one in use is exercised through the components that use it |

## E2E (Playwright)

`playwright.config.ts` builds the app (`next build` into `.next-e2e`, with fake `CONFIG_*` values) and serves it with `next start` on port 5199: E2E always runs against a production build. `E2E_SKIP_BUILD=1` reuses an existing `.next-e2e` build (CI builds once per job).

Every backend, Web3Forms, analytics and Google Maps call is mocked with `page.route` (`e2e/support/network.ts`, `e2e/fixtures/`). Specs start with a stored cookie refusal (`e2e/consentState.ts`) so the banner never covers what they click; the consent specs start without one.

### Projects

- **Functional** (`desktop`, `tablet`, `mobile` on Chromium; `firefox-desktop`; `webkit-desktop`, `webkit-mobile`): journeys, characterization, accessibility.
- **Screens** (`screen-<engine>-<viewport>`): 3 engines × 9 viewports (`e2e/viewports.ts`: 320×568 up to 2560×1440). Only `screens.spec.ts` and `visual.spec.ts` run there.

Firefox and WebKit need system libraries the host may lack: run them in the CI's image with `scripts/playwright-docker.sh [playwright args]` (or install them once with `sudo npx playwright install-deps`).

### Characterization

`e2e/characterization.spec.ts` holds what the pre-migration SPA served: the SEO head of every route (`e2e/baseline/seo.json`, recorded from the Vite app with `CHARACTERIZE_UPDATE=1`), links, history, reloads, `robots.txt` and `sitemap.xml`. The migrated app must reproduce it; URLs are compared after normalisation (the root is written without a trailing slash by Next.js).

### Accessibility (`@a11y`)

`npm run test:a11y`. `e2e/accessibility.spec.ts` runs axe-core with the WCAG 2.0/2.1/2.2 A and AA rules on every page and on each interactive state (cookie banner, menu, preferences dialog, validation errors, search results in high contrast, search error, success dialog), and checks what axe cannot: skip link, visible focus, focus moved to a section, dialog focus trap and return, arrow keys in the travel-mode radios, a keyboard-only contact submission, target sizes (24 px, 44 px on touch), WCAG 1.4.12 text spacing, the largest text size and reduced motion. `e2e/a11y-features.spec.ts` covers the preferences (persisted, applied before first paint) and read-aloud (speech is recorded through a stub: headless browsers have no voices).

Keyboard tests (`@keyboard`, `npm run test:keyboard`) use Playwright's emulated keyboard and run on every functional project, touch devices included (tablet, Pixel 7, iPhone 15): phones and tablets are used with external keyboards too. Below 1024 px they open the side menu with the keyboard, as a keyboard user would. No test is skipped on any project.

Passing these is evidence, not proof of WCAG conformance: screen-reader walkthroughs (NVDA, VoiceOver, TalkBack) remain a manual step.

### Screen sweep and visual regression

`screens.spec.ts` asserts, on every screen project: no horizontal overflow, the h1 clear of the fixed header, no text outside the screen or clipped in buttons/headings, no broken visible image; screenshots are attached to the HTML report for review.

`visual.spec.ts` (`@visual`) compares full-page screenshots with the baselines in `e2e/__screenshots__/<project>/` (all 27 projects are committed). Baselines are OS- and engine-specific, so they are generated in the Playwright Docker image only:

```bash
npm run test:visual:update -- --project='screen-*'   # regenerate (Docker), then review every changed PNG
```

A new baseline is a design decision: look at each changed image before committing it. Determinism comes from the production build, self-hosted fonts, `animations: 'disabled'`, all images forced to load (`e2e/support/page.ts`), and masking the footer year.

## Pre-push gate

`npm run prepush` (`scripts/prepush.sh`): ESLint + typecheck → Vitest with the coverage gate → Playwright (the full matrix in Docker when available, Chromium only otherwise) → Stryker on changed lines. The mutation step is suspended on `feat/nextjs-migration` only, as approved for the migration.

## CI

`.github/workflows/ci.yml`: a `quality` job (lockfile install, typecheck, ESLint, Vitest with coverage, production build) then four E2E jobs in `mcr.microsoft.com/playwright` (functional on every engine; screens + visual per engine). Coverage, JUnit, the Playwright report, traces, failure screenshots and visual diffs are uploaded as artifacts.
