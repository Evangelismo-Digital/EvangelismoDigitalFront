import type { Metadata } from 'next'
import Link from 'next/link'
import { FindNearestChurch } from '@/components/church/FindNearestChurch'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Faq } from '@/components/seo/Faq'
import { JsonLd } from '@/components/seo/JsonLd'
import { CHURCH_FINDER_FAQ } from '@/content/faq'
import { buildMetadata, type PageSeo } from '@/lib/seo'
import { HOME_CRUMB, pageGraph } from '@/lib/structuredData'

const SEO: PageSeo = {
  title: 'Encontre uma igreja perto de você pelo CEP',
  description:
    'Digite o seu CEP e veja as igrejas cadastradas mais próximas, a pé ou por transporte, com a distância e o caminho até cada uma pelo Google Maps.',
  path: '/encontre-uma-igreja',
}

/** The page's name in the breadcrumb trail, visible and in the BreadcrumbList. */
const BREADCRUMB = 'Encontre uma igreja'

export const metadata: Metadata = buildMetadata(SEO)

const STEPS = [
  'Digite o CEP do lugar de onde você vai sair, por exemplo a sua casa.',
  'Escolha se vai a pé ou por transporte.',
  'Veja as até cinco igrejas cadastradas mais próximas, da mais perto para a mais longe, com a distância até cada uma.',
  'Toque em "Como chegar?" para abrir o caminho no Google Maps a partir do seu CEP.',
  'Se você deixar o seu e-mail, nossa equipe de voluntários pode entrar em contato para ajudar você a conhecer a igreja.',
]

export default function FindChurchPage() {
  return (
    <>
      <JsonLd
        data={pageGraph({ path: SEO.path, name: SEO.title, description: SEO.description, breadcrumb: BREADCRUMB, faq: CHURCH_FINDER_FAQ })}
      />
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-14">
        <Breadcrumbs parents={[HOME_CRUMB]} current={BREADCRUMB} />
        <header className="mt-6 max-w-3xl">
          <p className="text-sm font-semibold tracking-wide text-brand uppercase">Comunidade</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-primary sm:text-5xl sm:leading-[1.1]">Encontre uma igreja perto de você</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Para encontrar uma igreja perto de você, digite o seu CEP e escolha se vai a pé ou por transporte. O Evangelismo Digital
            mostra as igrejas cadastradas mais próximas, com a distância e o caminho até cada uma pelo Google Maps.
          </p>
        </header>
      </div>

      <FindNearestChurch eyebrow={null} title="Buscar igrejas pelo CEP" description="Leva menos de um minuto: CEP, e-mail e, se quiser, telefone." />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <section aria-labelledby="how-it-works-title">
          <h2 id="how-it-works-title" className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Como funciona a busca
          </h2>
          <ol className="mt-8 space-y-4">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground" aria-hidden="true">
                  {index + 1}
                </span>
                <p className="pt-1 leading-relaxed text-foreground">{step}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm text-muted-foreground">
            {'Quer conversar antes de visitar uma igreja? '}
            <Link href="/?section=contato" className="font-medium text-primary underline underline-offset-4 hover:text-brand">
              Fale com a nossa equipe
            </Link>
            .
          </p>
        </section>
        <Faq items={CHURCH_FINDER_FAQ} />
      </div>
    </>
  )
}
