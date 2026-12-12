import Image from 'next/image'
import { ContactForm } from '@/components/contact/ContactForm'
import { Section, SectionHeader } from '@/components/home/Section'

const VARIANTS = {
  home: {
    title: 'Gostaria de entrar em contato conosco?',
    description: 'Envie uma mensagem para a nossa equipe. Teremos prazer em conversar com você e responder suas dúvidas.',
    image: { src: '/sent_message.webp', width: 537, height: 520 },
  },
  article: {
    title: 'Quer saber mais? Entre em contato hoje!',
    description: 'Fale com a nossa equipe para tirar dúvidas ou pedir oração. Estamos prontos para ajudar.',
    image: { src: '/sent_message_article.webp', width: 464, height: 441 },
  },
} as const

/** The contact form in its card, as the home page's "Contato" section or at the end of an article. */
export function ContactSection({ variant }: { variant: keyof typeof VARIANTS }) {
  const { title, description, image } = VARIANTS[variant]
  const headingId = variant === 'home' ? 'form-contato-heading' : 'form-contato-article-heading'

  return (
    <Section id="contato" labelledBy={headingId}>
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
        <div className="lg:sticky lg:top-[calc(var(--header-height)+2rem)]">
          <SectionHeader id={headingId} eyebrow="Fale conosco" title={title} description={description} />
          <Image
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            sizes="(min-width: 1024px) 360px, 0px"
            className="mt-10 hidden w-full max-w-sm select-none lg:block"
            draggable={false}
          />
        </div>
        <div className="rounded-2xl border bg-card p-4 shadow-card sm:p-8">
          <ContactForm />
        </div>
      </div>
    </Section>
  )
}
