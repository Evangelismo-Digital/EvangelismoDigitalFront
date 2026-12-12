declare module '*.mdx' {
  import type { MDXProps } from 'mdx/types'

  /** YAML frontmatter, exported by remark-mdx-frontmatter; validated in src/lib/articles.ts. */
  export const frontmatter: Record<string, unknown>
  export default function MDXContent(props: MDXProps): React.JSX.Element
}
