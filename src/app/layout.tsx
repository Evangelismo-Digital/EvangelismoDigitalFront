import type { Metadata, Viewport } from 'next'
import { Atkinson_Hyperlegible, DM_Sans, Sora } from 'next/font/google'
import { Suspense, type ReactNode } from 'react'
import { CookieConsentBanner } from '@/components/consent/CookieConsentBanner'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader, SiteHeaderFallback } from '@/components/layout/SiteHeader'
import { NavigationProgress } from '@/components/navigation/NavigationProgress'
import { MAIN_CONTENT_ID, SkipLink } from '@/components/layout/SkipLink'
import { A11Y_BOOT_SCRIPT } from '@/lib/a11y/preferences'
import { FEED_LINK } from '@/lib/seo'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { Providers } from './providers'
import './globals.css'

const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  // The real italic (the "Apologet" of the wordmark, <em> in articles) instead of a slanted upright.
  style: ['normal', 'italic'],
  variable: '--font-dm-sans',
  display: 'swap',
})

/** "Fonte mais legível" (accessibility preferences): declared here, downloaded only when switched on. */
const readable = Atkinson_Hyperlegible({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '700'],
  variable: '--font-readable',
  display: 'swap',
  preload: false,
})

/** The "IA" of the ApologetIA wordmark (BrandName): a geometric sans set into the DM Sans name. In the header, so preloaded. */
const wordmark = Sora({
  subsets: ['latin'],
  weight: '700',
  variable: '--font-sora',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description:
    "Somos um projeto de evangelismo digital que busca responder, com respeito e clareza, perguntas sobre fé e questões existenciais. Nosso objetivo é apresentar a mensagem de Jesus de forma acolhedora e convidativa, ajudando pessoas a encontrarem esperança e sentido n'Ele.",
  authors: [{ name: SITE_NAME }],
  icons: { icon: '/FaithTech%20Logo%20Image%20Cross%20-%20Orange.webp' },
  alternates: { types: FEED_LINK },
}

export const viewport: Viewport = {
  themeColor: '#0d2b5c',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The accessibility boot script sets data-a11y-* on <html> before React hydrates.
    <html lang="pt-BR" suppressHydrationWarning className={`${dmSans.variable} ${readable.variable} ${wordmark.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <SkipLink />
          <Suspense fallback={<SiteHeaderFallback />}>
            <SiteHeader />
          </Suspense>
          <Suspense>
            <NavigationProgress />
          </Suspense>
          <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 pt-(--header-height) focus:outline-none">
            {children}
          </main>
          <SiteFooter />
          <CookieConsentBanner />
        </Providers>
      </body>
    </html>
  )
}
