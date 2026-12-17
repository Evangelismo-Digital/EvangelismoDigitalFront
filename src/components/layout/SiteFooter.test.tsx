import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { renderWithProviders } from '@/test/render'

describe('SiteFooter', () => {
  it('opens with the name alone, no icon, then the brand description', () => {
    renderWithProviders(<SiteFooter />)

    const footer = screen.getByRole('contentinfo')
    const name = footer.querySelector('p')!
    expect(name).toHaveTextContent(/^ApologetIA$/)
    expect(name.querySelector('img')).toBeNull()
    expect(footer).toHaveTextContent(/O ApologetIA é um projeto cristão/)
  })
})
