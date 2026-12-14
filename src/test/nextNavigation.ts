import { vi } from 'vitest'

/** The App Router's current URL, as next/navigation reports it; set it before rendering. */
export const navigation = { pathname: '/', search: '' }

export function setUrl(url: string) {
  const parsed = new URL(url, 'http://localhost')
  navigation.pathname = parsed.pathname
  navigation.search = parsed.search
}

/** Replacement for `next/navigation` in tests: `vi.mock('next/navigation', () => nextNavigationMock)`. */
export const nextNavigationMock = {
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), back: vi.fn(), forward: vi.fn(), refresh: vi.fn() }),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
}
