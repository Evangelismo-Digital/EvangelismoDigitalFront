import { readFileSync } from 'node:fs'
import path from 'node:path'
import { slugify } from '@/lib/slugify'

export interface OutlineEntry {
  id: string
  text: string
}

/** Markdown inline marks removed, as they render (`**farol**` → `farol`). */
const plain = (markdown: string) => markdown.replace(/[*_`]/g, '').trim()

/** The article's sections (its `##` headings), read from the MDX source at build time for the table of contents. */
export function articleOutline(slug: string): OutlineEntry[] {
  const source = readFileSync(path.join(process.cwd(), 'src', 'content', 'articles', `${slug}.mdx`), 'utf8')
  return [...source.matchAll(/^## (.+)$/gm)].map(([, heading]) => {
    const text = plain(heading)
    return { id: slugify(text), text }
  })
}
