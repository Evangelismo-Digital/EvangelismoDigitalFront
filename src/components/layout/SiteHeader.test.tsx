import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SiteHeader, SiteHeaderFallback } from '@/components/layout/SiteHeader'
import { SkipLink } from '@/components/layout/SkipLink'
import { setUrl } from '@/test/nextNavigation'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

const sectionsNav = () => screen.getAllByRole('navigation', { name: 'Navegação principal' })[0]

beforeEach(() => setUrl('/'))
afterEach(() => vi.restoreAllMocks())

describe('SiteHeader', () => {
  it('links the logo and every section to the home page sections', () => {
    render(<SiteHeader />)

    expect(screen.getByRole('link', { name: 'ApologetIA, página inicial' })).toHaveAttribute('href', '/')
    expect(within(sectionsNav()).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Artigos', '/artigos'],
      ['Recursos', '/?section=recursos'],
      ['Quem somos', '/?section=quem-somos'],
      ['Contato', '/?section=contato'],
      ['Encontre uma igreja', '/encontre-uma-igreja'],
    ])
  })

  it.each([
    ['/artigos', 'Artigos'],
    ['/encontre-uma-igreja', 'Encontre uma igreja'],
    ['/?section=contato', 'Contato'],
  ])('marks the current page on %s', (url, current) => {
    setUrl(url)
    render(<SiteHeader />)

    const links = within(sectionsNav()).getAllByRole('link')
    expect(links.filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.textContent)).toEqual([current])
  })

  it('shows the logo as the name alone, at every screen width (no icon)', () => {
    render(<SiteHeader />)

    const logo = screen.getByRole('link', { name: 'ApologetIA, página inicial' })
    expect(logo.querySelector('img')).toBeNull()
    expect(logo).toHaveTextContent(/^ApologetIA$/)
    expect(logo.querySelector('.sr-only, [class*="sr-only"]')).toBeNull()
  })

  it('marks nothing on the plain home page, an article, or in the static fallback', () => {
    setUrl('/')
    const { unmount: unmountHome } = render(<SiteHeader />)
    expect(within(sectionsNav()).getAllByRole('link').some((link) => link.hasAttribute('aria-current'))).toBe(false)
    unmountHome()

    setUrl('/artigo/deus-existe')
    const { unmount } = render(<SiteHeader />)
    expect(within(sectionsNav()).getAllByRole('link').some((link) => link.hasAttribute('aria-current'))).toBe(false)
    unmount()

    render(<SiteHeaderFallback />)
    expect(within(sectionsNav()).getAllByRole('link').some((link) => link.hasAttribute('aria-current'))).toBe(false)
  })

  it('scrolls to a section of the page already open and moves focus there', async () => {
    const user = userEvent.setup()
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
    document.body.insertAdjacentHTML('beforeend', '<section id="recursos" tabindex="-1"></section>')
    render(<SiteHeader />)

    await user.click(within(sectionsNav()).getByRole('link', { name: 'Recursos' }))

    expect(scroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(document.activeElement).toBe(document.getElementById('recursos'))
    document.getElementById('recursos')!.remove()
  })

  it('on an article, takes "Contato" to the home page instead of scrolling to the article’s own contact form', async () => {
    setUrl('/artigo/deus-existe')
    const user = userEvent.setup()
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
    document.body.insertAdjacentHTML('beforeend', '<section id="contato" tabindex="-1"></section>')
    render(<SiteHeader />)

    const contato = within(sectionsNav()).getByRole('link', { name: 'Contato' })
    contato.addEventListener('click', (event) => event.preventDefault())
    await user.click(contato)

    expect(contato).toHaveAttribute('href', '/?section=contato')
    expect(scroll).not.toHaveBeenCalled()
    document.getElementById('contato')!.remove()
  })

  it('opens the mobile menu, which closes after a choice and moves focus to that section', async () => {
    const user = userEvent.setup()
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
    document.body.insertAdjacentHTML('beforeend', '<section id="contato" tabindex="-1"></section>')
    render(<SiteHeader />)

    await user.click(screen.getByRole('button', { name: 'Abrir menu de navegação' }))
    const menu = screen.getByRole('dialog', { name: 'Menu' })
    await user.click(within(menu).getByRole('link', { name: 'Contato' }))

    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
    expect(document.activeElement).toBe(document.getElementById('contato'))
    expect(scroll.mock.contexts.at(-1)).toBe(document.getElementById('contato'))
    document.getElementById('contato')!.remove()
  })

  it('returns focus to the menu button when the menu is closed without a choice', async () => {
    const user = userEvent.setup()
    render(<SiteHeader />)
    const menuButton = screen.getByRole('button', { name: 'Abrir menu de navegação' })

    await user.click(menuButton)
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
    expect(menuButton).toHaveFocus()
  })

  it('offers the accessibility preferences', () => {
    render(<SiteHeader />)

    expect(screen.getByRole('button', { name: 'Preferências de acessibilidade' })).toBeInTheDocument()
  })
})

describe('SkipLink', () => {
  it('jumps to the main content', () => {
    render(<SkipLink />)

    expect(screen.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveAttribute('href', '#conteudo')
  })
})
