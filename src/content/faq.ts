import { BRAND_DESCRIPTION } from '@/content/brand'
import type { FaqEntry } from '@/lib/structuredData'

/**
 * Questions people really ask, answered directly. Each answer stands on its own (it is quoted without the
 * page around it) and only states what the site does. The same text feeds the page and its FAQPage data.
 */
export interface FaqItem extends FaqEntry {
  /** Optional link shown after the answer (never part of the answer text itself). */
  link?: { href: string; label: string }
}

export const CHURCH_FINDER_FAQ: FaqItem[] = [
  {
    question: 'Como encontrar uma igreja perto de mim?',
    answer:
      'Digite o seu CEP na busca desta página, escolha se vai a pé ou por transporte e toque em "Buscar igrejas". Aparecem as até cinco igrejas cadastradas mais próximas, da mais perto para a mais longe, com a distância até cada uma.',
  },
  {
    question: 'Não sei o meu CEP. O que faço?',
    answer: 'O CEP é o código postal de 8 números do seu endereço, como 24230-100. Você pode consultá-lo gratuitamente no site dos Correios.',
    link: { href: 'https://buscacepinter.correios.com.br/app/endereco/index.php', label: 'Consultar o CEP nos Correios (abre em nova aba)' },
  },
  {
    question: 'Como chego até a igreja?',
    answer:
      'Cada igreja da lista tem o botão "Como chegar?", que abre no Google Maps o caminho a partir do CEP que você informou, a pé ou por transporte.',
  },
  {
    question: 'Quais igrejas aparecem na busca?',
    answer: 'As igrejas cadastradas pela equipe do ApologetIA que ficam mais perto do CEP informado.',
  },
  {
    question: 'E se não houver igreja perto do meu CEP?',
    answer:
      'Se nenhuma igreja cadastrada estiver a até 10 km a pé, a busca oferece procurar por transporte. Mesmo quando nenhuma igreja é encontrada, nossa equipe recebe a sua busca e pode entrar em contato para ajudar.',
  },
  {
    question: 'Por que vocês pedem o meu e-mail?',
    answer:
      'Para que a nossa equipe de voluntários possa entrar em contato e ajudar você a conhecer uma igreja. O telefone é opcional.',
  },
  {
    question: 'O que acontece com os meus dados?',
    answer:
      'O CEP, o e-mail e o telefone vão apenas para a equipe do ApologetIA, pela nossa infraestrutura na Cloudflare, para ajudar você a encontrar uma igreja. Os detalhes estão na Política de privacidade.',
    link: { href: '/privacidade', label: 'Ler a Política de privacidade' },
  },
]

export const HOME_FAQ: FaqItem[] = [
  {
    question: 'O que é o ApologetIA?',
    // The one brand definition, word for word, wherever the site says what it is.
    answer: BRAND_DESCRIPTION,
  },
  {
    question: 'Que tipo de conteúdo vocês publicam?',
    answer:
      'Artigos curtos que respondem, com a Bíblia e a razão, a perguntas como "Deus existe?", "Todos os caminhos levam a Deus?" e "Se Deus é bom, por que o mal existe?", além de indicações de outros recursos confiáveis.',
    link: { href: '/artigos', label: 'Ver todos os artigos' },
  },
  {
    question: 'Quem escreve os artigos?',
    answer: 'Os artigos são escritos pelo Pr. Moacir Amaro e publicados pelo ApologetIA.',
  },
  {
    question: 'A IA do ApologetIA já está disponível?',
    answer:
      'Ainda não. A IA conversacional do ApologetIA chegará em breve para responder a dúvidas sobre a fé cristã. O Apologist AI, indicado nos recursos externos, é um serviço de terceiros.',
  },
  {
    question: 'Como encontro uma igreja perto de mim?',
    answer:
      'Na página "Encontre uma igreja", informe seu CEP e e-mail e escolha se vai a pé ou por transporte. Mostramos as igrejas cadastradas mais próximas e o caminho até cada uma pelo Google Maps.',
    link: { href: '/encontre-uma-igreja', label: 'Encontrar uma igreja' },
  },
  {
    question: 'É preciso pagar ou criar uma conta?',
    answer: 'Não. Os artigos e a busca de igrejas são abertos a todos, sem cadastro.',
  },
  {
    question: 'Como falo com a equipe?',
    answer: 'Pelo formulário de contato: deixe seu nome e e-mail, e nossa equipe responde. Você também pode pedir oração.',
    link: { href: '/?section=contato', label: 'Ir para o formulário de contato' },
  },
]
