/**
 * Editorial taxonomy (single source of truth). The newsroom (Decap CMS) config is generated from this file
 * by scripts/generate-cms-config.ts, so sections, formats and topics never drift apart.
 *
 * Section = the editorial home (and the URL prefix). Topic = the subject. Format = the content type.
 */
export type Section = { slug: string; name: string; description: string }
export type Format = { slug: string; name: string }
export type Topic = { slug: string; name: string; group: string }

export const SECTIONS: Section[] = [
  { slug: 'news', name: 'News', description: 'What happened: latest developments, regulation, business and security.' },
  { slug: 'markets', name: 'Markets', description: 'Market news, institutional finance, Bitcoin, Ethereum and digital assets.' },
  { slug: 'research', name: 'Research', description: 'Reports, on-chain studies and investigations, with their methodology.' },
  { slug: 'analysis', name: 'Analysis', description: 'Interpretation of markets, protocols and the industry.' },
  { slug: 'technology', name: 'Technology', description: 'Blockchain, Web3, AI, infrastructure and tokenisation.' },
  { slug: 'opinion', name: 'Opinion', description: 'Essays, interviews, commentary and guest contributions.' },
  { slug: 'learn', name: 'Explainers', description: 'Guides, fundamentals and explainers, from first steps to advanced.' },
]

export const FORMATS: Format[] = [
  { slug: 'news', name: 'News' },
  { slug: 'report', name: 'Report' },
  { slug: 'investigation', name: 'Investigation' },
  { slug: 'analysis', name: 'Analysis' },
  { slug: 'essay', name: 'Essay' },
  { slug: 'interview', name: 'Interview' },
  { slug: 'explainer', name: 'Explainer' },
  { slug: 'guide', name: 'Guide' },
]

const group = (name: string, topics: string[]): Topic[] =>
  topics.map((topic) => ({ name: topic, group: name, slug: topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }))

export const TOPICS: Topic[] = [
  ...group('Crypto', ['Bitcoin', 'Ethereum', 'Altcoins']),
  ...group('DeFi', ['DEXs', 'Lending', 'Yield', 'Protocols']),
  ...group('Digital finance', ['Stablecoins', 'RWA', 'Tokenisation', 'CBDCs']),
  ...group('Technology', ['Blockchain', 'Web3', 'AI', 'Infrastructure']),
  ...group('Institutions', ['ETFs', 'Adoption', 'Venture capital']),
  ...group('Policy', ['Regulation', 'Governance', 'Legal']),
  ...group('Security', ['Exploits', 'Audits', 'Privacy', 'Cryptography']),
]

export const getSection = (slug: string) => SECTIONS.find((section) => section.slug === slug)
export const getFormat = (slug: string) => FORMATS.find((format) => format.slug === slug)
export const getTopic = (slug: string) => TOPICS.find((topic) => topic.slug === slug)
