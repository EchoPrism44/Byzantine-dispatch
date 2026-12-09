/**
 * Content types. Pages and components depend only on these types and on the functions in lib/content/index.ts,
 * never on where content is stored, so the GitHub/MDX source can later be swapped for a database-backed CMS.
 */

export type Source = { title: string; url: string }
export type Correction = { date: string; note: string }

/** Extra fields used by Research pieces (shown in the research layout). */
export type ResearchDetails = {
  abstract?: string
  methodology?: string
  period?: string
  datasets?: string[]
  limitations?: string
  conflicts?: string
  references?: Source[]
  report?: string // downloadable report (PDF), uploaded in the newsroom
}

export type Article = {
  slug: string
  title: string
  standfirst: string
  section: string
  format: string
  topics: string[]
  authors: string[] // author slugs
  editor?: string
  date: string // ISO date or datetime (publication time; future = scheduled)
  updated?: string
  image?: string
  imageAlt?: string
  imageCredit?: string
  seoTitle?: string
  seoDescription?: string
  canonical?: string
  featured: boolean
  draft: boolean
  sponsored: boolean
  sponsor?: string
  keyFindings: string[]
  sources: Source[]
  disclosures?: string
  corrections: Correction[]
  research?: ResearchDetails
  body: string // MDX
  readMinutes: number
}

export type Author = {
  slug: string
  name: string
  role?: string
  bio?: string
  image?: string
  expertise: string[]
  links: { label: string; url: string }[]
  disclosures?: string
}

export type HomepageConfig = {
  breaking: { enabled: boolean; text?: string; link?: string }
  lead?: string
  topStories: string[]
  editorsPicks: string[]
  featuredResearch?: string
  /** In Focus: a theme the desk is following, with a topic page and chosen pieces. */
  inFocus?: { title?: string; topic?: string; articles?: string[] }
  exclusive?: string[]
  bigRead?: string
  perspectives?: string[]
  /** Weekly Briefing: the latest newsletter issue, once one has been sent. */
  weeklyBriefing?: { title?: string; date?: string; summary?: string; link?: string }
}

/** Live coverage: a story told as timestamped updates, newest first. */
export type LiveUpdate = { time: string; title?: string; text: string; author?: string }
export type LiveCoverage = {
  slug: string
  title: string
  standfirst: string
  status: 'active' | 'completed'
  section: string
  topics: string[]
  authors: string[]
  date: string // coverage start
  image?: string
  imageAlt?: string
  draft: boolean
  updates: LiveUpdate[] // newest first
  body: string // optional summary / context (MDX)
}

/** Page views from Cloudflare Web Analytics, written at build time by scripts/fetch-analytics.ts. */
export type AnalyticsSnapshot = { updated?: string; trending: { path: string; views: number }[]; mostRead: { path: string; views: number }[] }

export type AdSlotId = 'header' | 'sidebar' | 'inArticle' | 'feed' | 'footer'
export type AdSlotConfig =
  | { mode: 'off' }
  | { mode: 'house'; promo: 'newsletter' | 'submit' | 'advertise' }
  | { mode: 'sponsor'; name: string; image: string; mobileImage?: string; alt: string; link: string; start?: string; end?: string }
export type AdsConfig = Record<AdSlotId, AdSlotConfig>

export type StaticPage = { slug: string; title: string; description?: string; updated?: string; body: string }

/** What any content backend must provide. */
export interface ContentSource {
  articles(): Article[]
  authors(): Author[]
  homepage(): HomepageConfig
  ads(): AdsConfig
  live(): LiveCoverage[]
  analytics(): AnalyticsSnapshot
  page(slug: string): StaticPage | undefined
}
