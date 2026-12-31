import { http, HttpResponse } from 'msw'
import { nearestResponse } from '@/test/churchFixtures'

/** The base URL the unit/integration tests run with (vitest.config.ts `test.env`). */
export const TEST_API_URL = 'http://api.test'
export const WEB3FORMS_SUBMIT_URL = 'https://api.web3forms.com/submit'

/**
 * Default network for integration tests: a backend that finds churches and accepts church-search
 * leads / contact forms, a legacy Web3Forms endpoint and an analytics proxy that answers 204.
 * Tests override one route with `server.use(...)`.
 */
export const handlers = [
  http.get(`${TEST_API_URL}/churches/nearest`, () => HttpResponse.json(nearestResponse())),
  http.post(`${TEST_API_URL}/churches/search-leads`, () => HttpResponse.json({ ok: true }, { status: 202 })),
  http.post(`${TEST_API_URL}/forms/submit-form`, () => HttpResponse.json({ sanitizedFormSubmission: {} }, { status: 201 })),
  http.post(WEB3FORMS_SUBMIT_URL, () => HttpResponse.json({ success: true, message: 'Email sent successfully!' })),
  http.post('*/analytics/*', () => new HttpResponse(null, { status: 204 })),
]
