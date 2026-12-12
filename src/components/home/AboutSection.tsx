import { ArrowDown } from 'lucide-react'
import { SectionLink } from '@/components/home/SectionLink'
import { Section } from '@/components/home/Section'
import { buttonVariants } from '@/components/ui/button'
import { aboutText } from '@/content/aboutText'
import { cn } from '@/lib/utils'

export function AboutSection() {
  return (
    <Section id="quem-somos" labelledBy="quem-somos-title" className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold tracking-wide text-on-navy-muted uppercase">Nossa missão</p>
        <h2 id="quem-somos-title" className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Quem somos
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-on-navy">{aboutText}</p>
        <SectionLink
          section="contato"
          className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'mt-8 border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white')}
        >
          Fale com a gente
          <ArrowDown aria-hidden="true" />
        </SectionLink>
      </div>
    </Section>
  )
}
