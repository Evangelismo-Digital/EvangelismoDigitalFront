import { type Page } from '@playwright/test'
import { expect, test } from './support/test'
import { noConsentState } from './consentState'
import { mockNetwork } from './support/network'
import { PAGES, expectNoHorizontalOverflow, openPage, searchChurches } from './support/page'

/**
 * Screen sweep, on every viewport × engine (playwright.config.ts screen projects): what assertions can say
 * about a layout. The full-page screenshot of each screen is attached to the report for human review.
 */

test.beforeEach(async ({ page }) => {
  await mockNetwork(page)
})

/** Text that sticks out of its box, controls wider than the screen, and images that did not load. */
async function layoutProblems(page: Page) {
  return page.evaluate(() => {
    const problems: string[] = []
    const width = document.documentElement.clientWidth
    const label = (el: Element) => `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 40)}"`
    const scrollable = (el: Element) => el.closest('[role="region"][tabindex="0"]') !== null

    for (const el of document.querySelectorAll('h1, h2, h3, h4, p, li, a, button, label, dd, input')) {
      const box = el.getBoundingClientRect()
      if (box.width === 0 || scrollable(el) || el.closest('.sr-only')) continue
      if (box.left < -1 || box.right > width + 1) problems.push(`outside the screen: ${label(el)}`)
      if (el.matches('button, h1, h2, h3') && el.scrollWidth > el.clientWidth + 1) problems.push(`clipped text: ${label(el)}`)
    }
    for (const image of document.images) {
      // Images hidden at this size (display: none) are never downloaded, by design.
      if (image.getBoundingClientRect().width === 0) continue
      if (!image.complete || image.naturalWidth === 0) problems.push(`broken image: ${image.currentSrc || image.src}`)
    }
    return problems
  })
}

/** The page's first heading is visible below the fixed header, not under it. */
async function expectHeadingClearOfHeader(page: Page) {
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toBeVisible()
  const headerBottom = await page.getByRole('banner').evaluate((el) => el.getBoundingClientRect().bottom)
  const headingTop = await heading.evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
  expect(headingTop).toBeGreaterThanOrEqual(headerBottom)
}

for (const { name, path } of PAGES) {
  test(`${name}: fits the screen with nothing clipped, overlapped or broken`, async ({ page }, testInfo) => {
    await openPage(page, path)

    await expectNoHorizontalOverflow(page)
    await expectHeadingClearOfHeader(page)
    expect(await layoutProblems(page)).toEqual([])
    await testInfo.attach(`${name}.png`, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' })
  })
}

test('articles page: a grid of cards (1 column on phones, 2 on tablets, 3 from desktop) aligned with the header', async ({ page }) => {
  await openPage(page, '/artigos')
  const width = page.viewportSize()?.width ?? 0
  const columns = width >= 1024 ? 3 : width >= 640 ? 2 : 1
  const list = page.getByRole('list', { name: 'Todos os artigos' })
  const cards = await list.getByRole('listitem').evaluateAll((items) =>
    items.map((item) => {
      const box = item.getBoundingClientRect()
      const image = item.querySelector('img')!.getBoundingClientRect()
      return { top: Math.round(box.top), left: box.left, right: box.right, imageLeft: image.left, imageRight: image.right }
    }),
  )

  // As many cards share the first row as the layout has columns.
  expect(cards.filter((card) => card.top === cards[0].top)).toHaveLength(Math.min(columns, cards.length))
  // Every image stays inside its card.
  for (const card of cards) {
    expect(card.imageLeft).toBeGreaterThanOrEqual(card.left - 1)
    expect(card.imageRight).toBeLessThanOrEqual(card.right + 1)
  }
  // The content starts where the header's logo starts.
  const logoLeft = await page.getByRole('link', { name: 'Evangelismo Digital, página inicial' }).evaluate((el) => el.getBoundingClientRect().left)
  expect(Math.abs(cards[0].left - logoLeft)).toBeLessThanOrEqual(1)
})

test('church finder with results: the list fits and is scrolled clear of the header', async ({ page }, testInfo) => {
  await openPage(page, '/encontre-uma-igreja')

  await searchChurches(page)

  await expectNoHorizontalOverflow(page)
  expect(await layoutProblems(page)).toEqual([])
  const headerBottom = await page.getByRole('banner').evaluate((el) => el.getBoundingClientRect().bottom)
  await expect.poll(() => page.locator('[data-search-results]').evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(headerBottom - 1)
  await testInfo.attach('church-results.png', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' })
})

test('navigation: a bar on wide screens, a side menu on narrow ones', async ({ page }, testInfo) => {
  await openPage(page, '/')
  const menuButton = page.getByRole('button', { name: 'Abrir menu de navegação' })
  const wide = (page.viewportSize()?.width ?? 0) >= 1024

  await expect(menuButton).toBeVisible({ visible: !wide })
  if (!wide) {
    await menuButton.click()
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await expect(menu.getByRole('link')).toHaveCount(5)
    await testInfo.attach('menu.png', { body: await page.screenshot(), contentType: 'image/png' })
  } else {
    await expect(page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link')).toHaveCount(5)
  }
})

test('the cookie banner leaves the page usable and keeps room for itself', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ ...testInfo.project.use, storageState: noConsentState })
  const page = await context.newPage()
  await mockNetwork(page)
  await openPage(page, '/')
  const banner = page.getByRole('region', { name: 'Cookies neste site' })
  await expect(banner).toBeVisible()

  expect(await layoutProblems(page)).toEqual([])
  const bannerHeight = await banner.evaluate((el) => el.getBoundingClientRect().height)
  expect(bannerHeight).toBeLessThan((page.viewportSize()?.height ?? 0) * 0.6)
  // offsetHeight (whole pixels) against the fractional box height.
  const reserved = await page.evaluate(() => parseFloat(document.body.style.paddingBottom))
  expect(Math.abs(reserved - bannerHeight)).toBeLessThanOrEqual(1)
  await testInfo.attach('cookie-banner.png', { body: await page.screenshot(), contentType: 'image/png' })
  await context.close()
})
