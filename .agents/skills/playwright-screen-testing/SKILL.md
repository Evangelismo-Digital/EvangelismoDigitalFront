---
name: playwright-screen-testing
description: >-
  Verify new or changed screens of this site with Playwright: the 9-viewport × 3-engine screen
  sweep, visual regression baselines, axe accessibility scans and screenshot review. Use after
  building or changing any page or component.
---

# Screen Verification

Full reference: `docs/testing.md`. A screen is done when, on every screen project (`screen-<engine>-<viewport>`, 320×568 to 2560×1440):

1. `e2e/screens.spec.ts` passes: no horizontal overflow, h1 clear of the fixed header, nothing clipped or outside the screen, no broken visible image. Add a test there for any new page or state.
2. `npm run test:a11y` passes (axe WCAG 2.2 AA plus keyboard, focus, target size, text spacing); add the new state to `e2e/accessibility.spec.ts`.
3. You have looked at the screenshots, not just the assertions: the sweep attaches full-page screenshots to `playwright-report/`; for a quick look, `npm run build && npm start` and screenshot with Playwright at 320, 768 and 1440 wide.
4. Visual baselines are regenerated in Docker when the design changed on purpose: `npm run test:visual:update -- --project='screen-*'`, then review every changed PNG in `e2e/__screenshots__` before committing.

Run Firefox/WebKit projects through `scripts/playwright-docker.sh`. Use `openPage()` (`e2e/support/page.ts`) so lazy images and fonts are loaded before measuring.
