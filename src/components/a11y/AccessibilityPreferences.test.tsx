import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { AccessibilityPreferences } from '@/components/a11y/AccessibilityPreferences'
import { A11Y_STORAGE_KEY, resetPreferencesCache } from '@/lib/a11y/preferences'

const html = () => document.documentElement

beforeEach(() => {
  localStorage.clear()
  resetPreferencesCache()
  for (const name of ['data-a11y-font-scale', 'data-a11y-contrast', 'data-a11y-reduce-motion', 'data-a11y-readable-font']) {
    html().removeAttribute(name)
  }
})

const open = async () => {
  const user = userEvent.setup()
  render(<AccessibilityPreferences />)
  await user.click(screen.getByRole('button', { name: 'Preferências de acessibilidade' }))
  return { user, dialog: screen.getByRole('dialog', { name: 'Acessibilidade' }) }
}

describe('AccessibilityPreferences', () => {
  it('opens a labelled, described dialog with the text size group', async () => {
    const { dialog } = await open()

    expect(dialog).toHaveAccessibleDescription('Ajuste a leitura do site. Suas escolhas ficam salvas neste navegador.')
    expect(within(dialog).getByRole('group', { name: 'Tamanho do texto' })).toBeInTheDocument()
    expect(within(dialog).getByRole('radio', { name: 'Padrão (100%)' })).toBeChecked()
  })

  it('changes the text size and switches each option on, with a plain-language description', async () => {
    const { user, dialog } = await open()

    await user.click(within(dialog).getByRole('radio', { name: 'Maior (130%)' }))
    expect(html()).toHaveAttribute('data-a11y-font-scale', '130')

    const contrast = within(dialog).getByRole('switch', { name: 'Alto contraste' })
    expect(contrast).toHaveAccessibleDescription('Deixa textos e bordas mais escuros e sublinha os links.')
    await user.click(contrast)
    await user.click(within(dialog).getByRole('switch', { name: 'Reduzir movimento' }))
    await user.click(within(dialog).getByRole('switch', { name: 'Fonte mais legível' }))

    expect(html()).toHaveAttribute('data-a11y-contrast', 'high')
    expect(html()).toHaveAttribute('data-a11y-reduce-motion', 'true')
    expect(html()).toHaveAttribute('data-a11y-readable-font', 'true')
    expect(JSON.parse(localStorage.getItem(A11Y_STORAGE_KEY)!)).toEqual({ fontScale: 130, highContrast: true, reduceMotion: true, readableFont: true })
  })

  it('keeps the size when the selected option is clicked again, and restores the defaults', async () => {
    const { user, dialog } = await open()
    await user.click(within(dialog).getByRole('radio', { name: 'Grande (115%)' }))
    await user.click(within(dialog).getByRole('radio', { name: 'Grande (115%)' }))
    expect(html()).toHaveAttribute('data-a11y-font-scale', '115')

    await user.click(within(dialog).getByRole('button', { name: /Restaurar padrão/ }))

    expect(html()).not.toHaveAttribute('data-a11y-font-scale')
    expect(within(dialog).getByRole('radio', { name: 'Padrão (100%)' })).toBeChecked()
  })

  it('closes with Escape and returns focus to its button', async () => {
    const { user } = await open()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Preferências de acessibilidade' })).toHaveFocus()
  })
})
