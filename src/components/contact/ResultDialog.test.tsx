import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ResultDialog } from '@/components/contact/ResultDialog'

afterEach(() => vi.useRealTimers())

const dialog = (open: boolean, onClose = vi.fn()) => (
  <ResultDialog open={open} onClose={onClose} tone="success" icon={<svg />} title="Formulário enviado!" description="Recebido." closeLabel="OK" />
)

describe('ResultDialog', () => {
  it('stays open until the visitor closes it: no timer (WCAG 2.2.1)', () => {
    vi.useFakeTimers()
    const onClose = vi.fn()
    render(dialog(true, onClose))

    act(() => vi.advanceTimersByTime(60_000))

    expect(screen.getByRole('dialog', { name: 'Formulário enviado!' })).toHaveAccessibleDescription('Recebido.')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes from its button, with Escape and not while closed', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { rerender } = render(dialog(true, onClose))

    await user.click(screen.getByRole('button', { name: 'OK' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)

    rerender(dialog(false, onClose))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
