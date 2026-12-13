import { type Locator, type Page } from '@playwright/test'
import { expect, test } from './support/test'

const menuButton = (page: Page) => page.getByRole('button', { name: 'Abrir menu de navegação' })
const sectionsNav = (page: Page) => page.getByRole('navigation', { name: 'Seções da página inicial' })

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

  test('"Encontre uma igreja" scrolls to the church search, below the fixed menu', async ({ page }, testInfo) => {
    await page.goto('/')
    await openMenu(page)

    await sectionsNav(page).getByRole('link', { name: 'Encontre uma igreja' }).click()

    await expect(page).toHaveURL(/\?section=encontre-uma-igreja$/)
    await expectMenuFolded(page)
    await expectBelowNavbar(page, page.getByRole('heading', { level: 2, name: 'Encontre uma igreja perto de você' }))
    await openMenu(page)
    await expect(sectionsNav(page).getByRole('link', { name: 'Encontre uma igreja' })).toHaveAttribute('aria-current', 'page')
    await page.screenshot({ path: testInfo.outputPath('navbar-encontre-uma-igreja.png') })
  })

  test('opening /?section=encontre-uma-igreja directly lands on the church search', async ({ page }) => {
    await page.goto('/?section=encontre-uma-igreja')

    await expectBelowNavbar(page, page.getByRole('heading', { level: 2, name: 'Encontre uma igreja perto de você' }))
  })
})
