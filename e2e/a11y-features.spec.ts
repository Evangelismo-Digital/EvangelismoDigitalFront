import type { Page } from '@playwright/test'
import { expectNoAxeViolations } from './support/axe'
import { expect, test } from './support/test'
import { mockNetwork } from './support/network'
import { openPage } from './support/page'

test.beforeEach(async ({ page }) => {
  await mockNetwork(page)
})

test.describe('accessibility preferences @a11y', () => {
  test('a larger text size and high contrast are kept across pages and reloads, from the first paint @keyboard', async ({ page }) => {
    await openPage(page, '/')
    await page.getByRole('button', { name: 'Preferências de acessibilidade' }).click()
    const dialog = page.getByRole('dialog', { name: 'Acessibilidade' })
    await dialog.getByRole('radio', { name: 'Maior (130%)' }).click()
    await dialog.getByRole('switch', { name: 'Alto contraste' }).click()
    await page.keyboard.press('Escape')

    // 130% of 16px; Firefox rounds to 1/16 px (20.8125).
    const rootFontSize = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))
    expect(await rootFontSize()).toBeCloseTo(20.8, 1)

    // The attribute must be there in the very first HTML parse, before React hydrates (no flash).
    const firstPaint: string[] = []
    page.on('domcontentloaded', async () => {
      firstPaint.push((await page.evaluate(() => document.documentElement.getAttribute('data-a11y-contrast'))) ?? 'none')
    })
    await page.goto('/privacidade')
    await expect(page.locator('html')).toHaveAttribute('data-a11y-contrast', 'high')
    expect(firstPaint[0]).toBe('high')
    expect(await rootFontSize()).toBeCloseTo(20.8, 1)
    await expect(page.locator('main a').first()).toHaveCSS('text-decoration-line', 'underline')
  })

  test('the readable font switches the page to Atkinson Hyperlegible @keyboard', async ({ page }) => {
    await openPage(page, '/')
    await page.getByRole('button', { name: 'Preferências de acessibilidade' }).click()
    await page.getByRole('switch', { name: 'Fonte mais legível' }).click()
    await page.keyboard.press('Escape')

    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/Atkinson/)
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.fonts.check('16px "Atkinson Hyperlegible"'))).toBe(true)
  })
})

test.describe('read aloud @a11y', () => {
  // Simulate the browser voice, holding a block open for inspection until the user stops.
  async function installSpeech(page: Page, holdAt: string | number) {
    await page.addInitScript((holdAt) => {
      const spoken: string[] = []
      ;(window as unknown as { __spoken: string[] }).__spoken = spoken
      class Utterance {
        lang = ''
        voice = null
        onstart: (() => void) | null = null
        onend: (() => void) | null = null
        onerror: (() => void) | null = null
        constructor(public text: string) {}
      }
      let cancelled = false
      Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance })
      Object.defineProperty(window, 'speechSynthesis', {
        value: {
          getVoices: () => [],
          speak(u: Utterance) {
            cancelled = false
            spoken.push(u.text)
            setTimeout(() => {
              if (cancelled) return
              u.onstart?.()
              if (spoken.length !== holdAt && u.text !== holdAt) setTimeout(() => u.onend?.(), 20)
            }, 0)
          },
          cancel() {
            cancelled = true
          },
          pause() {},
          resume() {},
        },
      })
    }, holdAt)
  }

  for (const { text, highContrast } of [
    { text: 'Ciência e Fé', highContrast: false },
    { text: 'O que a origem do universo nos diz sobre Deus?', highContrast: true },
  ]) {
    test(`keeps the spoken topic legible on navy and restores its color after stopping (high contrast: ${highContrast})`, async ({ page }) => {
      await installSpeech(page, text)
      await openPage(page, '/')
      if (highContrast) {
        await page.getByRole('button', { name: 'Preferências de acessibilidade' }).click()
        await page.getByRole('switch', { name: 'Alto contraste' }).click()
        await page.keyboard.press('Escape')
        await expect(page.locator('html')).toHaveAttribute('data-a11y-contrast', 'high')
      }

      const block = page.locator('#temas').getByText(text, { exact: true })
      const originalColor = await block.evaluate((el) => getComputedStyle(el).color)
      await page.getByRole('button', { name: 'Ouvir página' }).click()
      await expect(block).toHaveAttribute('data-read-aloud-current', '')
      await expectNoAxeViolations(page, '#temas')

      await page.getByRole('button', { name: 'Parar', exact: true }).click()
      await expect(block).toHaveCSS('color', originalColor)
    })
  }

  test('reads the page content in order, skipping forms and navigation, and can be stopped', async ({ page }) => {
    await installSpeech(page, 4)
    await openPage(page, '/artigo/todos-os-caminhos-levam-a-deus')

    await page.getByRole('button', { name: 'Ouvir página' }).click()

    const player = page.getByRole('region', { name: 'Leitura em voz alta' })
    await expect(player).toBeVisible()
    await expect.poll(() => page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken.length)).toBe(4)
    const spoken = await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken)
    expect(spoken[0]).toBe('Artigo')
    expect(spoken[1]).toBe('Todos os caminhos levam a Deus?')
    expect(spoken.join(' ')).not.toMatch(/Navegação principal|Nome:|Buscar igrejas/)
    await expect(page.locator('[data-read-aloud-current]')).toHaveCount(1)
    await expectNoAxeViolations(page, '[data-read-aloud-current]')

    await player.getByRole('button', { name: /Pausar/ }).click()
    await expect(player.getByRole('status')).toHaveText('Leitura pausada')
    await player.getByRole('button', { name: /^Parar$/ }).click()
    await expect(player).toHaveCount(0)
    await expect(page.locator('[data-read-aloud-current]')).toHaveCount(0)
  })
})
