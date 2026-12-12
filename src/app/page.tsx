import type { Metadata } from 'next'
import { Suspense } from 'react'
import { FindNearestChurch } from '@/components/church/FindNearestChurch'
import { ContactSection } from '@/components/contact/ContactSection'
import { AboutSection } from '@/components/home/AboutSection'
import { ArticlesSection } from '@/components/home/ArticlesSection'
import { Hero } from '@/components/home/Hero'
import { ResourcesSection } from '@/components/home/ResourcesSection'
import { SectionScroller } from '@/components/home/SectionScroller'
import { JsonLd } from '@/components/seo/JsonLd'
import { seoPresentationText } from '@/content/seoPresentationText'
import { buildJsonLd, buildMetadata, type PageSeo } from '@/lib/seo'

const SEO: PageSeo = {
  title: 'Razão & Fé',
  description: seoPresentationText.trim(),
  path: '/',
  image: '/seo-social-media-cover-img.webp',
  imageAlt: 'Evangelismo Digital - Compartilhando a mensagem da esperança pela internet',
  ogType: 'website',
  schemaType: 'WebPage',
}

export const metadata: Metadata = buildMetadata(SEO)

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildJsonLd(SEO)} />
      {/* Reads ?section= from the URL, which the static HTML cannot know. */}
      <Suspense fallback={null}>
        <SectionScroller />
      </Suspense>
      <Hero />
      <ArticlesSection />
      <ResourcesSection />
      <AboutSection />
      <ContactSection variant="home" />
      <FindNearestChurch />
    </>
  )
}
