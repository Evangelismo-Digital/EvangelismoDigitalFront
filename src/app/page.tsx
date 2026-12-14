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
import { HOME_FAQ } from '@/content/faq'
import { buildMetadata, type PageSeo } from '@/lib/seo'
import { homePageGraph } from '@/lib/structuredData'

const SEO: PageSeo = {
  title: 'Respostas sobre fé e uma igreja perto de você',
  description:
    'Artigos que respondem, com a Bíblia e a razão, às grandes perguntas sobre Deus e a fé, e uma busca por CEP para encontrar uma igreja perto de você.',
  path: '/',
  image: '/seo-social-media-cover-img.webp',
  imageAlt: 'Evangelismo Digital - Compartilhando a mensagem da esperança pela internet',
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
