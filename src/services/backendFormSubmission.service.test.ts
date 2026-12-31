import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  submitFormToBackend,
  submitFormToBackendPrimary,
  BACKEND_FORM_TIMEOUT_MS,
} from '@/services/backendFormSubmission.service'
import type { FormSubmissionData } from '@/types/FormSubmissionData'

const form: FormSubmissionData = {
  name: 'Maria',
  lastName: 'Silva',
  email: 'maria@email.com',
  phone: '21987654321',
  decisaoPorCristo: true,
  religiousDataConsent: true,
  location: null,
  marketingOptIn: true,
}

const created = () => new Response(JSON.stringify({ sanitizedFormSubmission: {} }), { status: 201 })

afterEach(() => {
  vi.restoreAllMocks()
})

describe('submitFormToBackend', () => {
  it('posts the form as JSON to the backend route, with the explicit opt-in', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(created())

    await expect(submitFormToBackend(form, 'http://api.test')).resolves.toBe(true)

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('http://api.test/forms/submit-form')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({ 'Content-Type': 'application/json', Accept: 'application/json' })
    expect(init.signal).toBeInstanceOf(AbortSignal)
    expect(JSON.parse(String(init.body))).toEqual({
      name: 'Maria',
      lastName: 'Silva',
      email: 'maria@email.com',
      phone: '21987654321',
      decisaoPorCristo: true,
      religiousDataConsent: true,
      marketingOptIn: true,
    })
  })

  it('sends no opt-in at all when the box was not ticked', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(created())

    await submitFormToBackend({ ...form, marketingOptIn: false }, 'http://api.test')

    expect(JSON.parse(String((fetchMock.mock.calls[0] as [string, RequestInit])[1].body))).not.toHaveProperty('marketingOptIn')
  })

  it('sends no religious-data consent at all when the box was not ticked', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(created())

    await submitFormToBackend({ ...form, religiousDataConsent: false }, 'http://api.test')

    expect(JSON.parse(String((fetchMock.mock.calls[0] as [string, RequestInit])[1].body))).not.toHaveProperty('religiousDataConsent')
  })

  it('omits a blank phone and location instead of sending empty strings', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(created())

    await submitFormToBackend({ ...form, phone: '', location: '' }, 'http://api.test')

    const body = JSON.parse(String((fetchMock.mock.calls[0] as [string, RequestInit])[1].body)) as Record<string, unknown>
    expect(body).not.toHaveProperty('phone')
    expect(body).not.toHaveProperty('location')
  })

  it('keeps a given location', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(created())

    await submitFormToBackend({ ...form, location: 'Niterói' }, 'http://api.test')

    expect(JSON.parse(String((fetchMock.mock.calls[0] as [string, RequestInit])[1].body))).toMatchObject({ location: 'Niterói' })
  })

  it.each(['http://api.test/', 'http://api.test//'])('trims trailing slashes from the configured URL (%s)', async (apiUrl) => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(created())

    await submitFormToBackend(form, apiUrl)

    expect(fetchMock.mock.calls[0][0]).toBe('http://api.test/forms/submit-form')
  })

  it.each([
    ['a 409 (address already submitted)', () => Promise.resolve(new Response('{}', { status: 409 }))],
    ['a 500', () => Promise.resolve(new Response('{}', { status: 500 }))],
    ['a network failure', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('never throws on %s: the visitor already got their answer from Web3Forms', async (_label, reply) => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(reply)

    await expect(submitFormToBackend(form, 'http://api.test')).resolves.toBe(false)
  })

  it('does nothing when no backend URL is configured', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')

    await expect(submitFormToBackend(form, '')).resolves.toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('gives up after its timeout', () => {
    expect(BACKEND_FORM_TIMEOUT_MS).toBe(8_000)
  })
})

describe('submitFormToBackendPrimary', () => {
  it('returns created on 201', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(created())

    await expect(submitFormToBackendPrimary(form, 'http://api.test')).resolves.toEqual({ status: 'created' })
  })

  it('returns already_submitted on 409 without throwing', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Formulário já enviado' }), { status: 409 }),
    )

    await expect(submitFormToBackendPrimary(form, 'http://api.test')).resolves.toEqual({ status: 'already_submitted' })
  })

  it('throws the default error when no backend URL is configured', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')

    await expect(submitFormToBackendPrimary(form, '')).rejects.toThrow(
      'Erro ao enviar formulário. Tente novamente mais tarde.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('throws the server error message on 400/500, falls back on invalid/blank payloads, and rejects on network errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'E-mail inválido' }), { status: 400 }),
    )
    await expect(submitFormToBackendPrimary(form, 'http://api.test')).rejects.toThrow('E-mail inválido')

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('not json', { status: 500 }))
    await expect(submitFormToBackendPrimary(form, 'http://api.test')).rejects.toThrow(
      'Erro ao enviar formulário. Tente novamente mais tarde.',
    )

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('null', { status: 500 }))
    await expect(submitFormToBackendPrimary(form, 'http://api.test')).rejects.toThrow(
      'Erro ao enviar formulário. Tente novamente mais tarde.',
    )

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 123 }), { status: 500 }),
    )
    await expect(submitFormToBackendPrimary(form, 'http://api.test')).rejects.toThrow(
      'Erro ao enviar formulário. Tente novamente mais tarde.',
    )

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ message: '   ' }), { status: 500 }),
    )
    await expect(submitFormToBackendPrimary(form, 'http://api.test')).rejects.toThrow(
      'Erro ao enviar formulário. Tente novamente mais tarde.',
    )

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(submitFormToBackendPrimary(form, 'http://api.test')).rejects.toThrow()
  })
})
