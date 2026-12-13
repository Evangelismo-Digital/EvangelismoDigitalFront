import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ReadAloudPlayer, extractReadableBlocks, isSpeechSupported, pickVoice } from '@/lib/a11y/readAloud'

const voice = (lang: string, localService: boolean, name = `${lang}-${localService}`) =>
  ({ lang, localService, name, default: false, voiceURI: name }) as SpeechSynthesisVoice

describe('extractReadableBlocks', () => {
  it('reads headings, paragraphs and list items in order, skipping forms, navigation and hidden text', () => {
    document.body.innerHTML = `
      <main>
        <nav><ul><li>Artigos</li></ul></nav>
        <h1>Título</h1>
        <p>  Primeiro   parágrafo. </p>
        <ul><li><p>Item com parágrafo</p></li><li>Item simples</li></ul>
        <form><label>CEP</label><p>Dica do formulário</p></form>
        <p aria-hidden="true">Decorativo</p>
        <div data-read-aloud="skip"><p>Aviso de cookies</p></div>
        <p hidden>Escondido</p>
        <p>   </p>
        <blockquote>Citação</blockquote>
      </main>`

    const blocks = extractReadableBlocks(document.querySelector('main')!)

    expect(blocks.map((block) => block.text)).toEqual(['Título', 'Primeiro parágrafo.', 'Item com parágrafo', 'Item simples', 'Citação'])
    expect(blocks[0].element.tagName).toBe('H1')
  })
})

describe('pickVoice', () => {
  it('prefers a local Brazilian voice, then any Brazilian voice, then any Portuguese one', () => {
    const remoteBr = voice('pt-BR', false)
    const localBr = voice('pt_BR', true)
    const localPt = voice('pt-PT', true)
    const remotePt = voice('pt-PT', false)

    expect(pickVoice([remoteBr, localBr, localPt])).toBe(localBr)
    expect(pickVoice([localPt, remoteBr])).toBe(remoteBr)
    expect(pickVoice([remotePt, localPt, voice('en-US', true)])).toBe(localPt)
    expect(pickVoice([remotePt])).toBe(remotePt)
    expect(pickVoice([voice('en-US', true)])).toBeUndefined()
    expect(pickVoice([])).toBeUndefined()
  })
})

describe('isSpeechSupported', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('needs both speechSynthesis and SpeechSynthesisUtterance', () => {
    expect(isSpeechSupported()).toBe(false)
    vi.stubGlobal('speechSynthesis', {})
    expect(isSpeechSupported()).toBe(false)
    vi.stubGlobal('SpeechSynthesisUtterance', class {})
    expect(isSpeechSupported()).toBe(true)
  })
})

class FakeUtterance {
  lang = ''
  voice: SpeechSynthesisVoice | null = null
  onstart: (() => void) | null = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(public text: string) {}
}

describe('ReadAloudPlayer', () => {
  let spoken: FakeUtterance[]
  let synth: SpeechSynthesis
  const onStatus = vi.fn()
  const onBlock = vi.fn()

  const blocks = (...texts: string[]) => texts.map((text) => ({ element: document.createElement('p'), text }))

  beforeEach(() => {
    spoken = []
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
    synth = {
      speak: vi.fn((utterance: FakeUtterance) => spoken.push(utterance)),
      cancel: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      getVoices: vi.fn(() => [voice('pt-BR', true, 'Luciana')]),
    } as unknown as SpeechSynthesis
    onStatus.mockClear()
    onBlock.mockClear()
  })

  afterEach(() => vi.unstubAllGlobals())

  it('speaks each block in Brazilian Portuguese, one after another, then goes idle', () => {
    const player = new ReadAloudPlayer(synth, { onStatus, onBlock })
    const [first, second] = blocks('Um', 'Dois')

    player.play([first, second])

    expect(onStatus).toHaveBeenLastCalledWith('speaking')
    expect(spoken.map((u) => u.text)).toEqual(['Um'])
    expect(spoken[0].lang).toBe('pt-BR')
    expect(spoken[0].voice?.name).toBe('Luciana')

    spoken[0].onstart!()
    expect(onBlock).toHaveBeenLastCalledWith(first)
    spoken[0].onend!()
    expect(spoken.map((u) => u.text)).toEqual(['Um', 'Dois'])
    spoken[1].onstart!()
    expect(onBlock).toHaveBeenLastCalledWith(second)

    spoken[1].onend!()
    expect(onBlock).toHaveBeenLastCalledWith(null)
    expect(onStatus).toHaveBeenLastCalledWith('idle')
  })

  it('pauses, resumes and stops, ignoring events from a cancelled reading', () => {
    const player = new ReadAloudPlayer(synth, { onStatus, onBlock })
    player.play(blocks('Um', 'Dois'))

    player.pause()
    expect(synth.pause).toHaveBeenCalled()
    expect(onStatus).toHaveBeenLastCalledWith('paused')
    player.resume()
    expect(synth.resume).toHaveBeenCalled()
    expect(onStatus).toHaveBeenLastCalledWith('speaking')

    player.stop()
    expect(synth.cancel).toHaveBeenCalled()
    expect(onStatus).toHaveBeenLastCalledWith('idle')
    onBlock.mockClear()
    spoken[0].onstart!()
    spoken[0].onend!()
    spoken[0].onerror!()
    expect(onBlock).not.toHaveBeenCalled()
    expect(spoken).toHaveLength(1)
  })

  it('ends the reading on a speech error instead of skipping ahead', () => {
    const player = new ReadAloudPlayer(synth, { onStatus, onBlock })
    player.play(blocks('Um', 'Dois'))

    spoken[0].onerror!()

    expect(spoken).toHaveLength(1)
    expect(onStatus).toHaveBeenLastCalledWith('idle')
  })

  it('does nothing for a page without text, and uses the default voice when there is no Portuguese one', () => {
    const player = new ReadAloudPlayer(synth, { onStatus, onBlock })
    player.play([])
    expect(synth.speak).not.toHaveBeenCalled()

    vi.mocked(synth.getVoices).mockReturnValue([voice('en-US', true)])
    player.play(blocks('Um'))
    expect(spoken[0].voice).toBeNull()
  })
})
