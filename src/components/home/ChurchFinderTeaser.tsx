import { Search } from 'lucide-react'
import Link from 'next/link'
import ChurchRouteIllustration from '@/components/church/ChurchRouteIllustration'
import { Section, SectionHeader } from '@/components/home/Section'
import { buttonVariants } from '@/components/ui/button'

/** The home page's door to the church finder, which has its own page (/encontre-uma-igreja). */
export function ChurchFinderTeaser() {
  return (
    <Section id="encontre-uma-igreja" labelledBy="find-church-teaser-title" className="border-t bg-card">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <SectionHeader
            id="find-church-teaser-title"
            eyebrow="Comunidade"
            title="Encontre uma igreja perto de você"
            description="Digite o seu CEP, escolha se vai a pé ou por transporte e veja as igrejas cadastradas mais próximas, com o caminho até cada uma pelo Google Maps. Nossa equipe de voluntários pode ajudar você a conhecer uma delas."
          />
          <Link href="/encontre-uma-igreja" className={`${buttonVariants({ size: 'lg' })} mt-8`}>
            <Search aria-hidden="true" />
            Buscar igrejas pelo CEP
          </Link>
        </div>
        <ChurchRouteIllustration className="mx-auto hidden w-full max-w-sm lg:block" />
      </div>
    </Section>
  )
}
