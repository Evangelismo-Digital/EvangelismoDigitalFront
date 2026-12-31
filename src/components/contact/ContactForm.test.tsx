import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ContactForm as FormContato } from '@/components/contact/ContactForm'
import { track } from '@/lib/analytics/analytics'

vi.mock('@/lib/env', () => ({
  API_URL: 'http://api.test',
  WEB3FORMS_ACCESS_KEY: 'test-key',
  WEB3FORMS_CONTACT_FORM_ENABLED: false,
}))
vi.mock('@/lib/analytics/analytics', () => ({ track: vi.fn() }))

const formEvents = () => vi.mocked(track).mock.calls.map(([event]) => event)

const renderForm = () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FormContato />
    </QueryClientProvider>
  )
  return userEvent.setup()
}

const fillAndSend = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/Nome:/), 'Maria')
  await user.type(screen.getByLabelText(/Sobrenome:/), 'Silva')
  await user.type(screen.getByLabelText(/Email:/), 'maria@email.com')
  await user.click(screen.getByRole('button', { name: /Enviar/ }))
}

beforeEach(() => {
  window.history.replaceState(null, '', '/artigo/oMal')
})

afterEach(() => {
  vi.mocked(track).mockClear()
  vi.restoreAllMocks()
  window.history.replaceState(null, '', '/')
})

describe('FormContato analytics (only reaches the backend with consent)', () => {
  it('records the start once, on the first keystroke, and a successful send, never the fields', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ success: true, message: 'ok' }), { status: 200 }))
    const user = renderForm()

    await fillAndSend(user)

    const dialog = await screen.findByRole('dialog', { name: 'Formulário enviado!' })
    expect(dialog).toHaveTextContent('Seus dados foram recebidos com sucesso.')
    expect(dialog).toHaveTextContent('Maria Silva')
    await waitFor(() => expect(formEvents()).toHaveLength(2))
    expect(formEvents()).toEqual([
      { eventType: 'form_start', path: '/artigo/oMal', payload: { form: 'contato-artigo' } },
      { eventType: 'form_submit', path: '/artigo/oMal', payload: { form: 'contato-artigo', result: 'success' } },
    ])
    expect(JSON.stringify(formEvents())).not.toMatch(/Maria|Silva|maria@/)
  })

  it('counts a new filling-in after a successful send as a new start', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ success: true, message: 'ok' }), { status: 200 }))
    const user = renderForm()
    await fillAndSend(user)
    await waitFor(() => expect(formEvents()).toHaveLength(2))
    await user.keyboard('{Escape}')

    await user.type(screen.getByLabelText(/Nome:/), 'J')

    expect(formEvents().map((e) => e.eventType)).toEqual(['form_start', 'form_submit', 'form_start'])
  })

  it('records a failed send as an error, and does not count a retry as a new start', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ message: 'falhou' }), { status: 400 }))
    const user = renderForm()

    await fillAndSend(user)
    await waitFor(() => expect(formEvents()).toHaveLength(2))
    // The error is a modal dialog: the visitor closes it before correcting the form.
    expect(await screen.findByRole('dialog', { name: 'Erro no envio' })).toHaveAccessibleDescription('falhou')
    await user.keyboard('{Escape}')
    await user.type(screen.getByLabelText(/Nome:/), 'x')

    expect(formEvents()).toEqual([
      { eventType: 'form_start', path: '/artigo/oMal', payload: { form: 'contato-artigo' } },
      { eventType: 'form_submit', path: '/artigo/oMal', payload: { form: 'contato-artigo', result: 'error' } },
    ])
  })

  it('shows a friendly confirmation dialog when the backend answers 409 (already submitted)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Formulário já existe' }), { status: 409 }),
    )
    const user = renderForm()

    await fillAndSend(user)

    expect(await screen.findByRole('dialog', { name: 'Contato já recebido!' })).toHaveAccessibleDescription(
      'Já recebemos seu contato com este e-mail! Nossa equipe entrará em contato em breve.',
    )
  })
})

describe('FormContato phone (optional)', () => {
  const sentBody = (fetchMock: { mock: { calls: unknown[][] } }) =>
    JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))

  it('starts blank, unchecked and with every error line reserved', () => {
    renderForm()

    for (const [label, field] of [[/Nome:/, 'name'], [/Sobrenome:/, 'lastname'], [/Email:/, 'email'], [/Telefone \(opcional\):/, 'phone']] as const) {
      const input = screen.getByLabelText(label)
      expect(input).toHaveValue('')
      const errorLine = document.getElementById(`form-contato-${field}-error`)
      expect(errorLine?.textContent).toBe('\u00A0')
      expect(errorLine).not.toHaveAttribute('role')
    }
    // Both the decision and the marketing opt-in start unticked.
    const boxes = screen.getAllByRole('checkbox')
    expect(boxes).toHaveLength(2)
    for (const box of boxes) expect(box).not.toBeChecked()
  })

  it('masks the phone while typing and sends it to the backend', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ sanitizedFormSubmission: {} }), { status: 201 }))
    const user = renderForm()
    const phone = screen.getByLabelText(/Telefone \(opcional\):/)

    await user.type(phone, '21987654321')
    expect(phone).toHaveValue('(21) 98765-4321')
    await fillAndSend(user)

    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(sentBody(fetchMock)).toMatchObject({ phone: '21987654321' })
  })

  it('sends without a phone', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ sanitizedFormSubmission: {} }), { status: 201 }))
    const user = renderForm()

    await fillAndSend(user)

    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(sentBody(fetchMock)).not.toHaveProperty('phone')
  })

  it('blocks an invalid phone with a message', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
    const user = renderForm()

    await user.type(screen.getByLabelText(/Telefone \(opcional\):/), '2198765')
    await fillAndSend(user)

    expect(await screen.findByText('Digite um telefone válido com DDD.')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('FormContato fields and accessibility', () => {
  it('renders decorative icons with aria-hidden inside inputs and submit button', () => {
    renderForm()
    const nameInput = screen.getByLabelText(/Nome:/)
    const lastNameInput = screen.getByLabelText(/Sobrenome:/)
    const emailInput = screen.getByLabelText(/Email:/)
    const phoneInput = screen.getByLabelText(/Telefone \(opcional\):/)
    const submitBtn = screen.getByRole('button', { name: /Enviar/ })

    for (const el of [nameInput, lastNameInput, emailInput, phoneInput, submitBtn]) {
      const svg = (el.parentElement?.querySelector('svg') || el.querySelector('svg'))!
      expect(svg).toBeInTheDocument()
      expect(svg.closest('[aria-hidden="true"]')).not.toBeNull()
    }
  })

  it('sets aria-invalid, aria-describedby and role="alert" when validation fails', async () => {
    const user = renderForm()
    const nameInput = screen.getByLabelText(/Nome:/)
    const lastNameInput = screen.getByLabelText(/Sobrenome:/)
    const emailInput = screen.getByLabelText(/Email:/)
    const phoneInput = screen.getByLabelText(/Telefone \(opcional\):/)

    expect(nameInput).not.toHaveAttribute('aria-invalid')
    expect(nameInput).not.toHaveAttribute('aria-describedby')
    expect(lastNameInput).not.toHaveAttribute('aria-invalid')
    expect(lastNameInput).not.toHaveAttribute('aria-describedby')
    expect(emailInput).not.toHaveAttribute('aria-invalid')
    expect(emailInput).not.toHaveAttribute('aria-describedby')
    expect(phoneInput).not.toHaveAttribute('aria-invalid')
    expect(phoneInput).not.toHaveAttribute('aria-describedby')

    await user.click(screen.getByRole('button', { name: /Enviar/ }))

    const nameError = await screen.findByText('Digite um nome.')
    const lastNameError = await screen.findByText('Digite um sobrenome.')
    const emailError = await screen.findByText('Digite um email.')

    expect(nameInput).toHaveAttribute('aria-invalid', 'true')
    expect(nameInput).toHaveAttribute('aria-describedby', 'form-contato-name-error')
    expect(nameError).toHaveAttribute('role', 'alert')
    expect(nameError).toHaveAttribute('id', 'form-contato-name-error')

    expect(lastNameInput).toHaveAttribute('aria-invalid', 'true')
    expect(lastNameInput).toHaveAttribute('aria-describedby', 'form-contato-lastname-error')
    expect(lastNameError).toHaveAttribute('role', 'alert')
    expect(lastNameError).toHaveAttribute('id', 'form-contato-lastname-error')

    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
    expect(emailInput).toHaveAttribute('aria-describedby', 'form-contato-email-error')
    expect(emailError).toHaveAttribute('role', 'alert')
    expect(emailError).toHaveAttribute('id', 'form-contato-email-error')

    await user.type(phoneInput, '219')
    await user.tab()
    const phoneError = await screen.findByText('Digite um telefone válido com DDD.')
    expect(phoneInput).toHaveAttribute('aria-invalid', 'true')
    expect(phoneInput).toHaveAttribute('aria-describedby', 'form-contato-phone-error')
    expect(phoneError).toHaveAttribute('role', 'alert')
    expect(phoneError).toHaveAttribute('id', 'form-contato-phone-error')
  })
})

describe('FormContato consent for the religious information (LGPD, art. 11)', () => {
  const DECISION = 'Tomou uma decisão por Jesus hoje? Clique aqui.'
  const CONSENT =
    'Sou maior de 18 anos e autorizo o ApologetIA a usar esta informação religiosa para entrar em contato comigo, conforme a LGPD.'
  const REQUIRED = 'Para enviar esta informação, confirme que você é maior de 18 anos e autoriza o uso. Se preferir, desmarque a opção acima.'
  const ok = () => Promise.resolve(new Response(JSON.stringify({ success: true, message: 'ok' }), { status: 200 }))
  const bodies = (fetchMock: { mock: { calls: unknown[][] } }) =>
    fetchMock.mock.calls.map(([, init]) => JSON.parse(String((init as RequestInit).body)) as Record<string, unknown>)

  it('asks for it only once the decision box is ticked, unticked by default', async () => {
    const user = renderForm()
    expect(screen.queryByRole('checkbox', { name: CONSENT })).not.toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: DECISION }))

    const box = screen.getByRole('checkbox', { name: CONSENT })
    expect(box).not.toBeChecked()
    expect(box).toHaveAttribute('aria-required', 'true')
    expect(box).not.toHaveAttribute('aria-invalid')
    expect(box).not.toHaveAttribute('aria-describedby')
    expect(screen.queryByText(REQUIRED)).not.toBeInTheDocument()
  })

  it('sends nothing while the decision is ticked without the consent, and says why', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(ok)
    const user = renderForm()
    await user.click(screen.getByRole('checkbox', { name: DECISION }))

    await fillAndSend(user)

    const error = await screen.findByText(REQUIRED)
    expect(error).toHaveAttribute('role', 'alert')
    const box = screen.getByRole('checkbox', { name: CONSENT })
    expect(box).toHaveAttribute('aria-invalid', 'true')
    expect(box).toHaveAccessibleDescription(REQUIRED)
    expect(box).toHaveFocus()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('says so together with the other mistakes, not after they are fixed', async () => {
    const user = renderForm()
    await user.click(screen.getByRole('checkbox', { name: DECISION }))

    await user.click(screen.getByRole('button', { name: /Enviar/ }))

    expect(await screen.findByText(REQUIRED)).toBeInTheDocument()
    expect(screen.getByText('Digite um nome.')).toBeInTheDocument()
  })

  it('sends the decision and the consent to the backend when both are ticked', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(ok)
    const user = renderForm()
    await user.click(screen.getByRole('checkbox', { name: DECISION }))
    await user.click(screen.getByRole('checkbox', { name: CONSENT }))

    await fillAndSend(user)

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(bodies(fetchMock)[0]).toMatchObject({ decisaoPorCristo: true, religiousDataConsent: true })
  })

  it('never sends a consent for a decision that was unticked, and asks again if it is ticked back', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(ok)
    const user = renderForm()
    const decision = screen.getByRole('checkbox', { name: DECISION })
    await user.click(decision)
    await user.click(screen.getByRole('checkbox', { name: CONSENT }))
    await user.click(decision)
    await user.click(decision)
    expect(screen.getByRole('checkbox', { name: CONSENT })).not.toBeChecked()
    await user.click(decision)

    await fillAndSend(user)

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(bodies(fetchMock)[0]).toMatchObject({ decisaoPorCristo: false })
    expect(bodies(fetchMock)[0]).not.toHaveProperty('religiousDataConsent')
  })

  it('goes away with the decision after a successful send', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(ok)
    const user = renderForm()
    await user.click(screen.getByRole('checkbox', { name: DECISION }))
    await user.click(screen.getByRole('checkbox', { name: CONSENT }))

    await fillAndSend(user)

    await screen.findByRole('dialog', { name: 'Formulário enviado!' })
    expect(screen.getByRole('checkbox', { name: DECISION, hidden: true })).not.toBeChecked()
    expect(screen.queryByRole('checkbox', { name: CONSENT, hidden: true })).not.toBeInTheDocument()
  })
})

describe('FormContato marketing e-mail opt-in', () => {
  const OPT_IN = 'Quero receber e-mails do ApologetIA com novidades e conteúdos. Posso cancelar a inscrição a qualquer momento.'
  const ok = () => Promise.resolve(new Response(JSON.stringify({ success: true, message: 'ok' }), { status: 200 }))
  const backendBody = (fetchMock: { mock: { calls: unknown[][] } }) => {
    const call = fetchMock.mock.calls.find(([url]) => String(url) === 'http://api.test/forms/submit-form')
    return JSON.parse(String((call?.[1] as RequestInit).body)) as Record<string, unknown>
  }

  it('offers the opt-in with the approved copy, unticked by default', () => {
    renderForm()

    const box = screen.getByRole('checkbox', { name: OPT_IN })
    expect(box).not.toBeChecked()
  })

  it('sends the explicit opt-in to the backend only when the visitor ticks the box', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(ok)
    const user = renderForm()

    await user.click(screen.getByRole('checkbox', { name: OPT_IN }))
    await fillAndSend(user)

    await waitFor(() => expect(backendBody(fetchMock)).toMatchObject({ email: 'maria@email.com', marketingOptIn: true }))
  })

  it('sends no opt-in when the box stays unticked', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(ok)
    const user = renderForm()

    await fillAndSend(user)

    await waitFor(() => expect(backendBody(fetchMock)).not.toHaveProperty('marketingOptIn'))
  })

  it('unticks the box again after a successful send', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(ok)
    const user = renderForm()
    await user.click(screen.getByRole('checkbox', { name: OPT_IN }))

    await fillAndSend(user)

    await waitFor(() => expect(screen.getByRole('checkbox', { name: OPT_IN, hidden: true })).not.toBeChecked())
  })
})

