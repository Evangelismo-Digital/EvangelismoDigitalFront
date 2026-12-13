import { test as base, expect } from '@playwright/test'

/**
 * Playwright's `test`, with `page.goto` waiting until React has hydrated the server-rendered page
 * (`html[data-hydrated]`, set by Providers). Before that, links reload the page and buttons do nothing,
 * so a spec clicking early on a loaded machine would fail for reasons no visitor can see.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page)
    page.goto = async (url, options) => {
      const response = await goto(url, options)
      await page.locator('html[data-hydrated="true"]').waitFor({ state: 'attached' })
      return response
    }
    await use(page)
  },
})

export { expect }
