import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendChurchSearchLead } from '@/services/churchSearchLead.service'

const envState = vi.hoisted(() => ({
  API_URL: 'http://api.test' as string | undefined,
}))

vi.mock('@/lib/env', () => ({
  get API_URL() {
    return envState.API_URL
  },
}))

afterEach(() => {
  envState.API_URL = 'http://api.test'
  vi.restoreAllMocks()
})

describe('sendChurchSearchLead', () => {
  it('posts the search lead to POST ${API_URL}/churches/search-leads with JSON headers and timeout', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 202 }),
    )

    await sendChurchSearchLead({
      email: 'maria@email.com',
      phone: '21987654321',
      cep: '24020085',
      mode: 'pedestrian',
      nearestChurchName: 'Igreja Batista Central',
    })

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('http://api.test/churches/search-leads')
    expect(init?.method).toBe('POST')
    expect(init?.headers).toEqual({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    })
    expect(init?.signal).toBeInstanceOf(AbortSignal)
    expect(JSON.parse(String(init?.body))).toEqual({
      email: 'maria@email.com',
      phone: '21987654321',
      cep: '24020085',
      mode: 'pedestrian',
      nearestChurchName: 'Igreja Batista Central',
    })
  })

  it('sends null nearestChurchName and omits empty phone cleanly when absent', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 202 }),
    )

    await sendChurchSearchLead({
      email: 'maria@email.com',
      phone: '',
      cep: '24020085',
      mode: 'transport',
      nearestChurchName: null,
    })

    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      email: 'maria@email.com',
      cep: '24020085',
      mode: 'transport',
      nearestChurchName: null,
    })
  })

  it('throws on non-2xx responses or network timeouts so caller handles silently', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('rate limited', { status: 429 }))
    await expect(
      sendChurchSearchLead({
        email: 'maria@email.com',
        phone: '',
        cep: '24020085',
        mode: 'pedestrian',
        nearestChurchName: null,
      }),
    ).rejects.toThrow(/429/)

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new DOMException('Timed out', 'TimeoutError'))
    await expect(
      sendChurchSearchLead({
        email: 'maria@email.com',
        phone: '',
        cep: '24020085',
        mode: 'pedestrian',
        nearestChurchName: null,
      }),
    ).rejects.toThrow(/Timed out/)
  })

  it('trims whitespace and multiple trailing slashes from the API base URL and rejects empty URLs', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 202 }),
    )
    const sample = {
      email: 'maria@email.com',
      phone: '',
      cep: '24020085',
      mode: 'pedestrian' as const,
      nearestChurchName: null,
    }

    await sendChurchSearchLead(sample, '  http://api.test///  ')
    expect(fetchMock.mock.calls[0][0]).toBe('http://api.test/churches/search-leads')

    for (const missing of ['', '   ']) {
      await expect(sendChurchSearchLead(sample, missing)).rejects.toThrow(
        'URL da API não configurada para envio da busca de igreja (CONFIG_API_URL).',
      )
    }
    envState.API_URL = undefined
    await expect(sendChurchSearchLead(sample)).rejects.toThrow(
      'URL da API não configurada para envio da busca de igreja (CONFIG_API_URL).',
    )
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
