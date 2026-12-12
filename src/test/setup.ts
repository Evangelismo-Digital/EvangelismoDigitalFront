import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { cleanup } from '@testing-library/react'
import { server } from '@/test/msw/server'

// jsdom does not implement scrolling; components that scroll get a no-op tests can spy on.
if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}

// Network-level mocks for every test; a request no handler (or spy) answers fails the test.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  server.resetHandlers()
  if (typeof document !== 'undefined') cleanup()
})

afterAll(() => server.close())
