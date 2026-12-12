'use client'

import { useAnalyticsConsent } from '@/lib/analytics/consentContext'
import { cn } from '@/lib/utils'

/** Reopens the cookie banner to change an earlier choice. */
export function CookiePreferencesButton({ className }: { className?: string }) {
  const { openPreferences } = useAnalyticsConsent()
  return (
    <button type="button" onClick={openPreferences} className={cn('cursor-pointer', className)}>
      Preferências de cookies
    </button>
  )
}
