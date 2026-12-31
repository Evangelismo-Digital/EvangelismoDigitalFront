import { API_URL } from '@/lib/env'
import type { FormSubmissionData } from '@/types/FormSubmissionData'

/** The backend call is a side channel: it never holds the visitor up for long. */
export const BACKEND_FORM_TIMEOUT_MS = 8_000

export type BackendFormSubmissionResult = { status: 'created' | 'already_submitted' }

const DEFAULT_SUBMISSION_ERROR = 'Erro ao enviar formulário. Tente novamente mais tarde.'

/**
 * Sends the contact form to the backend (`POST /forms/submit-form`) alongside
 * Web3Forms. Best-effort by design: the visitor's answer comes from Web3Forms,
 * so this never throws — a 409 for an address already submitted, a backend
 * outage or a timeout all resolve to `false`.
 *
 * `marketingOptIn` is sent only as the boolean `true`, and only when the
 * visitor ticked the box; the backend treats nothing else as consent. The same
 * goes for `religiousDataConsent`, without which it drops `decisaoPorCristo`.
 */
export async function submitFormToBackend(form: FormSubmissionData, apiUrl: string | undefined = API_URL): Promise<boolean> {
  if (!apiUrl) return false

  try {
    const response = await postFormToBackend(form, apiUrl)
    return response.ok
  } catch {
    return false
  }
}

/**
 * Primary submission path when Web3Forms is muted on `ContactForm`.
 * Resolves to `{ status: 'created' }` on 2xx and `{ status: 'already_submitted' }`
 * on 409 (same email already submitted). Throws on 4xx/5xx, missing API URL, or
 * network/timeout failure so the form displays an error dialog.
 */
export async function submitFormToBackendPrimary(
  form: FormSubmissionData,
  apiUrl: string | undefined = API_URL
): Promise<BackendFormSubmissionResult> {
  if (!apiUrl) {
    throw new Error(DEFAULT_SUBMISSION_ERROR)
  }

  const response = await postFormToBackend(form, apiUrl)
  if (response.ok) return { status: 'created' }
  if (response.status === 409) return { status: 'already_submitted' }

  const body = (await response.json().catch(() => null)) as { message?: unknown } | null
  const serverMessage = typeof body?.message === 'string' && body.message.trim() ? body.message : null
  throw new Error(serverMessage ?? DEFAULT_SUBMISSION_ERROR)
}

function postFormToBackend(form: FormSubmissionData, apiUrl: string): Promise<Response> {
  return fetch(`${apiUrl.replace(/\/+$/, '')}/forms/submit-form`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(backendPayload(form)),
    signal: AbortSignal.timeout(BACKEND_FORM_TIMEOUT_MS),
  })
}

function backendPayload(form: FormSubmissionData): Record<string, unknown> {
  return {
    name: form.name,
    lastName: form.lastName,
    email: form.email,
    ...(form.phone && { phone: form.phone }),
    decisaoPorCristo: form.decisaoPorCristo,
    ...(form.religiousDataConsent && { religiousDataConsent: true }),
    ...(form.location && { location: form.location }),
    ...(form.marketingOptIn === true && { marketingOptIn: true }),
  }
}
