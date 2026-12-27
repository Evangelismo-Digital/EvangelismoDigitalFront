import { MessagesSquare, Sparkle } from 'lucide-react'
import { Section } from '@/components/home/Section'

export function ConversationPreview() {
  return (
    <Section id="ia-conversacional" labelledBy="ia-title" className="bg-card py-10 sm:py-14">
      <div className="relative isolate grid items-center gap-5 overflow-hidden rounded-2xl bg-navy-deep p-7 text-white sm:grid-cols-[1fr_28%] sm:p-12">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-on-navy/60 px-3 py-1 text-sm font-semibold text-brand-on-navy">
            <Sparkle aria-hidden="true" className="size-4" />
            Em breve
          </span>
          <h2 id="ia-title" className="mt-4 text-3xl tracking-tight sm:text-5xl">
            IA conversacional
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-on-navy">
            No futuro, traremos aqui uma IA treinada em defesa da fé cristã, ciência e fé e outras grandes questões do cristianismo.
          </p>
        </div>
        <div aria-hidden="true" className="relative -z-10 hidden size-28 place-items-center justify-self-center rounded-full border border-brand-on-navy bg-primary sm:grid">
          <MessagesSquare strokeWidth={1.25} className="size-12 text-brand-on-navy" />
          <span className="absolute -inset-8 rounded-full border border-dashed border-white/40" />
          <span className="absolute -inset-16 rounded-full border border-white/20" />
          <span className="absolute -inset-24 rounded-full border border-white/15" />
          <Sparkle className="absolute -top-7 right-0 size-5 fill-brand-on-navy text-brand-on-navy" />
        </div>
      </div>
    </Section>
  )
}
