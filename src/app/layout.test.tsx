import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import RootLayout, { metadata, viewport } from '@/app/layout'
import { BRAND_DESCRIPTION } from '@/content/brand'

// next/font only works inside Next's compiler; here each font is just its CSS variable class.
vi.mock('next/font/google', () => ({
  DM_Sans: ({ subsets }: Parameters<typeof import('next/font/google').DM_Sans>[0] = {}) => ({
    variable: `font-dm-sans-${subsets?.join('-')}`,
  }),
  Atkinson_Hyperlegible: () => ({ variable: 'font-readable' }),
  Sora: () => ({ variable: 'font-sora' }),
}))
vi.mock('next/navigation', async () => (await import('@/test/nextNavigation')).nextNavigationMock)

describe('RootLayout', () => {
  const html = renderToString(
    <RootLayout>
      <p>conteúdo</p>
    </RootLayout>,
  )
  const doc = new DOMParser().parseFromString(html, 'text/html')

  it('declares Brazilian Portuguese and preloads only the Latin subset for body text', () => {
    expect(doc.documentElement.getAttribute('lang')).toBe('pt-BR')
    expect(doc.documentElement.className).toBe('font-dm-sans-latin font-readable font-sora')
  })

  it('applies saved accessibility preferences in <head>, before anything is painted', () => {
    const script = doc.head.querySelector('script')
    expect(script?.textContent).toContain('ed_a11y_preferences')
  })

  it('puts the skip link first, then the header, the focusable main content and the footer', () => {
    const skip = doc.body.querySelector('a')
    expect(skip?.getAttribute('href')).toBe('#conteudo')
    expect(skip?.textContent).toBe('Pular para o conteúdo')
    expect(doc.querySelector('header')).not.toBeNull()
    const main = doc.querySelector('main#conteudo')
    expect(main?.getAttribute('tabindex')).toBe('-1')
    expect(main?.textContent).toBe('conteúdo')
    expect(doc.querySelector('footer')).not.toBeNull()
  })

  it('advertises the articles feed and repeats the brand definition in the footer', () => {
    expect(metadata.alternates?.types).toEqual({ 'application/rss+xml': [{ url: '/feed.xml', title: 'ApologetIA: artigos' }] })
    expect(doc.querySelector('footer')?.textContent).toContain(BRAND_DESCRIPTION)
  })

  it('has the site defaults for pages without their own metadata', () => {
    expect(metadata.title).toEqual({ default: 'ApologetIA', template: '%s | ApologetIA' })
    expect(String(metadata.metadataBase)).toBe('https://www.findhope.digital/')
    expect(viewport.themeColor).toBe('#0d2b5c')
  })
})
