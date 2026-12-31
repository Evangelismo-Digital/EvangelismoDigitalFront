import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendChurchSearchLead } from '@/services/churchSearchLead.service'

vi.mock('@/lib/env', () => ({
  API_URL: 'http://api.test',
}))

afterEach(() => {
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
})
