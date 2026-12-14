import { describe, expect, it } from 'vitest'
import { escapeXml } from '@/lib/xml'

describe('escapeXml', () => {
  it('escapes the five XML special characters, ampersands first', () => {
    expect(escapeXml(`Fé & razão: <"Deus"> e 'o mal'`)).toBe('Fé &amp; razão: &lt;&quot;Deus&quot;&gt; e &apos;o mal&apos;')
  })
})
