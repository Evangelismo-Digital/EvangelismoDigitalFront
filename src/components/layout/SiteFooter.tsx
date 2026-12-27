import { ArrowUpRight } from 'lucide-react'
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
          <p className="text-lg font-bold text-white">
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
      <div className="border-y border-white/15">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-4 py-7 sm:flex-row sm:items-center sm:gap-7 sm:px-6">
          <Image src="/faithtech-white.png" width={68} height={80} alt="FaithTech" className="h-auto w-[68px]" />
          <div>
            <p className="font-medium text-white">Este projeto é desenvolvido em parceria com a FaithTech Rio de Janeiro.</p>
            <nav aria-label="FaithTech" className="mt-1 flex flex-wrap gap-x-6">
              <a className={linkClass} href="https://www.faithtech.com.br/">
                FaithTech Brasil <ArrowUpRight className="ml-1 size-4" aria-hidden="true" />
              </a>
              <a className={linkClass} href="https://www.faithtech.com/communities/rio---niteroi">
                FaithTech Rio – Niterói <ArrowUpRight className="ml-1 size-4" aria-hidden="true" />
              </a>
            </nav>
          </div>
        </div>
      </div>
      <div>
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-on-navy-muted sm:px-6">
          {`© ${new Date().getFullYear()} ${SITE_NAME}`}
        </p>
      </div>
    </footer>
  )
}
