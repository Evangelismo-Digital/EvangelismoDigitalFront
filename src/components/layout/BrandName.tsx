import { cn } from '@/lib/utils'

/**
 * The wordmark: "Apologet" in the surrounding text colour and "IA" in orange, so it stands out (and the capital I
 * does not read as an l). On the navy footer the orange is the lighter `brand-on-navy`, to keep AA contrast.
 */
export function BrandName({ onNavy = false }: { onNavy?: boolean }) {
  return (
    <span>
      Apologet<span className={cn('font-extrabold', onNavy ? 'text-brand-on-navy' : 'text-brand')}>IA</span>
    </span>
  )
}
