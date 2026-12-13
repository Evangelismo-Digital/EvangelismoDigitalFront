import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SectionScroller } from '@/components/home/SectionScroller'
import { setUrl } from '@/test/nextNavigation'

vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

let scroll: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  vi.useFakeTimers()
  scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
  document.body.insertAdjacentHTML('beforeend', '<section id="contato" tabindex="-1"></section>')
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.getElementById('contato')?.remove()
})

const settle = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })
}

describe('SectionScroller', () => {
  it('scrolls ?section= into view once the page has loaded, and focuses it', async () => {
    setUrl('/?section=contato')
    render(<SectionScroller />)
    expect(scroll).not.toHaveBeenCalled()

    await settle()

    expect(scroll).toHaveBeenCalledTimes(1)
    expect(scroll.mock.contexts[0]).toBe(document.getElementById('contato'))
    expect(document.activeElement).toBe(document.getElementById('contato'))
  })

  it('waits for the page load event when the page is still loading', async () => {
    setUrl('/?section=contato')
    const readyState = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading')
    render(<SectionScroller />)

    await settle()
    expect(scroll).not.toHaveBeenCalled()

    readyState.mockReturnValue('complete')
    await act(async () => {
      window.dispatchEvent(new Event('load'))
    })
    expect(scroll).toHaveBeenCalledTimes(1)
  })

  it.each(['/', '/?section=desconhecida'])('does nothing for %s', async (url) => {
    setUrl(url)
    render(<SectionScroller />)

    await settle()

    expect(scroll).not.toHaveBeenCalled()
  })

  it.each(['wheel', 'touchmove', 'keydown'])('never pulls back a visitor who already scrolled (%s)', async (type) => {
    setUrl('/?section=contato')
    render(<SectionScroller />)

    window.dispatchEvent(new Event(type))
    await settle()

    expect(scroll).not.toHaveBeenCalled()
  })

  it('cancels a pending scroll when it unmounts', async () => {
    setUrl('/?section=contato')
    const { unmount } = render(<SectionScroller />)

    unmount()
    await settle()

    expect(scroll).not.toHaveBeenCalled()
  })
})
