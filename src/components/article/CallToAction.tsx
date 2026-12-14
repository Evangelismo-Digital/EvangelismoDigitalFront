import { HeartHandshake } from 'lucide-react'

/** The text's lines become paragraphs; the indentation of the template literal is dropped. */
export const toParagraphs = (content: string) =>
  content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

/** The invitation that closes an article. */
export function CallToAction({ title, content }: { title: string; content: string }) {
  return (
    <section aria-labelledby="call-to-action-title" className="border-y bg-brand-soft">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-card text-brand shadow-card" aria-hidden="true">
          <HeartHandshake className="size-6" />
        </span>
        <h2 id="call-to-action-title" className="mt-5 text-center text-3xl font-bold tracking-tight text-brand-strong sm:text-4xl">
          {title}
        </h2>
        <div className="mt-8 space-y-4 text-lg leading-relaxed text-foreground">
          {toParagraphs(content).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  )
}
