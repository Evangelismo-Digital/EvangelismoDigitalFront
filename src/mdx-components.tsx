import type { MDXComponents } from 'mdx/types'

// Articles are plain Markdown, styled by the `prose` wrapper in ArticleView.
const components: MDXComponents = {}

export function useMDXComponents(): MDXComponents {
  return components
}
