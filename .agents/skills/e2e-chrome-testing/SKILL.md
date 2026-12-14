---
name: e2e-chrome-testing
description: >-
  Playwright end-to-end testing runbook for this Next.js site. Use when writing, running or
  debugging E2E tests, user journeys across routes, cross-browser (Chromium, Firefox, WebKit)
  or touch-device projects, or network mocking of the backend, Web3Forms and analytics.
---

# End-to-End Testing (Playwright)

Full reference: `docs/testing.md`. Essentials:

- `npm run test:e2e` builds the production app into `.next-e2e` (fake `CONFIG_*`) and serves it with `next start` on 5199; nothing else may hold that port. `E2E_SKIP_BUILD=1` reuses the last build.
- Functional projects: `desktop`, `tablet`, `mobile` (Chromium), `firefox-desktop`, `webkit-desktop`, `webkit-mobile`. Firefox/WebKit need host libraries: run them with `scripts/playwright-docker.sh --project=...`.
- Mock every outside call: `mockNetwork(page)` (`e2e/support/network.ts`) answers the backend (`http://api.e2e.test`), Web3Forms, `/analytics/*` and Google Maps. Specs start with a stored cookie refusal (`e2e/consentState.ts`); consent specs use `noConsentState` and set `window.__ANALYTICS_E2E__`.
- Below 1024px the sections are in a side menu: click "Abrir menu de navegação", then the link inside the "Menu" dialog. Target the page header with `getByRole('banner')` (articles have their own `<header>`).
- `openPage(page, path)` (`e2e/support/page.ts`) loads every image and the fonts first; use it before measuring layout.
- Characterization of the pre-migration site (SEO head per route, links, crawler files): `e2e/characterization.spec.ts`; it must stay green.

## Commands

- `npm run test:e2e` — every project; `npx playwright test e2e/<file> --project=desktop` for one.
- `npm run test:e2e:ui` / `npx playwright test --headed --debug`; `npx playwright show-report`.
