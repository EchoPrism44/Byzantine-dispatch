const defaultOrigin = 'https://byzantine-dispatch.docheck.workers.dev'

/** A provider suffix alone cannot identify this publication. */
export function resolveSiteUrl(value?: string): string {
  const input = value?.trim()
  if (!input) return defaultOrigin
  try {
    const url = new URL(input.includes('://') ? input : `https://${input}`)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
        ['pages.dev', 'workers.dev'].includes(url.hostname.replace(/\.$/, ''))) return defaultOrigin
    return url.origin
  } catch {
    return defaultOrigin
  }
}

/** Publication-wide settings. Byzantine Dispatch is a single-brand publication at launch. */
export const SITE = {
  name: 'Byzantine Dispatch',
  shortName: 'Byzantine Dispatch',
  tagline: 'Beyond the Noise. Beneath the Surface.',
  strapline: 'The intersection of crypto, capital & ideas.',
  description:
    'An independent publication covering cryptocurrency, blockchain, digital finance and emerging technologies through original journalism, research and independent perspectives.',
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  locale: 'en_GB',
  email: 'editor@byzantinedispatch.com',
} as const

export function absoluteUrl(path: string): string {
  return `${SITE.url}${path.startsWith('/') ? path : `/${path}`}`
}
