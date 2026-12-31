import path from 'node:path'
import createMDX from '@next/mdx'
import type { NextConfig } from 'next'
import { permanentRedirects } from './src/lib/redirects'

const nextConfig: NextConfig = {
  // Public values, inlined into the client bundle under the names the project already uses
  // (Next would otherwise only expose NEXT_PUBLIC_* variables). ANALYTICS_* stay server-only.
  env: {
    CONFIG_API_URL: process.env.CONFIG_API_URL ?? '',
    CONFIG_WEB3FORMS_ACCESS_KEY: process.env.CONFIG_WEB3FORMS_ACCESS_KEY ?? '',
    CONFIG_WEB3FORMS_CONTACT_FORM_ENABLED: process.env.CONFIG_WEB3FORMS_CONTACT_FORM_ENABLED ?? 'false',
  },
  // E2E builds go to their own folder (fake backend URLs are inlined at build time), never over `.next`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  async redirects() {
    return permanentRedirects()
  },
  turbopack: {
    root: path.resolve(import.meta.dirname),
  },
}

// Articles are MDX with YAML frontmatter, exported as `frontmatter`. Plugins go by name so Turbopack can load them.
const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-frontmatter', ['remark-mdx-frontmatter', { name: 'frontmatter' }]],
  },
})

export default withMDX(nextConfig)
