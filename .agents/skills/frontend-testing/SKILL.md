---
name: frontend-testing
description: >-
  Unit and integration testing for this Next.js + React 19 site with Vitest, React Testing
  Library and MSW. Use when writing or debugging component or page tests, Server Components,
  next/navigation, react-hook-form/Zod forms, TanStack Query, network mocks, or coverage gaps.
---

# Frontend Testing (Vitest + React Testing Library + MSW)

Full reference: `docs/testing.md`. Essentials:

- Tests sit next to the code (`src/**/*.test.ts(x)`); import `describe/it/expect/vi` from `vitest`. `vitest.config.ts` compiles MDX like Next and fixes `CONFIG_*` test values.
- Network: MSW (`src/test/msw/`) answers the backend (`http://api.test`), Web3Forms and analytics by default; any unanswered request fails the test. Override per test with `server.use(http.get(...))`.
- Routing: `vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)` and `setUrl('/?section=contato')` before rendering.
- Pages and forms: `renderWithProviders(ui)` (`src/test/render.tsx`) adds the query cache and consent provider. Async Server Components: `render(await Page({ params: Promise.resolve({ ... }) }))`.
- Server-only behaviour: `// @vitest-environment node` at the top of the file.
- Queries: `getByRole` > `getByLabelText` > `getByText`, on the real pt-BR copy; never CSS class names (use roles, ids or `data-*` hooks).

## Done means

`npm run test:coverage` (90% statements/lines/functions, 85% branches), `npm run typecheck` and `npm run lint` all pass.
