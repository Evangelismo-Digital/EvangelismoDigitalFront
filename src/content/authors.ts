/** Article authors. Frontmatter `author` must be one of these display names. */
export interface Author {
  /** As shown on the page and in the frontmatter. */
  displayName: string
  name: string
  honorificPrefix?: string
  /** Stable fragment of the author's structured-data id. */
  key: string
}

export const AUTHORS: Author[] = [{ displayName: 'Pr. Moacir Amaro', name: 'Moacir Amaro', honorificPrefix: 'Pr.', key: 'autor-moacir-amaro' }]

export const findAuthor = (displayName: string): Author | undefined => AUTHORS.find((author) => author.displayName === displayName)
