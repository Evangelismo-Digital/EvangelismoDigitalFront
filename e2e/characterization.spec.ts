import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { type Page } from '@playwright/test'
import { expect, test } from './support/test'

/**
 * Characterization of the pre-migration app (Vite SPA, `b7b179c`): what search engines and links see on
 * every route. The baseline in `e2e/baseline/seo.json` was recorded from the original app with
 * `CHARACTERIZE_UPDATE=1`; the migrated app must reproduce it, whatever its markup or design.
 */
const BASELINE_FILE = path.join(import.meta.dirname, 'baseline', 'seo.json')
const UPDATE = process.env.CHARACTERIZE_UPDATE === '1'

// Re-recorded on 2026-12-13 for the SEO/AEO work (descriptive slugs, new pages, one schema.org graph per page).
const ROUTES = [
  '/',
  '/artigos',
  '/encontre-uma-igreja',
  '/artigo/deus-existe',
  '/artigo/todos-os-caminhos-levam-a-deus',
  '/artigo/se-deus-e-bom-por-que-existe-o-mal',
  '/privacidade',
] as const

type HeadSnapshot = {
  title: string
  lang: string | null
  canonical: string | null
  meta: Record<string, string>
  jsonLd: unknown
}

const META_KEYS = [
  'description', 'robots', 'author',
  'og:type', 'og:title', 'og:description', 'og:image', 'og:url', 'og:site_name', 'og:locale',
  'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'
]

const readHead = (page: Page): Promise<HeadSnapshot> =>
  page.evaluate((keys) => {
    const meta: Record<string, string> = {}
    for (const key of keys) {
      const el = document.head.querySelector(`meta[name="${key}"], meta[property="${key}"]`)
      const content = el?.getAttribute('content')
      if (content != null) meta[key] = content
    }
    const ld = document.querySelector('script[type="application/ld+json"]')
    return {
      title: document.title,
      lang: document.documentElement.getAttribute('lang'),
      canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
      meta,
      jsonLd: ld?.textContent ? JSON.parse(ld.textContent) : null
    }
  }, META_KEYS)

/** `https://host` and `https://host/` are one URL (RFC 3986 §6.2.3): Next.js writes the root without the slash. */
const normalizeUrls = (head: HeadSnapshot): HeadSnapshot => {
  const normalize = (url: string | undefined) => (url ? new URL(url).href : url)
  return {
    ...head,
    canonical: normalize(head.canonical ?? undefined) ?? null,
    meta: { ...head.meta, ...(head.meta['og:url'] && { 'og:url': normalize(head.meta['og:url'])! }) },
  }
}

const loadBaseline = (): Record<string, HeadSnapshot> =>
  existsSync(BASELINE_FILE) ? JSON.parse(readFileSync(BASELINE_FILE, 'utf8')) : {}

test.describe('Characterization: SEO head per route', () => {
  // The head does not depend on the viewport; checked on every project anyway, as each one is a separate client.

  const recorded: Record<string, HeadSnapshot> = {}

  test.afterAll(() => {
    if (!UPDATE) return
    mkdirSync(path.dirname(BASELINE_FILE), { recursive: true })
    writeFileSync(BASELINE_FILE, `${JSON.stringify({ ...loadBaseline(), ...recorded }, null, 2)}\n`)
  })

  for (const route of ROUTES) {
    test(`head of ${route}`, async ({ page }) => {
      await page.goto(route)
      // The SPA writes its tags in an effect: wait until the route's canonical is in place.
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /findhope\.digital/)
      await expect.poll(() => page.title()).not.toBe('')
      if (route !== '/') {
        await expect.poll(() => page.title()).not.toBe('Evangelismo Digital')
      }

      const head = await readHead(page)
      if (UPDATE) {
        recorded[route] = head
        return
      }
      expect(normalizeUrls(head)).toEqual(normalizeUrls(loadBaseline()[route]))
    })
  }
})

test.describe('Characterization: routes and links', () => {
  test('the navigation leads to the articles and church finder pages and to the home sections', async ({ page }) => {
    await page.goto('/')

    for (const href of ['/artigos', '/?section=recursos', '/?section=quem-somos', '/?section=contato', '/encontre-uma-igreja']) {
      await expect(page.locator(`a[href="${href}"]`).first()).toBeAttached()
    }
    await expect(page.getByRole('heading', { name: 'Deus existe?' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Encontre uma igreja perto de você' })).toBeAttached()
  })

  test('every article card leads to its article', async ({ page }) => {
    for (const [title, slug] of [['Deus existe?', 'deus-existe']] as const) {
      await page.goto('/')
      await page.getByRole('link', { name: title }).click()
      await expect(page).toHaveURL(new RegExp(`/artigo/${slug}$`))
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    }
  })

  test('an article ends with the contact form and the church search', async ({ page }) => {
    await page.goto('/artigo/todos-os-caminhos-levam-a-deus')

    await expect(page.locator('[data-analytics-article]')).toBeVisible()
    await expect(page.getByLabel(/e-?mail/i).first()).toBeAttached()
    await expect(page.getByRole('heading', { name: 'Encontre uma igreja perto de você' })).toBeAttached()
  })

  test('the footer links to the privacy page and reopens the cookie preferences', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('contentinfo').getByRole('link', { name: 'Política de privacidade' }).click()
    await expect(page).toHaveURL(/\/privacidade$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Política de privacidade' })).toBeVisible()

    await page.getByRole('contentinfo').getByRole('button', { name: 'Preferências de cookies' }).click()
    await expect(page.getByRole('button', { name: 'Aceitar' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Recusar' })).toBeVisible()
  })

  test('the TikTok link points at the project profile', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'TikTok' }))
      .toHaveAttribute('href', 'https://www.tiktok.com/@digitalevangelism1?lang=pt')
  })

  test('an unknown article shows the not-found message', async ({ page }) => {
    await page.goto('/artigo/inexistente')

    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
  })

  test('browser back and forward move between the home page and an article', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Deus existe?' }).click()
    await expect(page).toHaveURL(/\/artigo\/deus-existe$/)

    await page.goBack()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { name: 'Deus existe?' })).toBeVisible()

    await page.goForward()
    await expect(page).toHaveURL(/\/artigo\/deus-existe$/)
  })

  test('reloading an article keeps it on screen', async ({ page }) => {
    await page.goto('/artigo/se-deus-e-bom-por-que-existe-o-mal')
    const heading = await page.getByRole('heading', { level: 1 }).first().textContent()

    await page.reload()

    await expect(page.getByRole('heading', { level: 1 }).first()).toHaveText(heading ?? '')
  })
})

test.describe('Characterization: crawler files', () => {

  test('robots.txt allows everything and points at the sitemap', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text()

    // Field names are case-insensitive (RFC 9309 §2.2): Next.js writes "User-Agent".
    expect(body).toMatch(/User-agent: \*/i)
    expect(body).toMatch(/Allow: \//)
    expect(body).toMatch(/Sitemap: https:\/\/www\.findhope\.digital\/sitemap\.xml/)
  })

  test('sitemap.xml lists the home page, the privacy page and every article', async ({ request }) => {
    const body = await (await request.get('/sitemap.xml')).text()
    const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc.replace(/\/$/, '')).sort()

    expect(locs).toEqual([
      'https://www.findhope.digital',
      'https://www.findhope.digital/artigo/deus-existe',
      'https://www.findhope.digital/artigo/se-deus-e-bom-por-que-existe-o-mal',
      'https://www.findhope.digital/artigo/todos-os-caminhos-levam-a-deus',
      'https://www.findhope.digital/artigos',
      'https://www.findhope.digital/encontre-uma-igreja',
      'https://www.findhope.digital/privacidade'
    ])
  })
})
