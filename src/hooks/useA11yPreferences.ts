'use client'

import { useCallback, useSyncExternalStore } from 'react'
import {
  DEFAULT_A11Y_PREFERENCES,
  readPreferences,
  subscribePreferences,
  writePreferences,
  type A11yPreferences,
} from '@/lib/a11y/preferences'

const serverSnapshot = () => DEFAULT_A11Y_PREFERENCES

/** The saved accessibility preferences, kept in sync across components and tabs. */
export function useA11yPreferences() {
  const preferences = useSyncExternalStore(subscribePreferences, readPreferences, serverSnapshot)

  const update = useCallback((change: Partial<A11yPreferences>) => {
    writePreferences({ ...readPreferences(), ...change })
  }, [])

  const reset = useCallback(() => writePreferences(DEFAULT_A11Y_PREFERENCES), [])

  return { preferences, update, reset }
}
