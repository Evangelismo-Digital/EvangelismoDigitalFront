import { serializeJsonLd } from '@/lib/seo'

/** schema.org data for search engines, rendered into the static HTML. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
}
