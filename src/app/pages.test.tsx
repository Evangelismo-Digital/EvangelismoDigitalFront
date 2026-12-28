import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import NotFound, { metadata as notFoundMetadata } from '@/app/not-found'
import PrivacyPage, { metadata as privacyMetadata } from '@/app/privacidade/page'
import { renderWithProviders } from '@/test/render'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

describe('privacy page', () => {
  it('lists the cookies in a keyboard-scrollable table and documents the accessibility features', () => {
    renderWithProviders(<PrivacyPage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Política de privacidade' })).toBeInTheDocument()
    const region = screen.getByRole('region', { name: 'Cookies usados neste site' })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(within(region).getAllByRole('rowheader').map((cell) => cell.textContent)).toEqual(['ed_consent', '__Host-ed_vid', '__Host-ed_sid'])
    expect(screen.getByRole('heading', { level: 2, name: 'Acessibilidade' })).toBeInTheDocument()
    expect(screen.getByText(/Preferências de acessibilidade:/)).toBeInTheDocument()
    expect(screen.getByText(/Ouvir página:/)).toBeInTheDocument()
    expect(screen.queryByText(/Google Fonts/)).not.toBeInTheDocument()
  })

  it('reopens the cookie choice and links to the contact form', async () => {
    const { user } = renderWithProviders(<PrivacyPage />)

    expect(screen.getByRole('link', { name: 'formulário de contato' })).toHaveAttribute('href', '/?section=contato')
    await user.click(screen.getByRole('button', { name: 'Preferências de cookies' }))
    expect(screen.getByRole('button', { name: 'Preferências de cookies' })).toBeInTheDocument()
  })

  it('has the recorded metadata', () => {
    expect(privacyMetadata.title).toEqual({ absolute: 'Política de privacidade | ApologetIA' })
    expect(privacyMetadata.alternates?.canonical).toBe('https://www.findhope.digital/privacidade')
  })
})

describe('not-found page', () => {
  it('explains the page does not exist, offers a way back and is not indexed', () => {
    render(<NotFound />)

    expect(screen.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ver os artigos/ })).toHaveAttribute('href', '/artigos')
    // The way back is the page's one large (48px) button.
    expect(screen.getByRole('link', { name: /Ver os artigos/ })).toHaveClass('h-12', 'bg-primary')
    expect(screen.getByRole('link', { name: 'Ir para o início' })).toHaveAttribute('href', '/')
    expect(notFoundMetadata.title).toEqual({ absolute: 'Página não encontrada | ApologetIA' })
    expect(notFoundMetadata.robots).toEqual({ index: false, follow: true })
  })
})
