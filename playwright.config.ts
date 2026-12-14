import { defineConfig, devices, type Project } from '@playwright/test'
import { refusedConsentState } from './e2e/consentState'
import { BROWSERS, VIEWPORTS } from './e2e/viewports'

// Its own port: a dev server already running on 3000 (pointed at a real backend) must never be reused here.
const PORT = 5199
const baseURL = `http://localhost:${PORT}`

// Fixed, fake endpoints: every backend and Web3Forms call is mocked with page.route in the specs.
export const E2E_API_URL = 'http://api.e2e.test'
export const E2E_WEB3FORMS_KEY = 'e2e-web3forms-key'

/** Specs that only take screenshots and measure layout run on the screen matrix, not the functional one. */
const SCREEN_SPECS = /(screens|visual)\.spec\.ts/

const DESKTOP_DEVICES = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
} as const

/** Functional journeys: every engine on desktop, plus touch devices on Chromium and WebKit. */
const functionalProjects: Project[] = [
  { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true } },
  { name: 'mobile', use: { ...devices['Pixel 7'] } },
  { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
  { name: 'webkit-desktop', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } } },
  { name: 'webkit-mobile', use: { ...devices['iPhone 15'] } },
].map((project) => ({ ...project, testIgnore: SCREEN_SPECS }))

/** Screen sweep and visual regression: 9 viewports × 3 engines. Firefox has no mobile emulation. */
const screenProjects: Project[] = BROWSERS.flatMap((browser) =>
  VIEWPORTS.map(({ name, width, height, mobile }) => ({
    name: `screen-${browser}-${name}`,
    testMatch: SCREEN_SPECS,
    use: {
      ...DESKTOP_DEVICES[browser],
      viewport: { width, height },
      ...(mobile && browser !== 'firefox' ? { isMobile: true, hasTouch: true } : {}),
    },
  })),
)

// Locally the build is redone for every run; CI builds once (E2E_SKIP_BUILD=1) with the same fake values.
const build = process.env.E2E_SKIP_BUILD ? '' : 'npm run build && '

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  // Baselines are per engine, viewport and OS; they are generated in the Playwright Docker image (scripts/visual-baseline.sh).
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}-{platform}{ext}',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css', maxDiffPixelRatio: 0.01 },
  },
  use: {
    baseURL,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    storageState: refusedConsentState,
  },
  projects: [...functionalProjects, ...screenProjects],
  webServer: {
    command: `${build}npx next start --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 300_000,
    env: {
      NEXT_DIST_DIR: '.next-e2e',
      CONFIG_API_URL: E2E_API_URL,
      CONFIG_WEB3FORMS_ACCESS_KEY: E2E_WEB3FORMS_KEY,
      // No /analytics proxy: the specs mock it, and must never reach a backend from .env.
      ANALYTICS_API_URL: '',
      ANALYTICS_PROXY_SECRET: '',
      NEXT_TELEMETRY_DISABLED: '1',
    },
  },
})
