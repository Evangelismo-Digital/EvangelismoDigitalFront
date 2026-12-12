// Server-only: the same-origin `/analytics/*` proxy (replaces the vercel.json route). The browser never sees
// the backend URL or the shared secret; the backend trusts only requests that carry it.
// Contract: EvangelismoDigitalBackend/docs/analytics-cookie-architecture.md.

export const ANALYTICS_PROXY_HEADER = 'x-analytics-proxy'

export interface AnalyticsProxyConfig {
  target: string
  secret: string
}

export interface AnalyticsProxyEnv {
  ANALYTICS_API_URL?: string
  ANALYTICS_PROXY_SECRET?: string
}

/** The proxy's configuration, or `null` until both the backend URL and the secret are set. */
export function readProxyConfig(env: AnalyticsProxyEnv): AnalyticsProxyConfig | null {
  const target = env.ANALYTICS_API_URL?.trim()
  const secret = env.ANALYTICS_PROXY_SECRET?.trim()
  return target && secret ? { target, secret } : null
}

/** Only the backend's own analytics routes (`session`, `events`, `consent/revoke`): no `..`, no encoded slashes. */
const SEGMENT = /^[A-Za-z0-9_-]+$/

export const PROXIED_METHODS = ['POST', 'OPTIONS'] as const

/** Request headers never forwarded: connection-level ones, and any secret a caller tries to supply itself. */
const DROPPED_REQUEST_HEADERS = new Set([
  'host',
  'connection',
  'keep-alive',
  'transfer-encoding',
  'upgrade',
  'content-length',
  'expect',
  ANALYTICS_PROXY_HEADER,
])

/** Response headers that no longer describe the body once fetch has decoded it. */
const DROPPED_RESPONSE_HEADERS = new Set(['connection', 'keep-alive', 'transfer-encoding', 'content-encoding', 'content-length', 'set-cookie'])

/** The backend URL for `/analytics/<segments>?<query>`, or `null` for a path outside the analytics routes. */
export function upstreamUrl(config: AnalyticsProxyConfig, segments: string[], search: string): URL | null {
  if (segments.length === 0 || !segments.every((segment) => SEGMENT.test(segment))) {
    return null
  }
  const url = new URL(`/analytics/${segments.join('/')}`, config.target)
  url.search = search
  return url
}

/** The visitor's request headers as the backend must see them: with the secret and the visitor's IP. */
export function upstreamHeaders(config: AnalyticsProxyConfig, incoming: Headers, clientIp: string | null): Headers {
  const headers = new Headers()
  incoming.forEach((value, name) => {
    if (!DROPPED_REQUEST_HEADERS.has(name.toLowerCase())) {
      headers.set(name, value)
    }
  })
  headers.set(ANALYTICS_PROXY_HEADER, config.secret)
  // The backend rate-limits by, and truncates, the visitor's IP: keep the chain the platform built.
  if (!headers.has('x-forwarded-for') && clientIp) {
    headers.set('x-forwarded-for', clientIp)
  }
  return headers
}

/** The backend's response headers for the browser, every `Set-Cookie` (session cookies) kept separately. */
export function downstreamHeaders(upstream: Headers): Headers {
  const headers = new Headers()
  upstream.forEach((value, name) => {
    if (!DROPPED_RESPONSE_HEADERS.has(name.toLowerCase())) {
      headers.set(name, value)
    }
  })
  for (const cookie of upstream.getSetCookie()) {
    headers.append('set-cookie', cookie)
  }
  return headers
}

/** Forwards one browser request to the backend; 404 for anything that is not an analytics route. */
export async function proxyAnalytics(
  request: Request,
  segments: string[],
  config: AnalyticsProxyConfig | null,
  clientIp: string | null,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  const url = new URL(request.url)
  const target = config ? upstreamUrl(config, segments, url.search) : null
  if (!config || !target) {
    return new Response(null, { status: 404 })
  }

  try {
    const upstream = await fetchImpl(target, {
      method: request.method,
      headers: upstreamHeaders(config, request.headers, clientIp),
      body: request.method === 'POST' ? await request.arrayBuffer() : undefined,
      redirect: 'manual',
      cache: 'no-store',
    })
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: downstreamHeaders(upstream.headers),
    })
  } catch {
    // Analytics never breaks a page: the client drops the batch and carries on.
    return new Response(null, { status: 502 })
  }
}
