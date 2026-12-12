// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { canTrack, isAnalyticsRunning, startAnalytics } from '@/lib/analytics/analytics'
import { isServerRender } from '@/lib/analytics/environment'

describe('on the server (static generation)', () => {
  afterEach(() => vi.restoreAllMocks())

  it('detects the server render', () => {
    expect(isServerRender()).toBe(true)
  })

  it('never tracks nor opens a session while the page is rendered on the server', () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')

    startAnalytics()

    expect(canTrack()).toBe(false)
    expect(isAnalyticsRunning()).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
