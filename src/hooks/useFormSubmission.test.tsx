import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import useFormSubmission from '@/hooks/useFormSubmission'

vi.mock('@/lib/env', () => ({ API_URL: 'http://api.test', WEB3FORMS_ACCESS_KEY: 'test-key' }))

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
)

const sentBody = (fetchMock: ReturnType<typeof vi.fn>) => JSON.parse(String(fetchMock.mock.calls[0][1]?.body))

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useFormSubmission', () => {
  it('sends the contact form to Web3Forms with every field', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true, message: 'ok' }), { status: 200 })
    )
    const { result } = renderHook(() => useFormSubmission(), { wrapper })

    await act(() => result.current.mutateAsync({
      name: 'Maria', lastName: 'Silva', email: 'maria@email.com', phone: '21987654321', decisaoPorCristo: true, religiousDataConsent: true, location: 'Niterói', marketingOptIn: false,
    }))

    expect(String(fetchMock.mock.calls[0][0])).toBe('https://api.web3forms.com/submit')
    expect(sentBody(fetchMock as unknown as ReturnType<typeof vi.fn>)).toEqual({
      access_key: 'test-key',
      subject: 'Novo contato - Maria Silva',
      from_name: 'ApologetIA',
      name: 'Maria Silva',
      email: 'maria@email.com',
      telefone: '(21) 98765-4321',
      decisao_por_cristo: 'Sim',
      maior_de_18_e_autoriza_uso: 'Sim',
      localizacao: 'Niterói',
      message: 'Novo contato recebido através do site ApologetIA:\n\nNome: Maria Silva\nEmail: maria@email.com\nTelefone: (21) 98765-4321\nDecisão por Cristo: Sim\nMaior de 18 anos e autoriza o uso da informação religiosa: Sim\nLocalização: Niterói',
    })
  })

  it('marks a missing phone, location and no decision', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true, message: 'ok' }), { status: 200 })
    )
    const { result } = renderHook(() => useFormSubmission(), { wrapper })

    await act(() => result.current.mutateAsync({
      name: 'João', lastName: 'Souza', email: 'joao@email.com', phone: '', decisaoPorCristo: false, religiousDataConsent: false, location: '', marketingOptIn: false,
    }))

    const body = sentBody(fetchMock as unknown as ReturnType<typeof vi.fn>)
    expect(body.telefone).toBe('Não informado')
    expect(body.decisao_por_cristo).toBe('Não')
    // Nothing religious was sent, so there is no consent to report.
    expect(body).not.toHaveProperty('maior_de_18_e_autoriza_uso')
    expect(body.localizacao).toBe('Não informada')
    expect(body.message).toBe('Novo contato recebido através do site ApologetIA:\n\nNome: João Souza\nEmail: joao@email.com\nDecisão por Cristo: Não')
  })

  it('rejects when Web3Forms reports a failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: false, message: 'Limite excedido' }), { status: 429 })
    )
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { result } = renderHook(() => useFormSubmission(), { wrapper })

    await expect(act(() => result.current.mutateAsync({
      name: 'Maria', lastName: 'Silva', email: 'maria@email.com', phone: '', decisaoPorCristo: false, religiousDataConsent: false, location: null, marketingOptIn: false,
    }))).rejects.toThrow('Limite excedido')
  })

  describe('backend copy (POST /forms/submit-form)', () => {
    const form = {
      name: 'Maria', lastName: 'Silva', email: 'maria@email.com', phone: '', decisaoPorCristo: false, religiousDataConsent: false, location: null, marketingOptIn: true,
    }
    const ok = () => new Response(JSON.stringify({ success: true, message: 'ok' }), { status: 200 })

    it('is sent after Web3Forms succeeds, carrying the explicit opt-in', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(ok()))
      const { result } = renderHook(() => useFormSubmission(), { wrapper })

      await act(() => result.current.mutateAsync(form))

      expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual([
        'https://api.web3forms.com/submit',
        'http://api.test/forms/submit-form',
      ])
      expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject({ email: 'maria@email.com', marketingOptIn: true })
    })

    it('is not sent when Web3Forms fails', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ success: false, message: 'Chave inválida' }), { status: 200 })
      )
      vi.spyOn(console, 'error').mockImplementation(() => {})
      const { result } = renderHook(() => useFormSubmission(), { wrapper })

      await expect(act(() => result.current.mutateAsync(form))).rejects.toThrow('Chave inválida')
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it('never delays or fails the visitor: the answer is Web3Forms\' even while the backend hangs', async () => {
      vi.spyOn(globalThis, 'fetch')
        .mockImplementationOnce(() => Promise.resolve(ok()))
        .mockImplementationOnce(() => new Promise<Response>(() => {}))
      const { result } = renderHook(() => useFormSubmission(), { wrapper })

      await expect(act(() => result.current.mutateAsync(form))).resolves.toEqual({ success: true, message: 'ok' })
    })
  })
})

