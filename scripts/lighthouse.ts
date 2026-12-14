// Lighthouse audit of a running production build: `npx tsx scripts/lighthouse.ts <baseUrl> <outDir> [paths...]`.
// Uses Playwright's Chromium; mobile form factor (Lighthouse's default) plus desktop. Measurement, not a gate.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const [baseUrl = 'http://localhost:5300', outDir = 'reports/lighthouse', ...paths] = process.argv.slice(2)
const pages = paths.length ? paths : ['/']
mkdirSync(outDir, { recursive: true })

const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'] as const
const METRICS = ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'first-contentful-paint', 'server-response-time'] as const

const summary: Record<string, unknown>[] = []
for (const formFactor of ['mobile', 'desktop'] as const) {
  for (const page of pages) {
    const name = `${formFactor}${page === '/' ? '-home' : page.replaceAll('/', '-')}`
    const output = path.join(outDir, `${name}.json`)
    execFileSync(
      'npx',
      [
        'lighthouse',
        `${baseUrl}${page}`,
        `--output=json`,
        `--output-path=${output}`,
        `--only-categories=${CATEGORIES.join(',')}`,
        '--quiet',
        '--chrome-flags=--headless=new --no-sandbox',
        ...(formFactor === 'desktop' ? ['--preset=desktop'] : []),
      ],
      { stdio: 'inherit', env: { ...process.env, CHROME_PATH: chromium.executablePath() } },
    )
    const report = JSON.parse(readFileSync(output, 'utf8'))
    const row: Record<string, unknown> = { page, formFactor }
    for (const category of CATEGORIES) row[category] = Math.round(report.categories[category].score * 100)
    for (const metric of METRICS) row[metric] = report.audits[metric]?.displayValue
    summary.push(row)
  }
}
writeFileSync(path.join(outDir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`)
console.table(summary)
