import { ArrowUpRight, BookOpenText, MessageCircleQuestion } from 'lucide-react'
import type { ComponentType } from 'react'
import { Section } from '@/components/home/Section'

interface Resource {
  title: string
  domain: string
  url: string
  tag: string
  description: string
  Icon: ComponentType<{ className?: string }>
}

export const RESOURCES: Resource[] = [
  {
    title: 'Apologist AI',
    domain: 'apologist.ai',
    url: 'https://apologist.ai/',
    tag: 'IA de terceiros',
    description:
      'Converse com a inteligência artificial do Apologist AI sobre dúvidas e objeções à fé cristã.',
    Icon: MessageCircleQuestion,
  },
  {
    title: 'Reasonable Faith',
    domain: 'pt.reasonablefaith.org',
    url: 'https://pt.reasonablefaith.org/artigos/',
    tag: 'Artigos em português',
    description:
      'Leia sobre a existência de Deus, a ressurreição de Cristo e as grandes questões da filosofia e da fé.',
    Icon: BookOpenText,
  },
]

export function ResourcesSection() {
  return (
    <Section id="recursos" labelledBy="mais-recursos-title" className="border-y bg-[#fdfaf4] py-12 sm:py-14">
      <h2 id="mais-recursos-title" className="text-4xl tracking-tight text-primary sm:text-5xl">
        Recursos externos
      </h2>
      <p className="mt-3 leading-relaxed text-muted-foreground">Uma seleção da nossa equipe para você continuar estudando em outros sites.</p>
      <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {RESOURCES.map(({ title, domain, url, tag, description, Icon }) => (
          <li key={url} className="flex">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full flex-col rounded-xl border bg-card p-6 transition-colors hover:border-primary/40 hover:shadow-card"
            >
              <span className="flex items-start justify-between gap-4">
                <span className="flex size-11 items-center justify-center rounded-lg bg-brand-soft text-brand" aria-hidden="true">
                  <Icon className="size-5" />
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">{tag}</span>
              </span>
              <h3 className="mt-5 text-xl font-semibold text-primary">{title}</h3>
              <span className="text-sm text-muted-foreground">{domain}</span>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                Acessar recurso
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                <span className="sr-only">(abre em uma nova aba)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}
