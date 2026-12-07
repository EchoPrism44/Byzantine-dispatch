/** Publication-wide settings. Byzantine Dispatch is a single-brand publication at launch. */
export const SITE = {
  name: 'Byzantine Dispatch',
  shortName: 'Byzantine Dispatch',
  tagline: 'Beyond the Noise. Beneath the Surface.',
  strapline: 'The intersection of crypto, capital & ideas.',
  description:
    'An independent publication covering cryptocurrency, blockchain, digital finance and emerging technologies through original journalism, research and independent perspectives.',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://byzantine-dispatch.pages.dev').replace(/\/$/, ''),
  locale: 'en_GB',
  email: 'editor@byzantinedispatch.com',
} as const

export function absoluteUrl(path: string): string {
  return `${SITE.url}${path.startsWith('/') ? path : `/${path}`}`
}
