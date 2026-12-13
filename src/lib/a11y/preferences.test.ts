import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  A11Y_BOOT_SCRIPT,
  A11Y_STORAGE_KEY,
  DEFAULT_A11Y_PREFERENCES,
  applyPreferences,
  parsePreferences,
  prefersReducedMotion,
  readPreferences,
  resetPreferencesCache,
  scrollBehavior,
  subscribePreferences,
  writePreferences,
} from '@/lib/a11y/preferences'

const html = () => document.documentElement
const A11Y_ATTRIBUTES = ['data-a11y-font-scale', 'data-a11y-contrast', 'data-a11y-reduce-motion', 'data-a11y-readable-font']

beforeEach(() => {
  localStorage.clear()
  resetPreferencesCache()
  A11Y_ATTRIBUTES.forEach((name) => html().removeAttribute(name))
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('parsePreferences', () => {
  it('falls back to the defaults for nothing stored, invalid JSON or a non-object', () => {
    expect(parsePreferences(null)).toBe(DEFAULT_A11Y_PREFERENCES)
    expect(parsePreferences('')).toBe(DEFAULT_A11Y_PREFERENCES)
    expect(parsePreferences('{not json')).toBe(DEFAULT_A11Y_PREFERENCES)
    expect(parsePreferences('42')).toBe(DEFAULT_A11Y_PREFERENCES)
    expect(parsePreferences('null')).toBe(DEFAULT_A11Y_PREFERENCES)
  })

  it('keeps valid values and replaces each malformed one with its default', () => {
    expect(parsePreferences(JSON.stringify({ fontScale: 130, highContrast: true, reduceMotion: true, readableFont: true }))).toEqual({
      fontScale: 130,
      highContrast: true,
      reduceMotion: true,
      readableFont: true,
    })
    expect(parsePreferences(JSON.stringify({ fontScale: 200, highContrast: 'yes', reduceMotion: 1 }))).toEqual(DEFAULT_A11Y_PREFERENCES)
  })
})

describe('applyPreferences', () => {
  it('sets one attribute per non-default preference and removes the defaults', () => {
    applyPreferences({ fontScale: 115, highContrast: true, reduceMotion: true, readableFont: true })

    expect(html()).toHaveAttribute('data-a11y-font-scale', '115')
    expect(html()).toHaveAttribute('data-a11y-contrast', 'high')
    expect(html()).toHaveAttribute('data-a11y-reduce-motion', 'true')
    expect(html()).toHaveAttribute('data-a11y-readable-font', 'true')

    applyPreferences(DEFAULT_A11Y_PREFERENCES)

    A11Y_ATTRIBUTES.forEach((name) => expect(html()).not.toHaveAttribute(name))
  })
})

describe('writing and reading', () => {
  it('saves, applies and notifies; the snapshot stays the same object until the value changes', () => {
    const listener = vi.fn()
    const unsubscribe = subscribePreferences(listener)
    const before = readPreferences()
    expect(readPreferences()).toBe(before)

    writePreferences({ ...DEFAULT_A11Y_PREFERENCES, fontScale: 130 })

    expect(JSON.parse(localStorage.getItem(A11Y_STORAGE_KEY)!)).toMatchObject({ fontScale: 130 })
    expect(html()).toHaveAttribute('data-a11y-font-scale', '130')
    expect(listener).toHaveBeenCalledTimes(1)
    const after = readPreferences()
    expect(after.fontScale).toBe(130)
    expect(readPreferences()).toBe(after)

    unsubscribe()
    writePreferences(DEFAULT_A11Y_PREFERENCES)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('follows a change made in another tab', () => {
    const listener = vi.fn()
    const unsubscribe = subscribePreferences(listener)
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify({ highContrast: true }))

    window.dispatchEvent(new StorageEvent('storage', { key: 'other-key' }))
    expect(listener).not.toHaveBeenCalled()

    window.dispatchEvent(new StorageEvent('storage', { key: A11Y_STORAGE_KEY }))
    expect(listener).toHaveBeenCalledTimes(1)
    expect(html()).toHaveAttribute('data-a11y-contrast', 'high')
    unsubscribe()
  })

  it('still works for this page when the browser blocks storage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })

    writePreferences({ ...DEFAULT_A11Y_PREFERENCES, readableFont: true })

    expect(readPreferences().readableFont).toBe(true)
    expect(html()).toHaveAttribute('data-a11y-readable-font', 'true')
  })

  it('keeps the in-memory copy when saving fails (quota) or reading throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    writePreferences({ ...DEFAULT_A11Y_PREFERENCES, highContrast: true })
    expect(readPreferences().highContrast).toBe(true)

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    resetPreferencesCache()
    expect(readPreferences()).toEqual(DEFAULT_A11Y_PREFERENCES)
  })
})

describe('reduced motion', () => {
  it('follows the site preference or the operating system', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    expect(prefersReducedMotion()).toBe(false)
    expect(scrollBehavior()).toBe('smooth')

    writePreferences({ ...DEFAULT_A11Y_PREFERENCES, reduceMotion: true })
    expect(prefersReducedMotion()).toBe(true)
    expect(scrollBehavior()).toBe('auto')

    writePreferences(DEFAULT_A11Y_PREFERENCES)
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' }))
    expect(scrollBehavior()).toBe('auto')
  })
})

describe('boot script (runs in <head> before first paint)', () => {
  const runBootScript = () => new Function(A11Y_BOOT_SCRIPT)()

  it('applies the saved preferences', () => {
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify({ fontScale: 130, highContrast: true, reduceMotion: true, readableFont: true }))

    runBootScript()

    expect(html()).toHaveAttribute('data-a11y-font-scale', '130')
    expect(html()).toHaveAttribute('data-a11y-contrast', 'high')
    expect(html()).toHaveAttribute('data-a11y-reduce-motion', 'true')
    expect(html()).toHaveAttribute('data-a11y-readable-font', 'true')
  })

  it('ignores defaults, unknown values and broken JSON without throwing', () => {
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify({ fontScale: 100, highContrast: 'true' }))
    runBootScript()
    A11Y_ATTRIBUTES.forEach((name) => expect(html()).not.toHaveAttribute(name))

    localStorage.setItem(A11Y_STORAGE_KEY, '{broken')
    expect(runBootScript).not.toThrow()
  })
})
