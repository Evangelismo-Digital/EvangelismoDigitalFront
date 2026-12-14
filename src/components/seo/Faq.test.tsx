import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Faq } from '@/components/seo/Faq'

const items = [
  { question: 'Onde vejo o meu CEP?', answer: 'No site dos Correios.', link: { href: 'https://correios.example/cep', label: 'Consultar o CEP' } },
  { question: 'Como falo com a equipe?', answer: 'Pelo formulário.', link: { href: '/?section=contato', label: 'Ir para o formulário' } },
  { question: 'É gratuito?', answer: 'Sim.' },
]

describe('Faq', () => {
  it('shows every question as a heading with its answer, in its own labelled section', () => {
    render(<Faq items={items} />)

    const region = screen.getByRole('region', { name: 'Perguntas frequentes' })
    expect(within(region).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(items.map((item) => item.question))
    expect(within(region).getByText('Sim.')).toBeInTheDocument()
  })

  it('opens an external link in a new tab and keeps a site link in the same tab', () => {
    render(<Faq items={items} />)

    expect(screen.getByRole('link', { name: 'Consultar o CEP' })).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('link', { name: 'Consultar o CEP' })).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByRole('link', { name: 'Ir para o formulário' })).not.toHaveAttribute('target')
    expect(screen.getByRole('link', { name: 'Ir para o formulário' })).toHaveAttribute('href', '/?section=contato')
  })

  it('adds no landmark of its own inside a section that already is one', () => {
    render(<Faq items={items} asSection={false} />)

    expect(screen.queryByRole('region')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Perguntas frequentes' })).toBeInTheDocument()
  })
})
