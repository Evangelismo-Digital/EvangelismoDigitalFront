'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { Cookie } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAnalyticsConsent } from '@/lib/analytics/consentContext'

/**
 * Asks once, with "Aceitar" and "Recusar" equally easy; reopened from the footer to change the choice.
 * Never in the static HTML: the consent is `unknown` on the server and while hydrating.
 */
export function CookieConsentBanner() {
  const titleId = 'cookie-banner-title'
  const { consent, preferencesOpen, closePreferences, accept, reject } = useAnalyticsConsent()
  const bannerRef = useRef<HTMLElement>(null)

  const visible = consent === 'unset' || preferencesOpen

  // Esc closes the banner when it was reopened to change a choice (closing what is not open does nothing).
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePreferences()
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [closePreferences])

  // While open, the page keeps room for it at the bottom: nothing (a form's button, the footer)
  // ends up stuck underneath, out of reach until the visitor chooses.
  useEffect(() => {
    const banner = bannerRef.current
    if (banner === null) {
      return
    }
    const reserveRoom = () => document.body.style.setProperty('padding-bottom', `${banner.offsetHeight}px`)
    reserveRoom()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(reserveRoom)
    observer?.observe(banner)
    return () => {
      observer?.disconnect()
      document.body.style.removeProperty('padding-bottom')
    }
  }, [visible])

  if (!visible) {
    return null
  }

  // Reopened to change a choice: the buttons say which one is in force.
  const showsChoice = preferencesOpen && consent !== 'unset'

  return (
    <section
      ref={bannerRef}
      aria-labelledby={titleId}
      data-read-aloud="skip"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card shadow-[0_-8px_24px_rgb(13_43_92/0.08)]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 md:flex-row md:items-center md:gap-8">
        <div className="flex gap-3">
          <span className="mt-0.5 hidden size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand sm:flex" aria-hidden="true">
            <Cookie className="size-4" />
          </span>
          <div>
            <h2 id={titleId} className="text-base font-semibold text-foreground">
              Cookies neste site
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {'Usamos cookies próprios para entender quais páginas e artigos são lidos, e por quanto tempo, ' +
                'para melhorar o conteúdo. Eles só são ativados se você aceitar. Você pode mudar sua escolha a ' +
                'qualquer momento em “Preferências de cookies”, no rodapé. '}
              <Link href="/privacidade" className="font-medium text-primary underline underline-offset-4 hover:text-brand">
                Política de privacidade
              </Link>
            </p>
          </div>
        </div>
        {/* The same style for both: refusing is exactly as easy as accepting. */}
        <div className="grid shrink-0 grid-cols-2 gap-3 md:w-72">
          <Button aria-pressed={showsChoice ? consent === 'granted' : undefined} onClick={accept}>
            Aceitar
          </Button>
          <Button aria-pressed={showsChoice ? consent === 'denied' : undefined} onClick={() => void reject()}>
            Recusar
          </Button>
        </div>
      </div>
    </section>
  )
}
