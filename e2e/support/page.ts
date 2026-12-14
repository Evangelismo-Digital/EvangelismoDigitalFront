import { expect, type Page } from '@playwright/test'

/** Lazy images load as they scroll into view; full-page screenshots and layout checks need all of them now. */
export async function loadAllImages(page: Page) {
  await page.evaluate(async () => {
    // Only what is displayed at this size: images hidden by CSS are never downloaded.
    const images = [...document.images].filter((image) => image.getBoundingClientRect().width > 0)
    images.forEach((image) => {
      image.loading = 'eager'
    })
    await Promise.all(
      images.map((image) => (image.complete ? Promise.resolve() : new Promise((resolve) => image.addEventListener('load', resolve, { once: true })))),
    )
    await document.fonts.ready
  })
}

/** React has hydrated (set by Providers): before it, a click on a link reloads the page instead. */
export async function waitForHydration(page: Page) {
  await page.locator('html[data-hydrated="true"]').waitFor({ state: 'attached' })
}

/** Opens a page in its final state: interactive, fonts and every image loaded, at the top. */
export async function openPage(page: Page, path: string) {
  await page.goto(path)
  await waitForHydration(page)
  await loadAllImages(page)
  await page.evaluate(() => window.scrollTo(0, 0))
}

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow, 'page wider than the viewport').toBeLessThanOrEqual(0)
}

/** Searches for churches near CEP 24020-085 in the home page's (or an article's) church search. */
export async function searchChurches(page: Page) {
  const section = page.locator('section#encontre-uma-igreja')
  await section.getByLabel('CEP').fill('24020085')
  await section.getByLabel('Email').fill('maria@email.com')
  await section.getByRole('button', { name: 'Buscar igrejas' }).click()
  await expect(page.getByRole('region', { name: 'Igrejas mais próximas' }).getByRole('listitem')).toHaveCount(5)
}

/** The pages every screen and accessibility check visits. */
export const PAGES = [
  { name: 'home', path: '/' },
  { name: 'artigo-caminhos', path: '/artigo/caminhos' },
  { name: 'artigo-deus-existe', path: '/artigo/deusExiste' },
  { name: 'artigo-o-mal', path: '/artigo/oMal' },
  { name: 'privacidade', path: '/privacidade' },
  { name: 'nao-encontrado', path: '/artigo/inexistente' },
] as const
