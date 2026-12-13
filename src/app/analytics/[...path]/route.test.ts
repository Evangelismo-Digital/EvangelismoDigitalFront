// @vitest-environment node
import { http, HttpResponse } from 'msw'
import type { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { OPTIONS, POST } from '@/app/analytics/[...path]/route'
import { server } from '@/test/msw/server'

const BACKEND = 'http://backend.test'
const SECRET = 's'.repeat(32)

const request = (path: string, init: RequestInit = {}) =>
  new Request(`https://www.findhope.digital/analytics/${path}`, init) as unknown as NextRequest
const context = (path: string[]) => ({ params: Promise.resolve({ path }) })

afterEach(() => vi.unstubAllEnvs())

describe('/analytics/[...path] route handler', () => {
  it('forwards a batch to the backend with the shared secret and the visitor IP', async () => {
    vi.stubEnv('ANALYTICS_API_URL', BACKEND)
    vi.stubEnv('ANALYTICS_PROXY_SECRET', SECRET)
    const seen: { url: string; secret: string | null; ip: string | null; body: unknown }[] = []
    server.use(
      http.post(`${BACKEND}/analytics/events`, async ({ request: upstream }) => {
        seen.push({
          url: upstream.url,
          secret: upstream.headers.get('x-analytics-proxy'),
          ip: upstream.headers.get('x-forwarded-for'),
          body: await upstream.json(),
        })
        return new HttpResponse(null, { status: 202 })
      }),
    )

    const response = await POST(
      request('events', { method: 'POST', body: '{"events":[1]}', headers: { 'x-real-ip': '198.51.100.1', 'x-analytics-proxy': 'forged' } }),
      context(['events']),
    )

    expect(response.status).toBe(202)
    expect(seen).toEqual([{ url: `${BACKEND}/analytics/events`, secret: SECRET, ip: '198.51.100.1', body: { events: [1] } }])
  })

  it('answers preflights through the same proxy', async () => {
    vi.stubEnv('ANALYTICS_API_URL', BACKEND)
    vi.stubEnv('ANALYTICS_PROXY_SECRET', SECRET)
    server.use(http.options(`${BACKEND}/analytics/session`, () => new HttpResponse(null, { status: 204 })))

    expect((await OPTIONS(request('session', { method: 'OPTIONS' }), context(['session']))).status).toBe(204)
  })

  it('is a 404 while the proxy is not configured', async () => {
    vi.stubEnv('ANALYTICS_API_URL', '')
    vi.stubEnv('ANALYTICS_PROXY_SECRET', '')

    expect((await POST(request('events', { method: 'POST', body: '{}' }), context(['events']))).status).toBe(404)
  })
})
