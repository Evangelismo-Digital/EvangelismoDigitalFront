import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import useFormSubmission, { sendToWeb3Forms } from '@/hooks/useFormSubmission'

const envState = vi.hoisted(() => ({
  API_URL: 'http://api.test',
  WEB3FORMS_ACCESS_KEY: 'test-key',
  WEB3FORMS_CONTACT_FORM_ENABLED: false,
}))

vi.mock('@/lib/env', () => ({
  get API_URL() {
    return envState.API_URL
  },
  get WEB3FORMS_ACCESS_KEY() {
    return envState.WEB3FORMS_ACCESS_KEY
  },
  get WEB3FORMS_CONTACT_FORM_ENABLED() {
    return envState.WEB3FORMS_CONTACT_FORM_ENABLED
  },
}))

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
)

const sentBody = (fetchMock: ReturnType<typeof vi.fn>, callIndex = 0) =>
  JSON.parse(String(fetchMock.mock.calls[callIndex][1]?.body))

afterEach(() => {
  envState.WEB3FORMS_CONTACT_FORM_ENABLED = false
  vi.restoreAllMocks()
})

describe('useFormSubmission (Web3Forms muted by default — backend primary)', () => {
  const sampleForm = {
    name: 'Maria',
    lastName: 'Silva',
    email: 'maria@email.com',
    phone: '21987654321',
    decisaoPorCristo: true,
    religiousDataConsent: true,
    location: 'Niterói',
    marketingOptIn: true,
  }

  it('sends ONLY to POST /forms/submit-form and never calls Web3Forms when muted', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ sanitizedFormSubmission: {} }), { status: 201 }),
    )
    const { result } = renderHook(() => useFormSubmission(), { wrapper })

    const outcome = await act(() => result.current.mutateAsync(sampleForm))

    expect(outcome).toEqual({ status: 'created' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0][0])).toBe('http://api.test/forms/submit-form')
    expect(sentBody(fetchMock as unknown as ReturnType<typeof vi.fn>)).toEqual({
      name: 'Maria',
      lastName: 'Silva',
      email: 'maria@email.com',
      phone: '21987654321',
      decisaoPorCristo: true,
      religiousDataConsent: true,
      location: 'Niterói',
      marketingOptIn: true,
    })
  })

  it('resolves cleanly with already_submitted on backend 409', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'already exists' }), { status: 409 }),
    )
    const { result } = renderHook(() => useFormSubmission(), { wrapper })

    await expect(act(() => result.current.mutateAsync(sampleForm))).resolves.toEqual({ status: 'already_submitted' })
  })

  it('rejects when the backend returns 400/500 while Web3Forms is muted', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Serviço indisponível' }), { status: 503 }),
    )
    const { result } = renderHook(() => useFormSubmission(), { wrapper })

    await expect(act(() => result.current.mutateAsync(sampleForm))).rejects.toThrow('Serviço indisponível')
  })

  it('preserves the Web3Forms template helper and legacy dual-send when WEB3FORMS_CONTACT_FORM_ENABLED=true', async () => {
    envState.WEB3FORMS_CONTACT_FORM_ENABLED = true
    const ok = () => new Response(JSON.stringify({ success: true, message: 'ok' }), { status: 200 })
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(ok()))
    const { result } = renderHook(() => useFormSubmission(), { wrapper })

    const outcome = await act(() => result.current.mutateAsync(sampleForm))

    expect(outcome).toEqual({ status: 'created' })
    expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual([
      'https://api.web3forms.com/submit',
      'http://api.test/forms/submit-form',
    ])
    expect(sentBody(fetchMock as unknown as ReturnType<typeof vi.fn>, 0)).toMatchObject({
      access_key: 'test-key',
      subject: 'Novo contato - Maria Silva',
      from_name: 'ApologetIA',
      telefone: '(21) 98765-4321',
      decisao_por_cristo: 'Sim',
      maior_de_18_e_autoriza_uso: 'Sim',
    })
    expect(typeof sendToWeb3Forms).toBe('function')
  })
})
