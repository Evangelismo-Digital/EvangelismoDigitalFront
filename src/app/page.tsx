import type { Metadata } from 'next'
import { Lora } from 'next/font/google'
import { Suspense } from 'react'
import { FindNearestChurch } from '@/components/church/FindNearestChurch'
import { ContactSection } from '@/components/contact/ContactSection'
import { AboutSection } from '@/components/home/AboutSection'
import { ArticlesSection } from '@/components/home/ArticlesSection'
import { ConversationPreview } from '@/components/home/ConversationPreview'
import { Hero } from '@/components/home/Hero'
import { ResourcesSection } from '@/components/home/ResourcesSection'
import { Section } from '@/components/home/Section'
import { SectionScroller } from '@/components/home/SectionScroller'
import { TopicsSection } from '@/components/home/TopicsSection'
import { Faq } from '@/components/seo/Faq'
import { JsonLd } from '@/components/seo/JsonLd'
import { HOME_DESCRIPTION } from '@/content/brand'
import { HOME_FAQ } from '@/content/faq'
import { buildMetadata, type PageSeo } from '@/lib/seo'
import { homePageGraph } from '@/lib/structuredData'

const editorial = Lora({
  subsets: ['latin'],
  weight: '500',
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap',
})

const SEO: PageSeo = {
  title: 'Apologética cristã e igrejas perto de você',
  description: HOME_DESCRIPTION,
  path: '/',
  image: '/apologetia-social.png',
  imageAlt: 'ApologetIA — Apologética cristã e igrejas perto de você',
  ogType: 'website',
}

export const metadata: Metadata = {
  ...buildMetadata(SEO),
  keywords: ['apologética cristã', 'ciência e fé', 'arqueologia bíblica', 'defesa da fé cristã', 'encontrar igrejas perto de mim', 'IA conversacional cristã'],
}

export default function HomePage() {
  return (
    <div className={`${editorial.variable} [&_h2]:font-editorial [&_h2]:font-medium`}>
      <JsonLd data={homePageGraph({ name: SEO.title, description: SEO.description, faq: HOME_FAQ })} />
      {/* Reads ?section= from the URL, which the static HTML cannot know. */}
      <Suspense fallback={null}>
        <SectionScroller />
      </Suspense>
      <Hero />
      <TopicsSection />
      <ArticlesSection />
      <ResourcesSection />
      <ConversationPreview />
      <AboutSection />
      <ContactSection variant="home" />
      <Section id="perguntas-frequentes" labelledBy="faq-title">
        <div className="mx-auto max-w-3xl">
          <Faq items={HOME_FAQ} asSection={false} />
        </div>
      </Section>
      {/* The church search itself, at the end of the page; it also has its own page (/encontre-uma-igreja). */}
      <FindNearestChurch description="Informe seu CEP e e-mail e escolha se vai a pé ou por transporte. Veja as igrejas cadastradas mais próximas e como chegar até elas." />
    </div>
  )
}
