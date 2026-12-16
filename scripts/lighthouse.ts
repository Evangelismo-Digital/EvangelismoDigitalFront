// Lighthouse audit of a running production build: `npx tsx scripts/lighthouse.ts <baseUrl> <outDir> [paths...]`.
// Uses Playwright's Chromium; mobile form factor (Lighthouse's default) plus desktop. Measurement, not a gate.
// LH_RUNS=n runs every page n times and reports the run with the median performance score (simulated throttling
// is noisy: one run can be off by a few hundred ms).
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { chromium } from '@playwright/test'

const [baseUrl = 'http://localhost:5300', outDir = 'reports/lighthouse', ...paths] = process.argv.slice(2)
const pages = paths.length ? paths : ['/']
mkdirSync(outDir, { recursive: true })

const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'] as const
const METRICS = ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'first-contentful-paint', 'server-response-time'] as const

// Chrome's launcher otherwise takes a Windows temp path from WSL's environment and creates it inside the repo.
const chromeTemp = mkdtempSync(path.join(tmpdir(), 'lighthouse-'))
const chromeEnv = { ...process.env, TEMP: chromeTemp, TMP: chromeTemp, TMPDIR: chromeTemp, LOCALAPPDATA: chromeTemp }

const RUNS = Math.max(1, Number(process.env.LH_RUNS ?? 1))
const median = <T,>(values: T[], key: (value: T) => number) => [...values].sort((a, b) => key(a) - key(b))[Math.floor(values.length / 2)]

const summary: Record<string, unknown>[] = []
for (const formFactor of ['mobile', 'desktop'] as const) {
  for (const page of pages) {
    const name = `${formFactor}${page === '/' ? '-home' : page.replaceAll('/', '-')}`
    const reports = []
    for (let run = 1; run <= RUNS; run++) {
    const output = path.join(outDir, RUNS > 1 ? `${name}.run${run}.json` : `${name}.json`)
    execFileSync(
      'npx',
      [
        'lighthouse',
        `${baseUrl}${page}`,
        `--output=json`,
        `--output-path=${path.resolve(output)}`,
        `--only-categories=${CATEGORIES.join(',')}`,
        '--quiet',
        '--chrome-flags=--headless=new --no-sandbox',
        ...(formFactor === 'desktop' ? ['--preset=desktop'] : []),
      ],
      // Run from the temp dir: in WSL chrome-launcher still creates a Windows-style profile dir in the cwd.
      { stdio: 'inherit', cwd: chromeTemp, env: { ...chromeEnv, CHROME_PATH: chromium.executablePath() } },
    )
    reports.push(JSON.parse(readFileSync(output, 'utf8')))
    }
    const report = median(reports, (r) => r.categories.performance.score)
    const row: Record<string, unknown> = { page, formFactor, runs: RUNS }
    for (const category of CATEGORIES) row[category] = Math.round(report.categories[category].score * 100)
    for (const metric of METRICS) row[metric] = report.audits[metric]?.displayValue
    summary.push(row)
  }
}
writeFileSync(path.join(outDir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`)
console.table(summary)
