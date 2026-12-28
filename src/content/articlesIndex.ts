/** The home page's article cards, newest first in display order; `id` is the article's slug. */
export interface ArticleSummary {
  id: string
  title: string
  topic?: string
  imgpath?: string
  pre: string
}

export const articlesIndex: ArticleSummary[] = [
  {
    id: 'deus-existe',
    title: 'Deus existe?',
    topic: 'Ciência e Fé',
    imgpath: 'deus-existe.webp',
    pre: 'A razão pode nos levar a Deus?',
  },
  {
    id: 'todos-os-caminhos-levam-a-deus',
    title: 'Todos os caminhos levam a Deus?',
    topic: 'Defesa da Fé',
    imgpath: 'caminhos.webp',
    pre: 'Nem todos os caminhos levam aonde você pensa...',
  },
  {
    id: 'se-deus-e-bom-por-que-existe-o-mal',
    title: 'Se Deus é bom, por que o mal existe?',
    topic: 'Grandes Questões',
    imgpath: 'o-mal.webp',
    pre: 'Uma resposta para a dor e o sofrimento no mundo',
  },
]

/** The card's image, or the shared default when an article has none. */
export const cardImageSrc = (card: Pick<ArticleSummary, 'imgpath'>) => `/${card.imgpath ?? 'default-image.webp'}`
