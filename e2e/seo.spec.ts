import { type APIRequestContext, type Page } from '@playwright/test'
import { expect, test } from './support/test'

/**
 * What search engines and AI crawlers receive from the production build: redirects and status codes, content
 * without JavaScript, one valid schema.org graph per page, unique titles and canonicals, crawler files and
 * internal links. Tagged @seo.
 */

const SITE = 'https://www.findhope.digital'

const PUBLIC_PAGES = [
  '/',
  '/artigos',
  '/encontre-uma-igreja',
  '/artigo/deus-existe',
  '/artigo/todos-os-caminhos-levam-a-deus',
  '/artigo/se-deus-e-bom-por-que-existe-o-mal',
  '/privacidade',
]

// Viewport-independent: once per engine is enough, but every project runs it (no skips).
test.describe('redirects and status codes @seo', () => {
  const status = async (request: APIRequestContext, path: string) => {
    const response = await request.get(path, { maxRedirects: 0 })
    return { status: response.status(), location: response.headers()['location'] }
  }

  for (const [from, to] of [
    ['/artigo/deusExiste', '/artigo/deus-existe'],
    ['/artigo/caminhos', '/artigo/todos-os-caminhos-levam-a-deus'],
    ['/artigo/oMal', '/artigo/se-deus-e-bom-por-que-existe-o-mal'],
    ['/?section=artigos', '/artigos'],
    ['/?section=encontre-uma-igreja', '/encontre-uma-igreja'],
  ]) {
    test(`${from} moves permanently (301) to ${to}`, async ({ request }) => {
      const { status: code, location } = await status(request, from)

      expect(code).toBe(301)
      expect(new URL(location!, 'http://x').pathname).toBe(to)
    })
  }

  test('every public page answers 200, unknown pages 404', async ({ request }) => {
    for (const path of PUBLIC_PAGES) {
      expect((await status(request, path)).status, path).toBe(200)
    }
    expect((await status(request, '/artigo/inexistente')).status).toBe(404)
    expect((await status(request, '/nada-aqui')).status).toBe(404)
  })

  test('home sections that stay on the home page are not redirected', async ({ request }) => {
    for (const section of ['recursos', 'quem-somos', 'contato']) {
      expect((await status(request, `/?section=${section}`)).status).toBe(200)
    }
  })
})

test.describe('content without JavaScript @seo', () => {
  test.use({ javaScriptEnabled: false })

  test('the home page says what the site is and links to articles and the church finder', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Respostas para as grandes questões da fé')
    await expect(page.getByText(/^Explore a fé cristã com artigos e recursos/)).toBeVisible()
    await expect(page.getByText(/^O ApologetIA é um projeto cristão/).first()).toBeVisible()
    await expect(page.locator('main a[href="/artigos"]').first()).toBeAttached()
    await expect(page.locator('main a[href="/encontre-uma-igreja"]').first()).toBeAttached()
    await expect(page.getByRole('heading', { name: 'O que é o ApologetIA?' })).toBeVisible()
  })

  test('the articles list and an article are fully readable', async ({ page }) => {
    await page.goto('/artigos')
    await expect(page.getByRole('list', { name: 'Todos os artigos' }).getByRole('listitem')).toHaveCount(3)

    await page.goto('/artigo/se-deus-e-bom-por-que-existe-o-mal')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Se Deus é bom, por que o mal existe?')
    await expect(page.getByRole('heading', { level: 2, name: 'O mal nasce da escolha livre' })).toBeVisible()
    await expect(page.getByText('Por Pr. Moacir Amaro')).toBeVisible()
  })

  test('the church finder explains itself and answers its questions without the search running', async ({ page }) => {
    await page.goto('/encontre-uma-igreja')

    await expect(page.getByText(/^Para encontrar uma igreja perto de você, digite o seu CEP/)).toBeVisible()
    await expect(page.getByRole('region', { name: 'Como funciona a busca' }).getByRole('listitem')).toHaveCount(5)
    await expect(page.getByRole('heading', { level: 3, name: 'Como encontrar uma igreja perto de mim?' })).toBeVisible()
  })
})

type Head = { title: string; description: string | null; canonical: string | null; robots: string | null; jsonLd: string[] }

const readHead = (page: Page): Promise<Head> =>
  page.evaluate(() => ({
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? null,
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
    robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null,
    jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => script.textContent ?? ''),
  }))

test.describe('head and structured data @seo', () => {
  test('every page has a unique title and description, its own canonical, and is indexable', async ({ page }) => {
    const titles = new Set<string>()
    const descriptions = new Set<string>()
    for (const path of PUBLIC_PAGES) {
      await page.goto(path)
      const head = await readHead(page)

      expect(head.title.length, path).toBeGreaterThan(10)
      expect(head.description?.length, path).toBeGreaterThan(50)
      expect(new URL(head.canonical!).href, path).toBe(new URL(path, SITE).href)
      expect(head.robots, path).toBe('index, follow')
      titles.add(head.title)
      descriptions.add(head.description!)
    }
    expect(titles.size).toBe(PUBLIC_PAGES.length)
    expect(descriptions.size).toBe(PUBLIC_PAGES.length)
  })

  test('home search and social previews distinguish live services from the future assistant', async ({ page, request }) => {
    await page.goto('/')
    const title = 'Apologética cristã e igrejas perto de você | ApologetIA'
    await expect(page).toHaveTitle(title)
    await expect(page.locator('meta[name="keywords"]')).toHaveAttribute('content', /ciência e fé.*arqueologia bíblica.*defesa da fé.*encontrar igrejas/)
    for (const key of ['og', 'twitter']) {
      const attribute = key === 'og' ? 'property' : 'name'
      const tag = (field: string) => page.locator(`meta[${attribute}="${key}:${field}"]`)
      await expect(tag('title')).toHaveAttribute('content', title)
      await expect(tag('description')).toHaveAttribute('content', /igreja.*IA conversacional em breve/)
      await expect(tag('image')).toHaveAttribute('content', SITE + '/apologetia-social.png')
    }
    const image = await request.get('/apologetia-social.png')
    expect(image.headers()['content-type']).toBe('image/png')
    expect((await image.body()).length).toBeGreaterThan(10000)
  })

  test('the 404 page is not indexed', async ({ page }) => {
    await page.goto('/nada-aqui')

    // Next.js adds its own robots tag to not-found responses; every one of them must say noindex.
    const robots = await page.locator('meta[name="robots"]').evaluateAll((tags) => tags.map((tag) => tag.getAttribute('content')))
    expect(robots.length).toBeGreaterThan(0)
    for (const content of robots) expect(content).toMatch(/^noindex/)
  })

  test('every page has one schema.org graph whose references all resolve', async ({ page }) => {
    for (const path of PUBLIC_PAGES) {
      await page.goto(path)
      const { jsonLd } = await readHead(page)
      expect(jsonLd, path).toHaveLength(1)

      const data = JSON.parse(jsonLd[0])
      expect(data['@context']).toBe('https://schema.org')
      const nodes = data['@graph'] as Array<Record<string, unknown>>
      const ids = new Set(nodes.map((node) => node['@id']))
      expect(ids.size, `${path}: duplicate @id`).toBe(nodes.length)
      const references = JSON.stringify(nodes).match(/\{"@id":"[^"]+"\}/g) ?? []
      for (const reference of references) {
        expect(ids, `${path}: ${reference}`).toContain(JSON.parse(reference)['@id'])
      }
      expect(nodes.filter((node) => node['@type'] === 'Organization'), path).toHaveLength(1)
    }
  })

  test('the RSS feed is advertised in the head', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute('href', /\/feed\.xml$/)
  })
})

test.describe('crawler files @seo', () => {
  test('robots.txt names the search and AI crawlers, allows them all and points at the sitemap', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text()

    for (const agent of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot', 'GPTBot', 'ClaudeBot', 'Google-Extended']) {
      expect(body).toContain(`User-Agent: ${agent}`)
    }
    expect(body).not.toMatch(/Disallow: \/\s*$/m)
    expect(body).toContain('Disallow: /analytics/')
    expect(body).toContain(`Sitemap: ${SITE}/sitemap.xml`)
  })

  test('sitemap.xml lists exactly the public pages', async ({ request }) => {
    const body = await (await request.get('/sitemap.xml')).text()
    const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname).sort()

    expect(locs).toEqual([...PUBLIC_PAGES].sort())
  })

  test('llms.txt and the RSS feed are served with their content types', async ({ request }) => {
    const llms = await request.get('/llms.txt')
    expect(llms.headers()['content-type']).toBe('text/plain; charset=utf-8')
    expect(await llms.text()).toMatch(/^# ApologetIA\n\n> O ApologetIA é um projeto cristão/)

    const feed = await request.get('/feed.xml')
    expect(feed.headers()['content-type']).toBe('application/rss+xml; charset=utf-8')
    expect((await feed.text()).match(/<item>/g)).toHaveLength(3)
  })
})

test.describe('internal links @seo', () => {
  test('every internal link on every public page leads to a page that exists', async ({ page, request }) => {
    const targets = new Set<string>()
    for (const path of PUBLIC_PAGES) {
      await page.goto(path)
      const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
      hrefs.forEach((href) => targets.add(href.split('#')[0] || path))
    }

    expect(targets.size).toBeGreaterThan(8)
    for (const target of targets) {
      const response = await request.get(target)
      expect(response.status(), target).toBe(200)
    }
  })
})
