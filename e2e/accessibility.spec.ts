import { type Page } from '@playwright/test'
import { expect, test } from './support/test'
import { noConsentState } from './consentState'
import { expectNoAxeViolations } from './support/axe'
import { mockNetwork, json } from './support/network'
import { PAGES, expectNoHorizontalOverflow, openPage, searchChurches } from './support/page'

/**
 * Automated WCAG 2.2 AA checks (axe-core) on every page and on the states a visitor reaches, plus the
 * keyboard, focus, target-size, text-spacing and motion behaviour axe cannot see. Tagged @a11y.
 */

test.beforeEach(async ({ page }) => {
  await mockNetwork(page)
})

test.describe('axe-core WCAG 2.2 AA @a11y', () => {
  for (const { name, path } of PAGES) {
    test(`${name} has no violations`, async ({ page }) => {
      await openPage(page, path)
      await expectNoAxeViolations(page)
    })
  }

  test('the cookie banner has no violations', async ({ browser }) => {
    const context = await browser.newContext({ storageState: noConsentState })
    const page = await context.newPage()
    await openPage(page, '/')
    await expect(page.getByRole('region', { name: 'Cookies neste site' })).toBeVisible()
    await expectNoAxeViolations(page)
    await context.close()
  })

  test('the accessibility preferences dialog has no violations', async ({ page }) => {
    await openPage(page, '/')
    await page.getByRole('button', { name: 'Preferências de acessibilidade' }).click()
    await expect(page.getByRole('dialog', { name: 'Acessibilidade' })).toBeVisible()
    await expectNoAxeViolations(page)
  })

  test('the section navigation has no violations, as a side menu or as a bar', async ({ page }) => {
    await openPage(page, '/')
    const menuButton = page.getByRole('button', { name: 'Abrir menu de navegação' })

    if (await menuButton.isVisible()) {
      await menuButton.click()
      await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
      await expectNoAxeViolations(page)
    } else {
      // From 1024px the sections are a bar in the header.
      await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible()
      await expectNoAxeViolations(page, 'body > header')
    }
  })

  test('the forms with validation errors have no violations', async ({ page }) => {
    await openPage(page, '/')
    await page.locator('#contato').getByRole('button', { name: 'Enviar' }).click()
    // Name, surname and email (Next's route announcer is a role="alert" outside <main>).
    await expect(page.locator('main').getByRole('alert')).toHaveCount(3)
    await expectNoAxeViolations(page)

    await openPage(page, '/encontre-uma-igreja')
    await page.locator('#encontre-uma-igreja').getByRole('button', { name: 'Buscar igrejas' }).click()
    await expect(page.locator('main').getByRole('alert')).toHaveCount(2)
    await expectNoAxeViolations(page)
  })

  test('the church results, in high contrast, have no violations', async ({ page }) => {
    await openPage(page, '/encontre-uma-igreja')
    await page.evaluate(() => document.documentElement.setAttribute('data-a11y-contrast', 'high'))
    await searchChurches(page)
    await expectNoAxeViolations(page)
  })

  test('the church search error has no violations', async ({ page }) => {
    await page.route('http://api.e2e.test/**', (route) => route.fulfill(json({ message: 'x', code: 'NO_NEARBY_CHURCHES_FOUND' }, 404)))
    await openPage(page, '/encontre-uma-igreja')
    await page.locator('#encontre-uma-igreja').getByLabel('CEP').fill('24020085')
    await page.locator('#encontre-uma-igreja').getByLabel('Email').fill('maria@email.com')
    await page.getByRole('button', { name: 'Buscar igrejas' }).click()
    await expect(page.locator('#encontre-uma-igreja').getByRole('alert')).toBeVisible()
    await expectNoAxeViolations(page)
  })

  test('the contact form success dialog has no violations', async ({ page }) => {
    await openPage(page, '/')
    const form = page.locator('#contato')
    await form.getByLabel('Nome:', { exact: true }).fill('Maria')
    await form.getByLabel('Sobrenome:').fill('Silva')
    await form.getByLabel('Email:').fill('maria@email.com')
    await form.getByRole('button', { name: 'Enviar' }).click()
    await expect(page.getByRole('dialog', { name: 'Formulário enviado!' })).toBeVisible()
    await expectNoAxeViolations(page)
  })
})

/** Presses Tab until the element with `id` has focus, failing after `max` presses. */
async function tabTo(page: Page, id: string, max = 60) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab')
    if (await page.evaluate((target) => document.activeElement?.id === target, id)) return
  }
  throw new Error(`focus never reached #${id}`)
}

/** Below 1024px the section links live in the side menu: open it with the keyboard, as a keyboard user would. */
async function sectionLink(page: Page, name: string) {
  const menuButton = page.getByRole('button', { name: 'Abrir menu de navegação' })
  if (await menuButton.isVisible()) {
    await menuButton.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
  }
  return page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name })
}

// Every project, touch devices included: tablets and phones are used with external keyboards too.
test.describe('keyboard and focus @a11y @keyboard', () => {
  test('the first Tab reaches "Pular para o conteúdo", which moves focus to the content', async ({ page }) => {
    await openPage(page, '/')

    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Pular para o conteúdo' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeVisible()

    await page.keyboard.press('Enter')
    await expect(page.locator('main#conteudo')).toBeFocused()
  })

  test('every focused control shows a visible focus indicator', async ({ page }) => {
    await openPage(page, '/')

    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab')
      const style = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement
        // A stretched link (whole-card link) draws its ring on ::after, around the card.
        const drawn = [getComputedStyle(el), getComputedStyle(el, '::after')]
        return {
          tag: el.tagName,
          visible: drawn.some((cs) => (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none'),
        }
      })
      const visible = style.visible
      expect(visible, `focus indicator on ${style.tag}`).toBe(true)
    }
  })

  test('a section link moves focus to that section', async ({ page }) => {
    await openPage(page, '/')
    const link = await sectionLink(page, 'Contato')

    await link.focus()
    await page.keyboard.press('Enter')

    await expect(page.locator('section#contato')).toBeFocused()
    await expect(page).toHaveURL(/\?section=contato$/)
  })

  test('the preferences dialog traps focus and Escape returns it to its button', async ({ page }) => {
    await openPage(page, '/')
    const trigger = page.getByRole('button', { name: 'Preferências de acessibilidade' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Acessibilidade' })
    await expect(dialog).toBeVisible()

    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab')
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('the travel mode is a radio group operated with the arrow keys', async ({ page }) => {
    await openPage(page, '/encontre-uma-igreja')
    const walking = page.getByRole('radio', { name: 'A pé' })
    await walking.focus()

    await page.keyboard.press('ArrowRight')

    await expect(page.getByRole('radio', { name: 'Por transporte' })).toBeChecked()
    await expect(page.getByRole('radio', { name: 'Por transporte' })).toBeFocused()
  })

  test('the contact form is completed and sent with the keyboard alone', async ({ page }) => {
    await openPage(page, '/')
    await tabTo(page, 'form-contato-name')
    await page.keyboard.type('Maria')
    await page.keyboard.press('Tab')
    await page.keyboard.type('Silva')
    await page.keyboard.press('Tab')
    await page.keyboard.type('maria@email.com')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    await expect(page.getByRole('checkbox', { name: 'Tomou uma decisão por Jesus' })).toBeChecked()
    await page.keyboard.press('Tab')
    const religiousConsent = page.getByRole('checkbox', { name: 'Sou maior de 18 anos' })
    await expect(religiousConsent).toBeFocused()
    await expect(religiousConsent).not.toBeChecked()
    await page.keyboard.press('Space')
    await expect(religiousConsent).toBeChecked()
    await page.keyboard.press('Tab')
    const marketingOptIn = page.getByRole('checkbox', { name: 'Quero receber e-mails do' })
    await expect(marketingOptIn).toBeFocused()
    await expect(marketingOptIn).not.toBeChecked()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog', { name: 'Formulário enviado!' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'OK' })).toBeFocused()
  })
})

test.describe('layout robustness @a11y', () => {
  test('controls are at least 24×24 px (WCAG 2.5.8), and 44 px tall on touch screens', async ({ page, isMobile }) => {
    await openPage(page, '/encontre-uma-igreja')
    await searchChurches(page)

    const small = await page.evaluate((touch) => {
      const controls = [...document.querySelectorAll<HTMLElement>('main button, main input, main a, header button, header a, footer a, footer button')]
      return controls
        .filter((el) => {
          const cs = getComputedStyle(el)
          if (cs.display === 'inline' || el.closest('p, li.prose, .prose')) return false // inline text links are exempt
          if (el.matches('input[type="radio"], input[type="checkbox"]') && el.classList.contains('sr-only')) return false
          // A checkbox inside its label is operated through the whole label.
          const target = el.matches('input[type="checkbox"]') ? (el.closest('label') ?? el) : el
          const box = target.getBoundingClientRect()
          if (box.width === 0 || box.height === 0) return false
          return touch ? box.height < 44 : box.width < 24 || box.height < 24
        })
        .map((el) => `${el.tagName} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`)
    }, isMobile)

    expect(small).toEqual([])
  })

  test('nothing is cut off with the WCAG 1.4.12 text spacing', async ({ page }) => {
    for (const path of ['/', '/artigo/todos-os-caminhos-levam-a-deus', '/privacidade']) {
      await openPage(page, path)
      await page.addStyleTag({
        content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }',
      })
      await expectNoHorizontalOverflow(page)
    }
  })

  test('the largest text size keeps every page within the screen', async ({ page }) => {
    for (const path of ['/', '/artigo/se-deus-e-bom-por-que-existe-o-mal', '/privacidade']) {
      await openPage(page, path)
      await page.evaluate(() => document.documentElement.setAttribute('data-a11y-font-scale', '130'))
      await expectNoHorizontalOverflow(page)
    }
  })

  test('reduced motion turns transitions off', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openPage(page, '/')

    const duration = await page.getByRole('link', { name: /Ler os artigos/ }).evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration))
    expect(duration).toBeLessThan(0.001)
  })
})
