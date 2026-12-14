import type { OutlineEntry } from '@/lib/articleOutline'

/** "Neste artigo": links to each section heading. Only for articles with at least three sections. */
export function TableOfContents({ outline }: { outline: OutlineEntry[] }) {
  if (outline.length < 3) return null
  return (
    <nav aria-label="Neste artigo" className="mt-8 rounded-xl border bg-card p-5">
      <p className="text-sm font-semibold text-foreground" aria-hidden="true">
        Neste artigo
      </p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm marker:text-muted-foreground">
        {outline.map((entry) => (
          <li key={entry.id}>
            <a href={`#${entry.id}`} className="text-primary underline-offset-4 hover:text-brand hover:underline">
              {entry.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
