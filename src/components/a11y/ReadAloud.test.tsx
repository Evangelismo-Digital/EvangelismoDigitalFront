import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ReadAloud } from '@/components/a11y/ReadAloud'
import { READING_ATTRIBUTE } from '@/hooks/useReadAloud'
import { setUrl } from '@/test/nextNavigation'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

class FakeUtterance {
  lang = ''
  voice = null
  onstart: (() => void) | null = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(public text: string) {}
}

let spoken: FakeUtterance[]
let synth: { speak: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn>; resume: ReturnType<typeof vi.fn>; getVoices: () => [] }

beforeEach(() => {
  setUrl('/')
  spoken = []
  synth = { speak: vi.fn((u: FakeUtterance) => spoken.push(u)), cancel: vi.fn(), pause: vi.fn(), resume: vi.fn(), getVoices: () => [] }
  vi.stubGlobal('speechSynthesis', synth)
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  document.body.insertAdjacentHTML('beforeend', '<main id="leitura"><h1>Título</h1><p>Texto da página.</p><form><p>Campo</p></form></main>')
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.getElementById('leitura')?.remove()
})

describe('ReadAloud', () => {
  it('is not offered where the browser cannot speak', () => {
    vi.unstubAllGlobals()

    const { container } = render(<ReadAloud />)

    expect(container).toBeEmptyDOMElement()
  })

  it('reads the main content aloud, highlighting each block, with a player to pause, continue and stop', async () => {
    const user = userEvent.setup()
    render(<ReadAloud />)

    await user.click(screen.getByRole('button', { name: 'Ouvir página' }))

    const player = screen.getByRole('region', { name: 'Leitura em voz alta' })
    expect(player).toHaveTextContent('Lendo a página')
    expect(spoken.map((u) => u.text)).toEqual(['Título'])
    act(() => spoken[0].onstart!())
    expect(document.querySelector('h1')).toHaveAttribute(READING_ATTRIBUTE)
    act(() => spoken[0].onend!())
    act(() => spoken[1].onstart!())
    expect(spoken.map((u) => u.text)).toEqual(['Título', 'Texto da página.'])
    expect(document.querySelector('h1')).not.toHaveAttribute(READING_ATTRIBUTE)

    await user.click(screen.getByRole('button', { name: /Pausar/ }))
    expect(synth.pause).toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent('Leitura pausada')
    await user.click(screen.getByRole('button', { name: /Continuar/ }))
    expect(synth.resume).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /^Parar$/ }))
    expect(synth.cancel).toHaveBeenCalled()
    expect(screen.queryByRole('region', { name: 'Leitura em voz alta' })).not.toBeInTheDocument()
    expect(document.querySelector(`[${READING_ATTRIBUTE}]`)).toBeNull()
  })

  it('stops from the header button too', async () => {
    const user = userEvent.setup()
    render(<ReadAloud />)
    await user.click(screen.getByRole('button', { name: 'Ouvir página' }))

    await user.click(screen.getByRole('button', { name: 'Parar leitura em voz alta' }))

    expect(screen.getByRole('button', { name: 'Ouvir página' })).toBeInTheDocument()
  })

  it('stops reading when the visitor goes to another page', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<ReadAloud />)
    await user.click(screen.getByRole('button', { name: 'Ouvir página' }))
    synth.cancel.mockClear()

    setUrl('/privacidade')
    rerender(<ReadAloud />)

    expect(synth.cancel).toHaveBeenCalled()
    expect(screen.queryByRole('region', { name: 'Leitura em voz alta' })).not.toBeInTheDocument()
  })

  it('does nothing on a page without main content', async () => {
    document.getElementById('leitura')!.remove()
    const user = userEvent.setup()
    render(<ReadAloud />)

    await user.click(screen.getByRole('button', { name: 'Ouvir página' }))

    expect(synth.speak).not.toHaveBeenCalled()
  })
})
