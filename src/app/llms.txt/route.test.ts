import { describe, expect, it } from 'vitest'
import { GET, dynamic } from '@/app/llms.txt/route'
import { BRAND_DESCRIPTION } from '@/content/brand'

const read = async () => {
  const response = GET()
  return { response, text: await response.text() }
}

describe('/llms.txt', () => {
  it('is plain UTF-8 text in the llms.txt format: the name, then the definition as a quote', async () => {
    const { response, text } = await read()

    expect(response.headers.get('content-type')).toBe('text/plain; charset=utf-8')
    expect(text.startsWith(`# Evangelismo Digital\n\n> ${BRAND_DESCRIPTION}\n`)).toBe(true)
  })

  it('points at the main pages and every article, with canonical URLs and what each one answers', async () => {
    const { text } = await read()

    expect(text).toContain('## Páginas principais')
    expect(text).toContain('- [Artigos](https://www.findhope.digital/artigos): ')
    expect(text).toContain('- [Encontre uma igreja](https://www.findhope.digital/encontre-uma-igreja): ')
    expect(text).toContain('## Artigos')
    expect(text).toMatch(/- \[Deus existe\?\]\(https:\/\/www\.findhope\.digital\/artigo\/deus-existe\): Há boas razões para crer que Deus existe\./)
    expect(text).toContain('https://www.findhope.digital/artigo/todos-os-caminhos-levam-a-deus')
    expect(text).toContain('https://www.findhope.digital/artigo/se-deus-e-bom-por-que-existe-o-mal')
    expect(text).toContain('Pr. Moacir Amaro')
  })

  it('lists one article per line, and is generated once, at build time', async () => {
    const { text } = await read()

    expect(text.split('\n').filter((line) => line.startsWith('- [') && line.includes('/artigo/'))).toHaveLength(3)
    expect(dynamic).toBe('force-static')
  })

  it('lists nothing that is not a public page', async () => {
    const { text } = await read()
    const urls = [...text.matchAll(/\((https?:[^)]+)\)/g)].map(([, url]) => url)

    expect(urls.length).toBeGreaterThan(5)
    for (const url of urls) {
      expect(url.startsWith('https://www.findhope.digital')).toBe(true)
      expect(url).not.toMatch(/analytics|\?|#/)
    }
  })
})
