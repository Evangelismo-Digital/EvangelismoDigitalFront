/**
 * Visitor accessibility preferences: text size, high contrast, reduced motion and a more readable font.
 * Saved in localStorage (functional storage, not tracking: it is never sent anywhere) and applied as
 * `data-a11y-*` attributes on <html>, which globals.css turns into styles.
 */
export const FONT_SCALES = [100, 115, 130] as const
export type FontScale = (typeof FONT_SCALES)[number]

export interface A11yPreferences {
  fontScale: FontScale
  highContrast: boolean
  reduceMotion: boolean
  readableFont: boolean
}

export const DEFAULT_A11Y_PREFERENCES: A11yPreferences = Object.freeze({
  fontScale: 100,
  highContrast: false,
  reduceMotion: false,
  readableFont: false,
})

export const A11Y_STORAGE_KEY = 'ed_a11y_preferences'
const CHANGE_EVENT = 'ed:a11y-preferences'

const isFontScale = (value: unknown): value is FontScale => FONT_SCALES.includes(value as FontScale)

/** Reads a stored value leniently: anything missing or malformed falls back to the default. */
export function parsePreferences(raw: string | null): A11yPreferences {
  if (!raw) return DEFAULT_A11Y_PREFERENCES
  try {
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return DEFAULT_A11Y_PREFERENCES
    const stored = value as Record<string, unknown>
    return {
      fontScale: isFontScale(stored.fontScale) ? stored.fontScale : DEFAULT_A11Y_PREFERENCES.fontScale,
      highContrast: stored.highContrast === true,
      reduceMotion: stored.reduceMotion === true,
      readableFont: stored.readableFont === true,
    }
  } catch {
    return DEFAULT_A11Y_PREFERENCES
  }
}

function storage(): Storage | undefined {
  try {
    return window.localStorage
  } catch {
    return undefined // blocked storage (private mode, sandboxed iframe): preferences last for this page only
  }
}

let memoryValue: string | null = null

function readRaw(): string | null {
  try {
    return storage()?.getItem(A11Y_STORAGE_KEY) ?? memoryValue
  } catch {
    return memoryValue
  }
}

/** The attributes globals.css reads; defaults are removed so the page stays as designed. */
export function applyPreferences(preferences: A11yPreferences, root: HTMLElement = document.documentElement): void {
  const set = (name: string, value: string | null) => (value === null ? root.removeAttribute(name) : root.setAttribute(name, value))
  set('data-a11y-font-scale', preferences.fontScale === 100 ? null : String(preferences.fontScale))
  set('data-a11y-contrast', preferences.highContrast ? 'high' : null)
  set('data-a11y-reduce-motion', preferences.reduceMotion ? 'true' : null)
  set('data-a11y-readable-font', preferences.readableFont ? 'true' : null)
}

export function writePreferences(preferences: A11yPreferences): void {
  const raw = JSON.stringify(preferences)
  memoryValue = raw
  try {
    storage()?.setItem(A11Y_STORAGE_KEY, raw)
  } catch {
    // Quota or blocked storage: the in-memory copy still applies on this page.
  }
  applyPreferences(preferences)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

let cachedRaw: string | null | undefined
let cachedValue: A11yPreferences = DEFAULT_A11Y_PREFERENCES

/** Stable snapshot for useSyncExternalStore: the same object until the stored value changes. */
export function readPreferences(): A11yPreferences {
  const raw = readRaw()
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedValue = parsePreferences(raw)
  }
  return cachedValue
}

/** Changes in this tab (CHANGE_EVENT) and in other tabs (`storage`) alike. */
export function subscribePreferences(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === A11Y_STORAGE_KEY) {
      applyPreferences(readPreferences())
      onChange()
    }
  }
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/** True when the visitor asked for less motion, here or in the operating system. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return readPreferences().reduceMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}

/** `scrollIntoView` behavior that honours reduced motion. */
export const scrollBehavior = (): ScrollBehavior => (prefersReducedMotion() ? 'auto' : 'smooth')

/**
 * Runs in <head> before the first paint, so a saved preference never flashes the default look first.
 * Kept dependency-free and defensive: it must never throw.
 */
export const A11Y_BOOT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(A11Y_STORAGE_KEY)})||'{}'),r=document.documentElement;if(p.fontScale===115||p.fontScale===130)r.setAttribute('data-a11y-font-scale',String(p.fontScale));if(p.highContrast===true)r.setAttribute('data-a11y-contrast','high');if(p.reduceMotion===true)r.setAttribute('data-a11y-reduce-motion','true');if(p.readableFont===true)r.setAttribute('data-a11y-readable-font','true')}catch(e){}})();`

/** Test hook: forgets the cached snapshot and the in-memory fallback. */
export function resetPreferencesCache(): void {
  cachedRaw = undefined
  cachedValue = DEFAULT_A11Y_PREFERENCES
  memoryValue = null
}
