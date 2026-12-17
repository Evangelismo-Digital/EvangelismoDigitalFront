import { type Locator, type Page } from '@playwright/test'
import { expect, test } from './support/test'

const menuButton = (page: Page) => page.getByRole('button', { name: 'Abrir menu de navegação' })
const sectionsNav = (page: Page) => page.getByRole('navigation', { name: 'Navegação principal' })

/** Below 1024px the sections are in a side menu: open it, as a person would. */
const openMenu = async (page: Page) => {
  if (await menuButton(page).isVisible()) {
    await menuButton(page).click()
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
  }
}

/** On small screens the menu closes after a choice, so it no longer covers the section. */
const expectMenuFolded = async (page: Page) => {
  if (await menuButton(page).isVisible()) {
    await expect(page.getByRole('dialog', { name: 'Menu' })).toHaveCount(0)
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false')
  }
}

/** The heading sits in view, below the fixed header rather than hidden under it. */
const expectBelowNavbar = async (page: Page, heading: Locator) => {
  await expect(heading).toBeInViewport()
  await expect.poll(async () => {
    const navBottom = await page.getByRole('banner').evaluate((header) => header.getBoundingClientRect().bottom)
    const headingTop = await heading.evaluate((h) => h.getBoundingClientRect().top)
    return headingTop >= navBottom - 1 && headingTop < 300
  }).toBe(true)
}

test.describe('Navbar sections', () => {
  test('"Recursos" scrolls to the resources section and marks itself current', async ({ page }) => {
    await page.goto('/')
    await openMenu(page)

    await sectionsNav(page).getByRole('link', { name: 'Recursos' }).click()

    await expect(page).toHaveURL(/\?section=recursos$/)
    await expectMenuFolded(page)
    await expectBelowNavbar(page, page.locator('#mais-recursos-title'))
    await openMenu(page)
    await expect(sectionsNav(page).getByRole('link', { name: 'Recursos' })).toHaveAttribute('aria-current', 'page')
  })

  test('"Encontre uma igreja" opens the church finder page and marks itself current', async ({ page }, testInfo) => {
    await page.goto('/')
    await openMenu(page)

    await sectionsNav(page).getByRole('link', { name: 'Encontre uma igreja' }).click()

    await expect(page).toHaveURL(/\/encontre-uma-igreja$/)
    await expectMenuFolded(page)
    await expectBelowNavbar(page, page.getByRole('heading', { level: 1, name: 'Encontre uma igreja perto de você' }))
    await openMenu(page)
    await expect(sectionsNav(page).getByRole('link', { name: 'Encontre uma igreja' })).toHaveAttribute('aria-current', 'page')
    await page.screenshot({ path: testInfo.outputPath('navbar-encontre-uma-igreja.png') })
  })

  test('"Artigos" opens the articles page', async ({ page }) => {
    await page.goto('/artigo/deus-existe')
    await openMenu(page)

    await sectionsNav(page).getByRole('link', { name: 'Artigos' }).click()

    await expect(page).toHaveURL(/\/artigos$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Diversos artigos sobre a razão, ciência e a fé cristã' })).toBeVisible()
  })

  test('an old /?section=encontre-uma-igreja link still lands on the church search', async ({ page }) => {
    await page.goto('/?section=encontre-uma-igreja')

    // Next.js carries the query over on redirects; the page's canonical URL has none.
    expect(new URL(page.url()).pathname).toBe('/encontre-uma-igreja')
    await expect(page.getByLabel('CEP', { exact: true })).toBeVisible()
  })
})
