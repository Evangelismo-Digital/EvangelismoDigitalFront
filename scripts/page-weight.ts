// JavaScript and total bytes each page loads before its `load` event (production build), so the routes Next's <Link>
// prefetches at idle are not counted: `npx tsx scripts/page-weight.ts <baseUrl> [paths...]`. Sizes are decompressed.
import { chromium } from '@playwright/test'

const [baseUrl = 'http://localhost:5300', ...paths] = process.argv.slice(2)
const browser = await chromium.launch()
const rows = []
for (const path of paths.length ? paths : ['/']) {
  const page = await browser.newPage()
  let js = 0
  let total = 0
  let loaded = false
  page.on('load', () => {
    loaded = true
  })
  page.on('response', async (response) => {
    if (loaded) return
    const size = Number(response.headers()['content-length'] ?? (await response.body().catch(() => Buffer.alloc(0))).length)
    total += size
    if (response.request().resourceType() === 'script') js += size
  })
  await page.goto(`${baseUrl}${path}`, { waitUntil: 'load' })
  await page.waitForTimeout(300) // let the last pre-load responses report their sizes
  rows.push({ path, jsKB: Math.round(js / 1024), totalKB: Math.round(total / 1024) })
  await page.close()
}
await browser.close()
console.table(rows)
