import { cn } from '@/lib/utils'

/**
 * The wordmark: "Apologet" in the surrounding DM Sans and colour, in italic, "IA" in orange Sora (a geometric sans with a
 * technology feel), so it stands out and the capital I does not read as an l. On the navy footer the orange is the
 * lighter `brand-on-navy`, to keep AA contrast.
 */
export function BrandName({ onNavy = false }: { onNavy?: boolean }) {
  return (
    <span>
      <span className="italic">Apologet</span>
      <span className={cn('font-wordmark font-bold', onNavy ? 'text-brand-on-navy' : 'text-brand')}>IA</span>
    </span>
  )
}
