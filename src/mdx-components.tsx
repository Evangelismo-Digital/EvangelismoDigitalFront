import type { MDXComponents } from 'mdx/types'
import type { ReactNode } from 'react'
import { slugify } from '@/lib/slugify'

/** The text of a heading's children (strings, or `<strong>` and friends around strings). */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (node && typeof node === 'object' && 'props' in node) return textOf((node.props as { children?: ReactNode }).children)
  return ''
}

// Articles are plain Markdown, styled by the `prose` wrapper in ArticleView. Section headings get stable ids,
// so the table of contents, deep links and citations can point at a section.
const components: MDXComponents = {
  h2: ({ children, ...props }) => (
    <h2 id={slugify(textOf(children))} className="scroll-mt-(--header-height)" {...props}>
      {children}
    </h2>
  ),
}

export function useMDXComponents(): MDXComponents {
  return components
}
