'use client'

import { QueryClient } from '@tanstack/react-query'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { useState, type ReactNode } from 'react'
import AnalyticsConsentProvider from '@/lib/analytics/AnalyticsConsentProvider'
import AnalyticsRouteTracker from '@/lib/analytics/AnalyticsRouteTracker'
import { createPersistOptions } from '@/lib/query/persistence'

/** Client-side state for every page: the query cache (persisted nearest-church results) and analytics consent. */
export function Providers({ children }: { children: ReactNode }) {
  // One client and one persister per browser tab, never shared between server renders.
  const [queryClient] = useState(() => new QueryClient())
  const [persistOptions] = useState(() => createPersistOptions())

  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      <AnalyticsConsentProvider>
        <AnalyticsRouteTracker />
        {children}
      </AnalyticsConsentProvider>
    </PersistQueryClientProvider>
  )
}
