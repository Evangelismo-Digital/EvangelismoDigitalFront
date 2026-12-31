import { API_URL } from '@/lib/env'
import type { TravelMode } from '@/lib/travelMode'

export const CHURCH_SEARCH_LEAD_TIMEOUT_MS = 8_000

export interface ChurchSearchLead {
  email: string
  /** Digits only; empty when not given. */
  phone: string
  cep: string
  mode: TravelMode
  /** `null` when the search failed or found nothing. */
  nearestChurchName: string | null
}

function resolveEndpoint(apiBaseUrl: string | undefined): string {
  const trimmed = (apiBaseUrl ?? '').trim().replace(/\/+$/, '')
  if (!trimmed) {
    throw new Error('URL da API não configurada para envio da busca de igreja (CONFIG_API_URL).')
  }
  return `${trimmed}/churches/search-leads`
}

export async function sendChurchSearchLead(lead: ChurchSearchLead, apiBaseUrl = API_URL): Promise<void> {
  const endpoint = resolveEndpoint(apiBaseUrl)
  const payload = {
    email: lead.email,
    ...(lead.phone ? { phone: lead.phone } : {}),
    cep: lead.cep,
    mode: lead.mode,
    nearestChurchName: lead.nearestChurchName,
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(CHURCH_SEARCH_LEAD_TIMEOUT_MS),
  })

  if (!response.ok) {
    throw new Error(`Falha ao registrar busca de igreja no backend (HTTP ${response.status}).`)
  }
}
