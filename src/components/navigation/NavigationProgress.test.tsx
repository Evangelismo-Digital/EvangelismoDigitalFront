import { act, fireEvent, render, screen } from '@testing-library/react'
import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NavigationProgress, PendingIcon } from '@/components/navigation/NavigationProgress'
import { setUrl } from '@/test/nextNavigation'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

/** next/link handles the click itself (client navigation): the browser never follows the href. */
function SiteLink({ href, children, ...props }: { href: string; children: ReactNode; target?: string; download?: boolean }) {
  return (
    <a href={href} onClick={(event) => event.preventDefault()} {...props}>
      {children}
    </a>
  )
}

const status = () => screen.getByRole('status')
const bar = (container: HTMLElement) => container.querySelector('[data-navigation-progress]')
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

beforeEach(() => {
  vi.useFakeTimers()
  setUrl('/')
  window.history.replaceState(null, '', '/')
})

afterEach(() => {
  vi.useRealTimers()
})

describe('navigation progress', () => {
  it('shows the bar and announces "Carregando página…" 150ms after a click on a link to another page, until that page arrives', () => {
    const { container, rerender } = render(
      <>
        <NavigationProgress />
        <SiteLink href="/artigos">Artigos</SiteLink>
      </>,
    )
    expect(status()).toBeEmptyDOMElement()
    // Idle for a while first: the delay counts from the click, not from the page load.
    wait(1000)

    fireEvent.click(screen.getByRole('link', { name: 'Artigos' }))
    wait(149)
    // A page that arrives at once (prefetched) shows nothing: no flicker.
    expect(status()).toBeEmptyDOMElement()
    expect(bar(container)).toBeNull()

    wait(1)
    expect(status()).toHaveTextContent('Carregando página…')
    expect(bar(container)).toBeInTheDocument()

    setUrl('/artigos')
    rerender(
      <>
        <NavigationProgress />
        <SiteLink href="/artigos">Artigos</SiteLink>
      </>,
    )
    expect(status()).toBeEmptyDOMElement()
    expect(bar(container)).toBeNull()
  })

  it('counts a change of query string as a new page (/?section=… from another page)', () => {
    setUrl('/artigos')
    window.history.replaceState(null, '', '/artigos')
    render(
      <>
        <NavigationProgress />
        <SiteLink href="/?section=contato">Contato</SiteLink>
      </>,
    )

    fireEvent.click(screen.getByRole('link', { name: 'Contato' }))
    wait(150)

    expect(status()).toHaveTextContent('Carregando página…')
  })

  it('counts a link that explicitly opens in the same tab (target="_self")', () => {
    render(
      <>
        <NavigationProgress />
        <SiteLink href="/artigos" target="_self">
          Artigos
        </SiteLink>
      </>,
    )

    fireEvent.click(screen.getByRole('link', { name: 'Artigos' }))
    wait(150)

    expect(status()).toHaveTextContent('Carregando página…')
  })

  it('also sees clicks that a menu stops from bubbling up', () => {
    render(
      <>
        <NavigationProgress />
        <nav onClick={(event) => event.stopPropagation()}>
          <SiteLink href="/artigos">Artigos</SiteLink>
        </nav>
      </>,
    )

    fireEvent.click(screen.getByRole('link', { name: 'Artigos' }))
    wait(150)

    expect(status()).toHaveTextContent('Carregando página…')
  })

  it('keeps going when something else is clicked while the page loads', () => {
    render(
      <>
        <NavigationProgress />
        <SiteLink href="/artigos">Artigos</SiteLink>
        <button type="button">Ouvir página</button>
      </>,
    )

    fireEvent.click(screen.getByRole('link', { name: 'Artigos' }))
    wait(100)
    fireEvent.click(screen.getByRole('button', { name: 'Ouvir página' }))
    wait(50)

    expect(status()).toHaveTextContent('Carregando página…')
  })

  it('waits the full delay again after a page that arrived at once', () => {
    const page = () => (
      <>
        <NavigationProgress />
        <SiteLink href="/artigos">Artigos</SiteLink>
        <SiteLink href="/privacidade">Privacidade</SiteLink>
      </>
    )
    const { rerender } = render(page())
    fireEvent.click(screen.getByRole('link', { name: 'Artigos' }))
    wait(100)
    setUrl('/artigos')
    window.history.replaceState(null, '', '/artigos')
    rerender(page())
    wait(1000)
    expect(status()).toBeEmptyDOMElement()

    fireEvent.click(screen.getByRole('link', { name: 'Privacidade' }))
    wait(149)
    expect(status()).toBeEmptyDOMElement()
    wait(1)
    expect(status()).toHaveTextContent('Carregando página…')
  })

  it('stops listening when it goes away, and a new one starts idle', () => {
    const progress = render(<NavigationProgress />)
    render(<SiteLink href="/artigos">Artigos</SiteLink>)
    fireEvent.click(screen.getByRole('link', { name: 'Artigos' }))

    progress.unmount()
    fireEvent.click(screen.getByRole('link', { name: 'Artigos' }))
    render(<NavigationProgress />)
    wait(1000)

    expect(status()).toBeEmptyDOMElement()
  })

  it.each([
    ['opens in a new tab', <SiteLink key="tab" href="/artigos" target="_blank">Ir</SiteLink>, {}],
    ['is a download', <SiteLink key="download" href="/feed.xml" download>Ir</SiteLink>, {}],
    ['leaves the site', <SiteLink key="external" href="https://www.instagram.com/x">Ir</SiteLink>, {}],
    ['points at the current page', <SiteLink key="same" href="/">Ir</SiteLink>, {}],
    ['only jumps to an anchor on this page', <SiteLink key="hash" href="/#conteudo">Ir</SiteLink>, {}],
    ['is clicked with Ctrl', <SiteLink key="ctrl" href="/artigos">Ir</SiteLink>, { ctrlKey: true }],
    ['is clicked with ⌘', <SiteLink key="meta" href="/artigos">Ir</SiteLink>, { metaKey: true }],
    ['is clicked with Shift', <SiteLink key="shift" href="/artigos">Ir</SiteLink>, { shiftKey: true }],
    ['is clicked with Alt', <SiteLink key="alt" href="/artigos">Ir</SiteLink>, { altKey: true }],
    ['is clicked with the middle button', <SiteLink key="middle" href="/artigos">Ir</SiteLink>, { button: 1 }],
  ])('stays quiet when the link %s', (_case, link, click) => {
    const { container } = render(
      <>
        <NavigationProgress />
        {link}
      </>,
    )

    fireEvent.click(screen.getByText('Ir'), click)
    wait(1000)

    expect(status()).toBeEmptyDOMElement()
    expect(bar(container)).toBeNull()
  })

  it('stays quiet for clicks outside links', () => {
    render(
      <>
        <NavigationProgress />
        <button type="button">Abrir menu</button>
      </>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    wait(1000)

    expect(status()).toBeEmptyDOMElement()
  })

  it.each([
    ['/', 'home'],
    ['/?section=contato', 'home'],
    ['/artigos', 'artigos'],
    ['/artigo/deus-existe', 'artigo'],
    ['/encontre-uma-igreja', 'encontre-uma-igreja'],
    ['/privacidade', 'privacidade'],
  ])('covers the content with the placeholder of %s while it loads, until it arrives', (href, screenName) => {
    setUrl('/pagina-atual')
    window.history.replaceState(null, '', '/pagina-atual')
    const page = () => (
      <>
        <NavigationProgress />
        <SiteLink href={href}>Ir</SiteLink>
      </>
    )
    const { container, rerender } = render(page())
    const placeholder = () => container.querySelector('[data-loading-screen]')

    fireEvent.click(screen.getByText('Ir'))
    wait(149)
    expect(placeholder()).toBeNull()
    wait(1)
    expect(placeholder()).toHaveAttribute('data-loading-screen', screenName)

    setUrl(href)
    rerender(page())
    expect(placeholder()).toBeNull()
  })

  it('shows no placeholder for a page that has none, only the bar', () => {
    const { container } = render(
      <>
        <NavigationProgress />
        <SiteLink href="/outra-pagina">Ir</SiteLink>
      </>,
    )

    fireEvent.click(screen.getByText('Ir'))
    wait(150)

    expect(bar(container)).toBeInTheDocument()
    expect(container.querySelector('[data-loading-screen]')).toBeNull()
  })

  it('stops when the browser restores a page from its back/forward cache', () => {
    render(
      <>
        <NavigationProgress />
        <SiteLink href="/artigos">Artigos</SiteLink>
      </>,
    )
    fireEvent.click(screen.getByRole('link', { name: 'Artigos' }))
    wait(150)
    expect(status()).toHaveTextContent('Carregando página…')

    act(() => {
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
    })

    expect(status()).toBeEmptyDOMElement()
  })
})

describe('pending icon', () => {
  const links = (
    <>
      <NavigationProgress />
      <SiteLink href="/artigo/deus-existe">
        Deus existe?
        <PendingIcon href="/artigo/deus-existe">
          <ArrowRight aria-hidden="true" />
        </PendingIcon>
      </SiteLink>
      <SiteLink href="/artigos">
        Ver todos os artigos
        <PendingIcon href="/artigos">
          <ArrowRight aria-hidden="true" />
        </PendingIcon>
      </SiteLink>
      <SiteLink href="/">
        Ir para o início
        <PendingIcon href="/" />
      </SiteLink>
    </>
  )
  const spinners = (name: string) => screen.getByRole('link', { name }).querySelectorAll('[data-spinner]')
  const arrows = (name: string) => screen.getByRole('link', { name }).querySelectorAll('.lucide-arrow-right')

  it('turns only the clicked link\'s icon into a spinner, 150ms after the click', () => {
    setUrl('/encontre-uma-igreja')
    window.history.replaceState(null, '', '/encontre-uma-igreja')
    render(links)
    expect(arrows('Deus existe?')).toHaveLength(1)
    expect(spinners('Deus existe?')).toHaveLength(0)

    fireEvent.click(screen.getByRole('link', { name: 'Deus existe?' }))
    wait(149)
    expect(spinners('Deus existe?')).toHaveLength(0)
    wait(1)

    expect(spinners('Deus existe?')).toHaveLength(1)
    expect(spinners('Deus existe?')[0]).toHaveClass('animate-spin')
    expect(arrows('Deus existe?')).toHaveLength(0)
    expect(screen.getByRole('link', { name: 'Deus existe?' }).querySelector('[data-spinner]')).toHaveAttribute('aria-hidden', 'true')
    expect(spinners('Ver todos os artigos')).toHaveLength(0)
    expect(arrows('Ver todos os artigos')).toHaveLength(1)
  })

  it('adds a spinner to a link that has no icon of its own', () => {
    setUrl('/artigos')
    window.history.replaceState(null, '', '/artigos')
    render(links)
    expect(spinners('Ir para o início')).toHaveLength(0)

    fireEvent.click(screen.getByRole('link', { name: 'Ir para o início' }))
    wait(150)

    expect(spinners('Ir para o início')).toHaveLength(1)
  })
})
