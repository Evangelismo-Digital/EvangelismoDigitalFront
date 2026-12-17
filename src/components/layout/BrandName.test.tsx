import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BrandName } from '@/components/layout/BrandName'

describe('BrandName', () => {
  it('reads as one word, "ApologetIA", with "IA" set apart in orange, in the wordmark font, on light backgrounds', () => {
    const { container } = render(<BrandName />)

    expect(container).toHaveTextContent(/^ApologetIA$/)
    expect(screen.getByText('IA')).toHaveClass('text-brand', 'font-wordmark', 'font-bold')
    expect(screen.getByText('IA')).not.toHaveClass('italic')
  })

  it('uses the lighter orange that keeps AA contrast on the navy footer', () => {
    render(<BrandName onNavy />)

    expect(screen.getByText('IA')).toHaveClass('text-brand-on-navy')
    expect(screen.getByText('IA')).not.toHaveClass('text-brand')
  })
})
