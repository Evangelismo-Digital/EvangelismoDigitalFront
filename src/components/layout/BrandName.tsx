import { cn } from '@/lib/utils'

/**
 * The wordmark: "Apologet" in the surrounding sans and colour, "IA" in an orange italic serif (Instrument Serif), so it
 * stands out and the capital I does not read as an l. On the navy footer the orange is the lighter `brand-on-navy`,
 * to keep AA contrast. The serif is slightly larger: at the same size it looks smaller than DM Sans.
 */
export function BrandName({ onNavy = false }: { onNavy?: boolean }) {
  return (
    <span>
      Apologet<span className={cn('font-wordmark pr-[0.08em] text-[1.2em] leading-none font-normal italic', onNavy ? 'text-brand-on-navy' : 'text-brand')}>IA</span>
    </span>
  )
}
