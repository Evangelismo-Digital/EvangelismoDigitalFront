'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { scrollBehavior } from '@/lib/a11y/preferences'
import {
  ReadAloudPlayer,
  extractReadableBlocks,
  isSpeechSupported,
  type ReadAloudStatus,
  type ReadableBlock,
} from '@/lib/a11y/readAloud'

export const READING_ATTRIBUTE = 'data-read-aloud-current'

const noop = () => () => {}

/** Reads the page's main content aloud; stops when the visitor leaves the page. */
export function useReadAloud(rootSelector = 'main') {
  // False on the server and during hydration, so the button is never in the static HTML of browsers without speech.
  const supported = useSyncExternalStore(noop, isSpeechSupported, () => false)
  const pathname = usePathname()
  const [status, setStatus] = useState<ReadAloudStatus>('idle')
  const [current, setCurrent] = useState<ReadableBlock | null>(null)
  const playerRef = useRef<ReadAloudPlayer | null>(null)

  const player = useCallback(() => {
    playerRef.current ??= new ReadAloudPlayer(window.speechSynthesis, {
      onStatus: setStatus,
      onBlock: (block) => {
        document.querySelectorAll(`[${READING_ATTRIBUTE}]`).forEach((el) => el.removeAttribute(READING_ATTRIBUTE))
        if (block) {
          block.element.setAttribute(READING_ATTRIBUTE, '')
          block.element.scrollIntoView?.({ behavior: scrollBehavior(), block: 'nearest' })
        }
        setCurrent(block)
      },
    })
    return playerRef.current
  }, [])

  const play = useCallback(() => {
    const root = document.querySelector(rootSelector)
    if (root) player().play(extractReadableBlocks(root))
  }, [player, rootSelector])

  const pause = useCallback(() => player().pause(), [player])
  const resume = useCallback(() => player().resume(), [player])
  const stop = useCallback(() => player().stop(), [player])

  // Another page is another text: stop reading on navigation and when the component goes away.
  useEffect(() => () => playerRef.current?.stop(), [pathname])

  return { supported, status, current, play, pause, resume, stop }
}
