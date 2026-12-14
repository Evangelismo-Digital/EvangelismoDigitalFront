/** The home page's article cards, newest first in display order; `id` is the article's slug. */
export interface ArticleSummary {
  id: string
  title: string
  imgpath?: string
  pre: string
}

export const articlesIndex: ArticleSummary[] = [
  {
    id: 'deusExiste',
    title: 'Deus existe?',
    imgpath: 'deus-existe.webp',
    pre: 'A razão pode nos levar a Deus?',
  },
  {
    id: 'caminhos',
    title: 'Todos os Caminhos levam a Deus?',
    imgpath: 'caminhos.webp',
    pre: 'Nem todos os caminhos levam aonde você pensa...',
  },
  {
    id: 'oMal',
    title: 'Se Deus é bom, por que existe o mal?',
    imgpath: 'o-mal.webp',
    pre: 'Uma resposta para a dor e o sofrimento no mundo',
  },
]
