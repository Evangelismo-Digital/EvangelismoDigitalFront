import { useQueryClient } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Providers } from '@/app/providers'
import { useAnalyticsConsent } from '@/lib/analytics/consentContext'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

function Probe() {
  const client = useQueryClient()
  const { consent } = useAnalyticsConsent()
  return <p>{`${client ? 'query-client' : ''} ${consent}`}</p>
}

describe('Providers', () => {
  it('gives every page the query cache and the consent state', () => {
    render(
      <Providers>
        <Probe />
      </Providers>,
    )

    expect(screen.getByText(/query-client/)).toHaveTextContent(/query-client (unset|denied|granted)/)
    expect(document.documentElement).toHaveAttribute('data-hydrated', 'true')
  })
})
