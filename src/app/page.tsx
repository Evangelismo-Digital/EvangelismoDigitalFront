import type { Metadata } from 'next'
import { Suspense } from 'react'
import { FindNearestChurch } from '@/components/church/FindNearestChurch'
import { ContactSection } from '@/components/contact/ContactSection'
import { AboutSection } from '@/components/home/AboutSection'
import { ArticlesSection } from '@/components/home/ArticlesSection'
import { Hero } from '@/components/home/Hero'
import { ResourcesSection } from '@/components/home/ResourcesSection'
import { Section } from '@/components/home/Section'
import { SectionScroller } from '@/components/home/SectionScroller'
import { Faq } from '@/components/seo/Faq'
import { JsonLd } from '@/components/seo/JsonLd'
import { HOME_INTRO } from '@/content/brand'
import { HOME_FAQ } from '@/content/faq'
import { buildMetadata, type PageSeo } from '@/lib/seo'
import { homePageGraph } from '@/lib/structuredData'

const SEO: PageSeo = {
  title: 'Respostas claras sobre Deus, a Bíblia e a fé',
  description: HOME_INTRO,
  path: '/',
  image: '/seo-social-media-cover-img.webp',
  imageAlt: 'ApologetIA - Compartilhando a mensagem da esperança pela internet',
  ogType: 'website',
}

export const metadata: Metadata = buildMetadata(SEO)

export default function HomePage() {
  return (
    <>
      <JsonLd data={homePageGraph({ name: SEO.title, description: SEO.description, faq: HOME_FAQ })} />
      {/* Reads ?section= from the URL, which the static HTML cannot know. */}
      <Suspense fallback={null}>
        <SectionScroller />
      </Suspense>
      <Hero />
      <ArticlesSection />
      <ResourcesSection />
      <AboutSection />
      <ContactSection variant="home" />
      <Section id="perguntas-frequentes" labelledBy="faq-title">
        <div className="mx-auto max-w-3xl">
          <Faq items={HOME_FAQ} asSection={false} />
        </div>
      </Section>
      {/* The church search itself, at the end of the page; it also has its own page (/encontre-uma-igreja). */}
      <FindNearestChurch />
    </>
  )
}
