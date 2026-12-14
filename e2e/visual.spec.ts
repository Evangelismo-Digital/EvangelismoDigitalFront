import path from 'node:path'
import { type Page } from '@playwright/test'
import { expect, test } from './support/test'
import { noConsentState } from './consentState'
import { mockNetwork } from './support/network'
import { openPage, searchChurches } from './support/page'

/**
 * Visual regression @visual: full-page baselines of every screen on all 27 viewport × engine projects.
 * Baselines are generated in the Playwright Docker image (npm run test:visual:update) so they match CI.
 * The copyright year is masked: it changes every January without any design change.
 */

test.beforeEach(async ({ page }) => {
  await mockNetwork(page)
})

/** Element captures are stitched while scrolling: the fixed header would be painted over them midway. */
const WITHOUT_FIXED_HEADER = path.join(import.meta.dirname, 'support', 'without-fixed-header.css')

const snap = (page: Page, name: string, fullPage = true) =>
  expect(page).toHaveScreenshot(`${name}.png`, { fullPage, mask: [page.getByText(/^© \d{4}/)] })

test.describe('visual regression @visual', () => {
  test('home', async ({ page }) => {
    await openPage(page, '/')
    await snap(page, 'home')
  })

  test('article', async ({ page }) => {
    await openPage(page, '/artigo/todos-os-caminhos-levam-a-deus')
    await snap(page, 'artigo-caminhos')
  })

  test('articles above the fold', async ({ page }) => {
    for (const slug of ['deus-existe', 'se-deus-e-bom-por-que-existe-o-mal']) {
      await openPage(page, `/artigo/${slug}`)
      await snap(page, `artigo-${slug}-topo`, false)
    }
  })

  test('articles listing', async ({ page }) => {
    await openPage(page, '/artigos')
    await snap(page, 'artigos')
  })

  test('church finder', async ({ page }) => {
    await openPage(page, '/encontre-uma-igreja')
    await snap(page, 'encontre-uma-igreja')
  })

  test('privacy', async ({ page }) => {
    await openPage(page, '/privacidade')
    await snap(page, 'privacidade')
  })

  test('not found', async ({ page }) => {
    await openPage(page, '/artigo/inexistente')
    await snap(page, 'nao-encontrado')
  })

  test('church search results', async ({ page }) => {
    await openPage(page, '/encontre-uma-igreja')
    await searchChurches(page)
    await page.locator('section#encontre-uma-igreja').scrollIntoViewIfNeeded()
    await expect(page.locator('section#encontre-uma-igreja')).toHaveScreenshot('igrejas-resultados.png', { stylePath: WITHOUT_FIXED_HEADER })
  })

  test('form validation errors', async ({ page }) => {
    await openPage(page, '/')
    await page.locator('#contato').getByRole('button', { name: 'Enviar' }).click()
    await expect(page.locator('#contato').getByRole('alert')).toHaveCount(3)
    await expect(page.locator('section#contato')).toHaveScreenshot('contato-erros.png', { stylePath: WITHOUT_FIXED_HEADER })
  })

  test('accessibility preferences dialog', async ({ page }) => {
    await openPage(page, '/')
    await page.getByRole('button', { name: 'Preferências de acessibilidade' }).click()
    await expect(page.getByRole('dialog', { name: 'Acessibilidade' })).toBeVisible()
    await snap(page, 'acessibilidade-dialogo', false)
  })

  test('cookie banner', async ({ browser }, testInfo) => {
    const context = await browser.newContext({ ...testInfo.project.use, storageState: noConsentState })
    const page = await context.newPage()
    await mockNetwork(page)
    await openPage(page, '/')
    await expect(page.getByRole('region', { name: 'Cookies neste site' })).toBeVisible()
    await snap(page, 'cookies-banner', false)
    await context.close()
  })
})
