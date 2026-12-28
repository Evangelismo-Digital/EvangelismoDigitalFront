import { Atom, Landmark, MessagesSquare, ShieldCheck } from 'lucide-react'
import { Section } from '@/components/home/Section'

const topics = [
  { title: 'Ciência e Fé', question: 'O que a origem do universo nos diz sobre Deus?', Icon: Atom },
  { title: 'Arqueologia Bíblica', question: 'O que as descobertas revelam sobre o mundo da Bíblia?', Icon: Landmark },
  { title: 'Defesa da Fé', question: 'Como explicar a esperança cristã com respeito?', Icon: ShieldCheck },
  { title: 'Grandes Questões', question: 'Se Deus é bom, por que existe o sofrimento?', Icon: MessagesSquare },
]

export function TopicsSection() {
  return (
    <Section id="temas" labelledBy="temas-title" className="bg-navy-deep py-8 text-white sm:py-10">
      <h2 id="temas-title" className="sr-only">Temas da apologética cristã</h2>
      <ul className="grid gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {topics.map(({ title, question, Icon }) => (
          <li key={title} className="flex gap-4 sm:px-5 sm:even:border-l sm:even:border-white/20 lg:block lg:border-l lg:border-white/20 lg:px-7 lg:first:border-0 lg:first:pl-0 lg:last:pr-0">
            <Icon className="size-8 shrink-0 text-brand-on-navy lg:mb-4" strokeWidth={1.5} aria-hidden="true" />
            <div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-on-navy">{question}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}
