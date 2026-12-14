/**
 * Read-aloud ("Ouvir página") with the browser's own speech synthesis: no service of ours is involved.
 * Reads the page's text blocks in order, skipping forms, navigation and anything hidden or marked
 * `data-read-aloud="skip"`, one utterance per block (long utterances are cut off by some browsers).
 */

const BLOCK_SELECTOR = 'h1, h2, h3, h4, h5, h6, p, li, blockquote, dt, dd, figcaption, th, td'
const SKIP_SELECTOR = 'form, nav, button, input, select, textarea, script, style, [aria-hidden="true"], [hidden], [data-read-aloud="skip"]'

export const READ_ALOUD_LANG = 'pt-BR'

export interface ReadableBlock {
  element: Element
  text: string
}

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()

/** The leaf text blocks under `root`, in reading order (a list item holding paragraphs yields the paragraphs). */
export function extractReadableBlocks(root: Element): ReadableBlock[] {
  const blocks: ReadableBlock[] = []
  for (const element of root.querySelectorAll(BLOCK_SELECTOR)) {
    if (element.closest(SKIP_SELECTOR)) continue
    if (element.querySelector(BLOCK_SELECTOR)) continue
    const text = normalize(element.textContent ?? '')
    if (text) blocks.push({ element, text })
  }
  return blocks
}

/** A Brazilian Portuguese voice, preferring one installed on the device (no text leaves it) over a network one. */
export function pickVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const lang = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase()
  const brazilian = voices.filter((voice) => lang(voice) === 'pt-br')
  const portuguese = voices.filter((voice) => lang(voice).startsWith('pt'))
  return (
    brazilian.find((voice) => voice.localService) ??
    brazilian[0] ??
    portuguese.find((voice) => voice.localService) ??
    portuguese[0]
  )
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function'
}

export type ReadAloudStatus = 'idle' | 'speaking' | 'paused'

export interface ReadAloudCallbacks {
  onStatus: (status: ReadAloudStatus) => void
  onBlock: (block: ReadableBlock | null) => void
}

/** Plays a list of blocks one after another; `stop()` (or a new `play`) cancels what is left. */
export class ReadAloudPlayer {
  private run = 0

  constructor(
    private readonly synth: SpeechSynthesis,
    private readonly callbacks: ReadAloudCallbacks,
  ) {}

  play(blocks: ReadableBlock[]): void {
    this.stop()
    if (blocks.length === 0) return
    const run = ++this.run
    const voice = pickVoice(this.synth.getVoices())

    const speak = (index: number) => {
      if (run !== this.run) return
      if (index >= blocks.length) {
        this.finish()
        return
      }
      const block = blocks[index]
      const utterance = new SpeechSynthesisUtterance(block.text)
      utterance.lang = READ_ALOUD_LANG
      if (voice) utterance.voice = voice
      utterance.onstart = () => {
        if (run === this.run) this.callbacks.onBlock(block)
      }
      utterance.onend = () => speak(index + 1)
      // An interrupted or failed block ends the reading rather than skipping ahead silently.
      utterance.onerror = () => {
        if (run === this.run) this.finish()
      }
      this.synth.speak(utterance)
    }

    this.callbacks.onStatus('speaking')
    speak(0)
  }

  pause(): void {
    this.synth.pause()
    this.callbacks.onStatus('paused')
  }

  resume(): void {
    this.synth.resume()
    this.callbacks.onStatus('speaking')
  }

  stop(): void {
    this.run++
    this.synth.cancel()
    this.callbacks.onBlock(null)
    this.callbacks.onStatus('idle')
  }

  private finish(): void {
    this.run++
    this.callbacks.onBlock(null)
    this.callbacks.onStatus('idle')
  }
}
