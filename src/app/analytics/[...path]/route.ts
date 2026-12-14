import type { NextRequest } from 'next/server'
import { proxyAnalytics, readProxyConfig } from '@/lib/analytics/proxy'

// Per request, never cached: it carries cookies and the visitor's IP.
export const dynamic = 'force-dynamic'

interface Context {
  params: Promise<{ path: string[] }>
}

const clientIp = (request: NextRequest) => request.headers.get('x-real-ip')

async function handle(request: NextRequest, { params }: Context) {
  const { path } = await params
  return proxyAnalytics(request, path, readProxyConfig({
    ANALYTICS_API_URL: process.env.ANALYTICS_API_URL,
    ANALYTICS_PROXY_SECRET: process.env.ANALYTICS_PROXY_SECRET,
  }), clientIp(request))
}

export { handle as POST, handle as OPTIONS }
