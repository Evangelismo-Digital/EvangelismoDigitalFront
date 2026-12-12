'use client'

import { Pause, Play, Square, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useReadAloud } from '@/hooks/useReadAloud'

/**
 * "Ouvir página": reads the page's main content aloud with the browser's voice, with a player bar to
 * pause, continue or stop. Not rendered where the browser has no speech synthesis.
 */
export function ReadAloud() {
  const { supported, status, play, pause, resume, stop } = useReadAloud()

  if (!supported) return null

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={status === 'idle' ? play : stop}
        aria-label={status === 'idle' ? 'Ouvir página' : 'Parar leitura em voz alta'}
        title={status === 'idle' ? 'Ouvir página' : 'Parar leitura'}
      >
        {status === 'idle' ? <Volume2 className="size-5" aria-hidden="true" /> : <Square className="size-4" aria-hidden="true" />}
      </Button>

      {status !== 'idle' && (
        <section
          aria-label="Leitura em voz alta"
          data-read-aloud="skip"
          className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-xl items-center gap-3 rounded-xl border bg-card p-3 shadow-raised sm:inset-x-6"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand" aria-hidden="true">
            <Volume2 className="size-4" />
          </span>
          <p className="min-w-0 flex-1 truncate text-sm" role="status">
            {status === 'paused' ? 'Leitura pausada' : 'Lendo a página'}
          </p>
          {status === 'speaking' ? (
            <Button variant="outline" size="sm" onClick={pause}>
              <Pause aria-hidden="true" />
              Pausar
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={resume}>
              <Play aria-hidden="true" />
              Continuar
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={stop}>
            <Square aria-hidden="true" />
            Parar
          </Button>
        </section>
      )}
    </>
  )
}
