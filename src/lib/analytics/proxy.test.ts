import { describe, expect, it, vi } from 'vitest'
import {
  ANALYTICS_PROXY_HEADER,
  downstreamHeaders,
  proxyAnalytics,
  readProxyConfig,
  upstreamHeaders,
  upstreamUrl,
} from '@/lib/analytics/proxy'

const config = { target: 'http://backend.test', secret: 's'.repeat(32) }

describe('readProxyConfig', () => {
  it('needs both the backend URL and the secret, trimmed', () => {
    expect(readProxyConfig({ ANALYTICS_API_URL: ' http://backend.test ', ANALYTICS_PROXY_SECRET: ' secret ' })).toEqual({
      target: 'http://backend.test',
      secret: 'secret',
    })
    for (const env of [{}, { ANALYTICS_API_URL: 'http://b' }, { ANALYTICS_PROXY_SECRET: 's' }, { ANALYTICS_API_URL: ' ', ANALYTICS_PROXY_SECRET: 's' }]) {
      expect(readProxyConfig(env)).toBeNull()
    }
  })
})

describe('upstreamUrl', () => {
  it('maps the analytics path and query onto the backend', () => {
    expect(upstreamUrl(config, ['session'], '?utm_source=instagram')?.href).toBe('http://backend.test/analytics/session?utm_source=instagram')
    expect(upstreamUrl(config, ['consent', 'revoke'], '')?.href).toBe('http://backend.test/analytics/consent/revoke')
  })

  it.each([[[]], [['..', 'admin']], [['.']], [['a/b']], [['%2e%2e']], [['events?x']], [['ses sion']]])(
    'refuses anything outside the analytics routes (%j)',
    (segments) => {
      expect(upstreamUrl(config, segments, '')).toBeNull()
    },
  )
})

describe('upstreamHeaders', () => {
  it('adds the secret, drops a secret sent by the caller and connection headers, and keeps cookies', () => {
    const incoming = new Headers({
      cookie: '__Host-ed_sid=abc',
      'content-type': 'application/json',
      host: 'www.findhope.digital',
      connection: 'keep-alive',
      [ANALYTICS_PROXY_HEADER]: 'forged',
      'x-forwarded-for': '203.0.113.7',
    })

    const headers = upstreamHeaders(config, incoming, '198.51.100.1')

    expect(headers.get(ANALYTICS_PROXY_HEADER)).toBe(config.secret)
    expect(headers.get('cookie')).toBe('__Host-ed_sid=abc')
    expect(headers.get('content-type')).toBe('application/json')
    expect(headers.has('host')).toBe(false)
    expect(headers.has('connection')).toBe(false)
    expect(headers.get('x-forwarded-for')).toBe('203.0.113.7')
  })

  it("fills in the visitor's IP when the platform sent no forwarding chain", () => {
    expect(upstreamHeaders(config, new Headers(), '198.51.100.1').get('x-forwarded-for')).toBe('198.51.100.1')
    expect(upstreamHeaders(config, new Headers(), null).has('x-forwarded-for')).toBe(false)
  })
})

describe('downstreamHeaders', () => {
  it('keeps every Set-Cookie separately and drops encoding headers that no longer apply', () => {
    const upstream = new Headers({ 'content-type': 'application/json', 'content-encoding': 'gzip', 'content-length': '10' })
    upstream.append('set-cookie', '__Host-ed_vid=1; Path=/; Secure')
    upstream.append('set-cookie', '__Host-ed_sid=2; Path=/; Secure')

    const headers = downstreamHeaders(upstream)

    expect(headers.getSetCookie()).toEqual(['__Host-ed_vid=1; Path=/; Secure', '__Host-ed_sid=2; Path=/; Secure'])
    expect(headers.get('content-type')).toBe('application/json')
    expect(headers.has('content-encoding')).toBe(false)
    expect(headers.has('content-length')).toBe(false)
  })
})

describe('proxyAnalytics', () => {
  const post = (path: string, body = '{"events":[]}') =>
    new Request(`https://www.findhope.digital/analytics/${path}`, { method: 'POST', body, headers: { 'content-type': 'application/json' } })

  it('forwards the request and passes the backend answer back', async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => {
      const headers = new Headers({ 'content-type': 'application/json' })
      headers.append('set-cookie', '__Host-ed_sid=2; Path=/')
      return new Response('{"ok":true}', { status: 201, headers })
    })

    const response = await proxyAnalytics(post('session?utm_source=x'), ['session'], config, '198.51.100.1', fetchImpl)

    expect(response.status).toBe(201)
    expect(await response.text()).toBe('{"ok":true}')
    expect(response.headers.getSetCookie()).toEqual(['__Host-ed_sid=2; Path=/'])
    const [url, init] = fetchImpl.mock.calls[0]
    expect(String(url)).toBe('http://backend.test/analytics/session?utm_source=x')
    expect(init?.method).toBe('POST')
    expect(new TextDecoder().decode(init?.body as ArrayBuffer)).toBe('{"events":[]}')
    expect((init?.headers as Headers).get(ANALYTICS_PROXY_HEADER)).toBe(config.secret)
    expect(init?.redirect).toBe('manual')
  })

  it('forwards a CORS preflight without a body', async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }))

    const response = await proxyAnalytics(new Request('https://x/analytics/events', { method: 'OPTIONS' }), ['events'], config, null, fetchImpl)

    expect(response.status).toBe(204)
    expect(fetchImpl.mock.calls[0][1]?.body).toBeUndefined()
  })

  it('answers 404 without calling the backend when unconfigured or outside the analytics routes', async () => {
    const fetchImpl = vi.fn<typeof fetch>()

    expect((await proxyAnalytics(post('session'), ['session'], null, null, fetchImpl)).status).toBe(404)
    expect((await proxyAnalytics(post('x'), ['..', 'admin'], config, null, fetchImpl)).status).toBe(404)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('answers 502 when the backend cannot be reached', async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => {
      throw new TypeError('fetch failed')
    })

    expect((await proxyAnalytics(post('events'), ['events'], config, null, fetchImpl)).status).toBe(502)
  })
})
