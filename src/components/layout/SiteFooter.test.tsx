import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { renderWithProviders } from '@/test/render'

describe('SiteFooter', () => {
  it('credits the local partner with its logo and links to both official sites', () => {
    renderWithProviders(<SiteFooter />)

    expect(screen.getByRole('contentinfo')).toHaveTextContent('Este projeto é desenvolvido em parceria com a FaithTech Rio de Janeiro.')
    expect(screen.getByRole('img', { name: 'FaithTech' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'FaithTech Brasil' })).toHaveAttribute('href', 'https://www.faithtech.com.br/')
    expect(screen.getByRole('link', { name: 'FaithTech Rio – Niterói' })).toHaveAttribute('href', 'https://www.faithtech.com/communities/rio---niteroi')
  })

  it('opens with the name alone, no icon, then the brand description', () => {
    renderWithProviders(<SiteFooter />)

    const footer = screen.getByRole('contentinfo')
    const name = footer.querySelector('p')!
    expect(name).toHaveTextContent(/^ApologetIA$/)
    expect(name.querySelector('img')).toBeNull()
    expect(footer).toHaveTextContent(/O ApologetIA é um projeto cristão/)
  })
})
