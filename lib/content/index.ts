import { visibleLink } from '../email-features'
import path from 'node:path'
import { createFileSource } from './file-source'
import type { AdSlotConfig, AdSlotId, Article, Author, ContentSource } from './types'

export type * from './types'

/**
 * The only module pages import content from. To move to a database-backed CMS later,
 * implement ContentSource for it and swap the line below.
 */
const source: ContentSource = createFileSource(process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : undefined)

/** Drafts and scheduled (future-dated) pieces show only in `next dev` or with PREVIEW_DRAFTS=1, never in a production build. */
const showUnpublished = () => process.env.NODE_ENV === 'development' || (process.env.PREVIEW_DRAFTS === '1' && process.env.WORKERS_CI !== '1')
export const isPublished = (a: Article, now = Date.now()) => !a.draft && Date.parse(a.date) <= now

export function getArticles(): Article[] {
  const all = source.articles()
  return showUnpublished() ? all : all.filter((a) => isPublished(a))
}
export const getArticle = (slug: string) => getArticles().find((a) => a.slug === slug)
export const getArticlesBySection = (section: string) => getArticles().filter((a) => a.section === section)
export const getArticlesByTopic = (topic: string) => getArticles().filter((a) => a.topics.includes(topic))
export const getArticlesByAuthor = (author: string) => getArticles().filter((a) => a.authors.includes(author))

export const getAuthors = (): Author[] => source.authors()
export const getAuthor = (slug: string) => getAuthors().find((a) => a.slug === slug)
/** Authors with at least one published piece (the public contributor directory). */
export const getPublishedAuthors = () => getAuthors().filter((a) => getArticlesByAuthor(a.slug).length > 0)

export const getPage = (slug: string) => source.page(slug)

export const articleUrl = (a: Pick<Article, 'section' | 'slug'>) => `/${a.section}/${a.slug}`

/**
 * The front page, resolved: editors' choices first (content/homepage.json), filled with the latest
 * published pieces where a slot is empty. Each story appears once in lead + Top Stories; Latest News is chronological.
 */
export function getFrontPage() {
  const config = source.homepage()
  const articles = getArticles()
  const bySlug = new Map(articles.map((a) => [a.slug, a]))
  const pick = (slugs: string[]) => slugs.map((s) => bySlug.get(s)).filter((a): a is Article => Boolean(a))

  const lead = (config.lead && bySlug.get(config.lead)) || articles.find((a) => a.featured) || articles[0]
  const used = new Set(lead ? [lead.slug] : [])
  const chosenTop = pick([...new Set(config.topStories)]).filter((a) => !used.has(a.slug))
  const topStories = [...chosenTop, ...articles.filter((a) => !used.has(a.slug) && !chosenTop.includes(a))].slice(0, 5)
  topStories.forEach((a) => used.add(a.slug))
  const editorsPicks = pick(config.editorsPicks).filter((a) => a.slug !== lead?.slug).slice(0, 4)
  // Latest News is purely chronological and independent of curation: a Top Story can appear here too
  const latest = articles.filter((a) => a.section === 'news').slice(0, 8)
  const research = (config.featuredResearch && bySlug.get(config.featuredResearch)) || articles.find((a) => a.section === 'research' && a.slug !== lead?.slug)
  return {
    breaking: config.breaking.enabled && config.breaking.text ? config.breaking : undefined,
    lead,
    topStories,
    curated: chosenTop.slice(0, 5),
    latest,
    editorsPicks,
    research,
  }
}

export function getAdSlot(id: AdSlotId, now = Date.now()): AdSlotConfig {
  const slot = source.ads()[id] ?? { mode: 'off' }
  if (slot.mode === 'house' && !visibleLink({ href: `/${slot.promo}` })) return { mode: 'off' }
  if (slot.mode === 'sponsor') {
    if ((slot.start && Date.parse(slot.start) > now) || (slot.end && Date.parse(slot.end) < now)) return { mode: 'off' }
  }
  return slot
}

export function getRelated(article: Article, limit = 3): Article[] {
  return getArticles()
    .filter((a) => a.slug !== article.slug)
    .map((a) => ({ a, score: a.topics.filter((t) => article.topics.includes(t)).length * 2 + (a.section === article.section ? 1 : 0) }))
    .filter(({ score }) => score > 0)
    .sort((x, y) => y.score - x.score || y.a.date.localeCompare(x.a.date))
    .slice(0, limit)
    .map(({ a }) => a)
}

/** "1 Dec 2026, 14:20 UTC" when the date carries a time, otherwise just the date. */
export function formatDateTime(date: string): string {
  if (date.length <= 10) return formatDate(date)
  const time = new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
  return `${formatDate(date)}, ${time} UTC`
}

export function formatDate(date: string): string {
  const d = new Date(date.length <= 10 ? `${date}T12:00:00Z` : date)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}
