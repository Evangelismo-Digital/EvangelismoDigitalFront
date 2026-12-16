import type { Page } from '@playwright/test'
import { expect, test } from './support/test'
import { mockNetwork } from './support/network'
import { openPage } from './support/page'

/**
 * Holds back every request for a page's server components (`?_rsc=`: prefetches and navigations) until the
 * returned function is called, so a page change takes as long as on a slow connection.
 */
async function slowPageChanges(page: Page) {
  let release!: () => void
  const released = new Promise<void>((resolve) => (release = resolve))
  await page.route(
    (url) => url.searchParams.has('_rsc'),
    async (route) => {
      await released
      await route.continue()
    },
  )
  return release
}

const progressBar = (page: Page) => page.locator('[data-navigation-progress]')
const loadingStatus = (page: Page) => page.getByRole('status').filter({ hasText: 'Carregando página…' })

test.beforeEach(async ({ page }) => {
  await mockNetwork(page)
})

test('a slow page change: spinner on the clicked card, bar under the header, the page\'s placeholder, "Carregando página…"; all gone when the page arrives', async ({ page }) => {
  // Before the page opens: nothing gets prefetched in the meantime.
  const release = await slowPageChanges(page)
  await openPage(page, '/artigos')
  const card = page.getByRole('list', { name: 'Todos os artigos' }).getByRole('listitem').filter({ hasText: 'Deus existe?' })

  await card.getByRole('link', { name: 'Deus existe?' }).click()

  await expect(card.locator('[data-spinner]')).toBeVisible()
  await expect(progressBar(page)).toBeVisible()
  await expect(loadingStatus(page)).toHaveCount(1)
  // The article's placeholder covers the list meanwhile.
  await expect(page.locator('[data-loading-screen="artigo"]')).toBeVisible()
  // Only the clicked card spins.
  await expect(page.locator('[data-spinner]')).toHaveCount(1)

  release()

  await expect(page).toHaveURL('/artigo/deus-existe')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Deus existe?')
  await expect(progressBar(page)).toHaveCount(0)
  await expect(loadingStatus(page)).toHaveCount(0)
  await expect(page.locator('[data-loading-screen]')).toHaveCount(0)
})

test('a slow page change from a button: the hero\'s "Encontre uma igreja" shows its spinner and the bar', async ({ page }) => {
  const release = await slowPageChanges(page)
  await openPage(page, '/')
  const button = page.locator('section[aria-labelledby="hero-title"]').getByRole('link', { name: 'Encontre uma igreja' })

  await button.click()

  await expect(button.locator('[data-spinner]')).toBeVisible()
  await expect(progressBar(page)).toBeVisible()

  release()

  await expect(page).toHaveURL('/encontre-uma-igreja')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Encontre uma igreja perto de você')
  await expect(progressBar(page)).toHaveCount(0)
})

test('a fast page change shows no feedback at all', async ({ page }) => {
  await openPage(page, '/artigos')
  // Prefetched: the article's page is already in the browser when it is clicked.
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => {
    // Records whether the bar ever appeared, however briefly.
    new MutationObserver(() => {
      if (document.querySelector('[data-navigation-progress]')) document.documentElement.dataset.progressSeen = 'true'
    }).observe(document.body, { childList: true, subtree: true })
  })

  await page.getByRole('link', { name: 'Deus existe?' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Deus existe?')
  await expect(page.locator('html')).not.toHaveAttribute('data-progress-seen')
})
