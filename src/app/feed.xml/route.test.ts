import { describe, expect, it } from 'vitest'
import { GET, dynamic } from '@/app/feed.xml/route'

const parse = async () => {
  const response = GET()
  const xml = await response.text()
  return { response, xml, doc: new DOMParser().parseFromString(xml, 'application/xml') }
}

describe('/feed.xml (RSS 2.0)', () => {
  it('is a well-formed RSS feed for the site, in Brazilian Portuguese', async () => {
    const { response, doc } = await parse()

    expect(response.headers.get('content-type')).toBe('application/rss+xml; charset=utf-8')
    expect(doc.querySelector('parsererror')).toBeNull()
    expect(doc.documentElement.getAttribute('version')).toBe('2.0')
    expect(doc.querySelector('channel > title')?.textContent).toBe('Evangelismo Digital')
    expect(doc.querySelector('channel > link')?.textContent).toBe('https://www.findhope.digital')
    expect(doc.querySelector('channel > language')?.textContent).toBe('pt-BR')
  })

  it('has one item per article with its permalink, summary, author and publication date', async () => {
    const { doc } = await parse()

    const items = [...doc.querySelectorAll('item')]
    expect(items.map((item) => item.querySelector('link')?.textContent)).toEqual([
      'https://www.findhope.digital/artigo/deus-existe',
      'https://www.findhope.digital/artigo/todos-os-caminhos-levam-a-deus',
      'https://www.findhope.digital/artigo/se-deus-e-bom-por-que-existe-o-mal',
    ])
    const [first] = items
    expect(first.querySelector('title')?.textContent).toBe('Deus existe?')
    expect(first.querySelector('guid')?.textContent).toBe('https://www.findhope.digital/artigo/deus-existe')
    expect(first.querySelector('guid')?.getAttribute('isPermaLink')).toBe('true')
    expect(first.querySelector('pubDate')?.textContent).toBe('Sat, 01 Nov 2025 00:00:00 GMT')
    expect(first.getElementsByTagName('dc:creator')[0]?.textContent).toBe('Pr. Moacir Amaro')
    expect(first.querySelector('description')?.textContent).toMatch(/^Há boas razões para crer que Deus existe/)
  })

  it('is generated once, at build time', () => {
    expect(dynamic).toBe('force-static')
  })

  it('writes one element per line', async () => {
    const { xml } = await parse()

    expect(xml).toContain('    <item>\n      <title>Deus existe?</title>\n      <link>')
    expect(xml).toContain('</item>\n    <item>')
  })

  it('escapes text so a title can never break the XML', async () => {
    const { xml } = await parse()

    expect(xml).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/)
  })
})
