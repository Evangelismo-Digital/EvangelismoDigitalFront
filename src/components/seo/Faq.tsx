import Link from 'next/link'
import type { FaqItem } from '@/content/faq'

/**
 * Questions and answers, all visible (no accordion): readable without JavaScript and by any crawler.
 * The page publishes the same entries as FAQPage structured data.
 */
export function Faq({ items, headingId = 'faq-title', asSection = true }: { items: FaqItem[]; headingId?: string; asSection?: boolean }) {
  // Inside a home page Section (which already is the landmark), the FAQ renders without its own <section>.
  const Wrapper = asSection ? 'section' : 'div'
  return (
    <Wrapper aria-labelledby={asSection ? headingId : undefined}>
      <h2 id={headingId} className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
        Perguntas frequentes
      </h2>
      <dl className="mt-8 divide-y rounded-2xl border bg-card">
        {items.map(({ question, answer, link }) => (
          <div key={question} className="p-5 sm:p-6">
            <dt>
              <h3 className="text-lg font-semibold text-foreground">{question}</h3>
            </dt>
            <dd className="mt-2 leading-relaxed text-muted-foreground">
              <p>{answer}</p>
              {link && (
                <p className="mt-2">
                  {link.href.startsWith('http') ? (
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4 hover:text-brand">
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className="font-medium text-primary underline underline-offset-4 hover:text-brand">
                      {link.label}
                    </Link>
                  )}
                </p>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Wrapper>
  )
}
