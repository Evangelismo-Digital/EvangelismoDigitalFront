import { ArrowUpRight, BookOpenText, MessageCircleQuestion } from 'lucide-react'
import type { ComponentType } from 'react'
import { Section, SectionHeader } from '@/components/home/Section'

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
    tag: 'Inteligência artificial',
    description:
      'Uma inteligência artificial de apologética: faça suas perguntas sobre fé, dúvidas e objeções e receba respostas fundamentadas na Bíblia e na razão.',
    Icon: MessageCircleQuestion,
  },
  {
    title: 'Reasonable Faith',
    domain: 'pt.reasonablefaith.org',
    url: 'https://pt.reasonablefaith.org/artigos/',
    tag: 'Artigos em português',
    description:
      'Acervo de artigos sobre a existência de Deus, a ressurreição de Cristo e as grandes questões da filosofia e da fé, tudo em português.',
    Icon: BookOpenText,
  },
]

export function ResourcesSection() {
  return (
    <Section id="recursos" labelledBy="mais-recursos-title" className="border-y bg-card">
      <SectionHeader
        id="mais-recursos-title"
        eyebrow="Continue buscando"
        title="Mais recursos"
        description="Outros lugares de confiança para continuar buscando respostas."
      />
      <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {RESOURCES.map(({ title, domain, url, tag, description, Icon }) => (
          <li key={url} className="flex">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full flex-col rounded-xl border bg-background p-6 transition-colors hover:border-primary/40 hover:bg-card hover:shadow-card"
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
