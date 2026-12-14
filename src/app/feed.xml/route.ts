import { BRAND_DESCRIPTION } from '@/content/brand'
import { publishedArticles } from '@/lib/publishedArticles'
import { SITE_LOCALE, SITE_NAME, SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

/** RFC 822 date, as RSS requires: `Sat, 01 Nov 2025 00:00:00 GMT`. */
const rfc822 = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`).toUTCString()

/** /feed.xml: RSS 2.0 feed of the articles, for readers and aggregators. */
export function GET() {
  const items = publishedArticles()
    .map(({ slug, frontmatter }) => {
      const url = `${SITE_URL}/artigo/${slug}`
      return [
        '    <item>',
        `      <title>${escapeXml(frontmatter.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <description>${escapeXml(frontmatter.summary ?? frontmatter.description)}</description>`,
        ...(frontmatter.author ? [`      <dc:creator>${escapeXml(frontmatter.author)}</dc:creator>`] : []),
        ...(frontmatter.datePublished ? [`      <pubDate>${rfc822(frontmatter.datePublished)}</pubDate>`] : []),
        '    </item>',
      ].join('\n')
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(BRAND_DESCRIPTION)}</description>
    <language>${SITE_LOCALE}</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
