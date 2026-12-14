import { serializeJsonLd, type JsonLdGraph } from '@/lib/structuredData'

/** The page's schema.org graph, rendered into the static HTML. */
export function JsonLd({ data }: { data: JsonLdGraph }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
}
