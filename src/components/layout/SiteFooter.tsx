import Image from 'next/image'
import Link from 'next/link'
import { CookiePreferencesButton } from '@/components/consent/CookiePreferencesButton'
import { SocialIcon, type SocialNetwork } from '@/components/layout/SocialIcons'
import { NAV_ITEMS } from '@/lib/navigation'
import { BRAND_DESCRIPTION } from '@/content/brand'
import { BrandName } from '@/components/layout/BrandName'
import { SITE_NAME } from '@/lib/site'

const SOCIAL_LINKS: Array<{ network: SocialNetwork; label: string; href: string; analytics?: string }> = [
  { network: 'instagram', label: 'Instagram', href: '#' },
  { network: 'youtube', label: 'YouTube', href: '#' },
  { network: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@digitalevangelism1?lang=pt', analytics: 'social' },
]

const linkClass =
  'inline-flex min-h-11 items-center rounded-sm text-sm text-on-navy-muted underline-offset-4 transition-colors hover:text-white hover:underline pointer-fine:min-h-8'

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-navy-deep text-on-navy">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="col-span-2 max-w-sm md:col-span-1">
          <p className="flex items-center gap-2.5 text-base font-bold text-white">
            <Image src="/logo.png" alt="" width={32} height={28} className="h-7 w-auto" />
            <BrandName onNavy />
          </p>
          <p className="mt-3 text-sm leading-relaxed text-on-navy-muted">{BRAND_DESCRIPTION}</p>
          <ul className="mt-5 flex gap-2" aria-label="Redes sociais">
            {SOCIAL_LINKS.map(({ network, label, href, analytics }) => (
              <li key={network}>
                <a
                  href={href}
                  aria-label={label}
                  data-analytics={analytics}
                  className="flex size-11 items-center justify-center rounded-lg border border-white/15 text-on-navy transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
                >
                  <SocialIcon network={network} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Rodapé">
          <h2 className="text-sm font-semibold text-white">Navegação</h2>
          <ul className="mt-3 space-y-1">
            {NAV_ITEMS.map(({ id, label, href }) => (
              <li key={id}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-white">Privacidade</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <Link href="/privacidade" className={linkClass}>
                Política de privacidade
              </Link>
            </li>
            <li>
              <CookiePreferencesButton className={linkClass} />
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-on-navy-muted sm:px-6">
          {`© ${new Date().getFullYear()} ${SITE_NAME}`}
        </p>
      </div>
    </footer>
  )
}
