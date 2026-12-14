import type { MetadataRoute } from 'next'
import { MODEL_TRAINING_CRAWLERS, SEARCH_AND_ANSWER_CRAWLERS } from '@/lib/crawlers'
import { SITE_URL } from '@/lib/site'

/** The same-origin analytics proxy only accepts POST: nothing there to read. */
const NOT_CONTENT = '/analytics/'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: SEARCH_AND_ANSWER_CRAWLERS, allow: '/', disallow: NOT_CONTENT },
      { userAgent: MODEL_TRAINING_CRAWLERS, allow: '/', disallow: NOT_CONTENT },
      { userAgent: '*', allow: '/', disallow: NOT_CONTENT },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
