import { describe, expect, it } from 'vitest'
import { BRAND_DESCRIPTION } from '@/content/brand'
import { CHURCH_FINDER_FAQ, HOME_FAQ } from '@/content/faq'
import { HOME_SECTIONS } from '@/lib/navigation'

const PAGES = ['/artigos', '/encontre-uma-igreja', '/privacidade', ...HOME_SECTIONS.map((id) => `/?section=${id}`)]

describe.each([
  ['home', HOME_FAQ],
  ['church finder', CHURCH_FINDER_FAQ],
])('%s FAQ', (_, faq) => {
  it('asks each question once, as a question, and answers it in full sentences that stand on their own', () => {
    expect(new Set(faq.map((item) => item.question)).size).toBe(faq.length)
    for (const { question, answer } of faq) {
      expect(question).toMatch(/^\p{Lu}.{8,}\?$/u)
      expect(answer).toMatch(/^\p{Lu}.{20,}\.$/u)
    }
  })

  it('links only to pages of the site or to secure external sites, with a label that says where', () => {
    for (const { link } of faq.filter((item) => item.link)) {
      expect(link!.label).toMatch(/^\p{Lu}.{5,}/u)
      if (link!.href.startsWith('http')) expect(link!.href).toMatch(/^https:\/\/[a-z.]+\//)
      else expect(PAGES).toContain(link!.href)
    }
  })
})

describe('home FAQ', () => {
  it('opens with the brand definition, word for word', () => {
    expect(HOME_FAQ[0]).toEqual({ question: 'O que é o ApologetIA?', answer: BRAND_DESCRIPTION })
    expect(BRAND_DESCRIPTION).toBe(
      'O ApologetIA é um projeto cristão que ajuda você a explorar, com respeito e clareza, dúvidas sobre a existência de Deus, a confiabilidade da Bíblia e outras grandes questões, e a encontrar uma igreja perto de casa.',
    )
  })

  it('points to the articles, the church finder and the contact form', () => {
    expect(HOME_FAQ.flatMap((item) => (item.link ? [item.link.href] : []))).toEqual(['/artigos', '/encontre-uma-igreja', '/?section=contato'])
  })
})

describe('church finder FAQ', () => {
  it('points to the Correios CEP search and the privacy policy', () => {
    expect(CHURCH_FINDER_FAQ.flatMap((item) => (item.link ? [item.link.href] : []))).toEqual([
      'https://buscacepinter.correios.com.br/app/endereco/index.php',
      '/privacidade',
    ])
  })
})
