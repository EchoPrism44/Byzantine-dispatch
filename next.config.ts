import type { NextConfig } from 'next'

/**
 * Static export: the whole site is pre-built to `out/` and served by Cloudflare Pages (free tier).
 * Dynamic pieces (newsroom login, newsletter signup, submissions) run as Cloudflare Pages Functions in `functions/`.
 * Redirects and headers live in `public/_redirects` and `public/_headers`.
 */
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: false,
  devIndicators: false, // no development badge, even in `next dev`
}

export default nextConfig
