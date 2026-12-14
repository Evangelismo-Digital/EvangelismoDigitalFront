import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SectionLink } from '@/components/home/SectionLink'
import { setUrl } from '@/test/nextNavigation'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

afterEach(() => {
  vi.restoreAllMocks()
  document.getElementById('contato')?.remove()
})

describe('SectionLink', () => {
  it('points at the section and scrolls to it on the home page, after its own onClick', async () => {
    setUrl('/')
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
    document.body.insertAdjacentHTML('beforeend', '<section id="contato" tabindex="-1"></section>')
    const onClick = vi.fn()
    render(<SectionLink section="contato" onClick={onClick}>Contato</SectionLink>)

    await userEvent.click(screen.getByRole('link', { name: 'Contato' }))

    expect(screen.getByRole('link', { name: 'Contato' })).toHaveAttribute('href', '/?section=contato')
    expect(onClick).toHaveBeenCalled()
    expect(scroll).toHaveBeenCalled()
  })

  it('leaves the scroll to the home page when followed from another page', async () => {
    setUrl('/privacidade')
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
    render(<SectionLink section="contato">Contato</SectionLink>)

    await userEvent.click(screen.getByRole('link', { name: 'Contato' }))

    expect(scroll).not.toHaveBeenCalled()
  })
})
