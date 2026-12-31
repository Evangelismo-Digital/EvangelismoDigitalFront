import type { Page, Route } from '@playwright/test'
import { E2E_API_URL } from '../../playwright.config'
import { nearestResponse } from '../fixtures/churches'

export const json = (body: unknown, status = 200): Parameters<Route['fulfill']>[0] => ({
  status,
  contentType: 'application/json',
  headers: { 'Access-Control-Allow-Origin': '*' },
  body: JSON.stringify(body),
})

/** Every outside service the pages talk to, answered locally: backend, Web3Forms, analytics and Google Maps. */
export async function mockNetwork(page: Page, nearest: (route: Route) => Promise<void> | void = (route) => route.fulfill(json(nearestResponse()))) {
  await page.route(`${E2E_API_URL}/churches/search-leads`, (route) =>
    route.request().method() === 'OPTIONS'
      ? route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } })
      : route.fulfill(json({ ok: true }, 202)),
  )
  await page.route(`${E2E_API_URL}/forms/submit-form`, (route) =>
    route.request().method() === 'OPTIONS'
      ? route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } })
      : route.fulfill(json({ ok: true }, 201)),
  )
  await page.route(`${E2E_API_URL}/churches/nearest**`, nearest)
  await page.route('https://api.web3forms.com/**', (route) =>
    route.request().method() === 'OPTIONS'
      ? route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } })
      : route.fulfill(json({ success: true, message: 'ok' })),
  )
  await page.route('**/analytics/**', (route) => route.fulfill({ status: 204 }))
  await page.context().route('https://www.google.com/maps/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Maps</title>' }))
}
