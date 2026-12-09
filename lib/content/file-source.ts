import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { getFormat, getSection, getTopic } from '../taxonomy'
import type { AdsConfig, AnalyticsSnapshot, Article, Author, ContentSource, HomepageConfig, LiveCoverage, StaticPage } from './types'

/**
 * The GitHub/MDX content source: everything lives in content/ and is edited in the newsroom (Decap CMS) or directly.
 *   content/articles/<slug>.mdx   articles (YAML frontmatter + MDX body)
 *   content/authors/<slug>.json   author profiles
 *   content/homepage.json         front-page curation
 *   content/ads.json              advertising slots
 *   content/live/<slug>.mdx       live coverage (timestamped updates in the frontmatter)
 *   content/analytics.json        page views, written at build time (optional; empty = Trending and Most Read hidden)
 *   content/pages/<slug>.mdx      About, policies and other static pages
 */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : v instanceof Date ? v.toISOString() : '')
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter(Boolean) : typeof v === 'string' && v ? [v] : [])
const bool = (v: unknown) => v === true || v === 'true'
const opt = (v: unknown) => str(v) || undefined

export function parseArticle(file: string, raw: string): Article {
  const { data, content } = matter(raw)
  const slug = str(data.slug) || path.basename(file).replace(/\.mdx?$/, '')
  const words = content.split(/\s+/).filter(Boolean).length
  const research = data.research && typeof data.research === 'object' ? data.research : undefined
  return {
    slug,
    title: str(data.title),
    standfirst: str(data.standfirst),
    section: str(data.section),
    format: str(data.format) || 'news',
    topics: list(data.topics),
    authors: list(data.authors),
    editor: opt(data.editor),
    date: str(data.date),
    updated: opt(data.updated),
    image: opt(data.image),
    imageAlt: opt(data.imageAlt),
    imageCredit: opt(data.imageCredit),
    seoTitle: opt(data.seoTitle),
    seoDescription: opt(data.seoDescription),
    canonical: opt(data.canonical),
    featured: bool(data.featured),
    draft: bool(data.draft),
    sponsored: bool(data.sponsored),
    sponsor: opt(data.sponsor),
    keyFindings: list(data.keyFindings),
    sources: Array.isArray(data.sources) ? data.sources.map((s: Record<string, unknown>) => ({ title: str(s?.title), url: str(s?.url) })).filter((s: { url: string }) => s.url) : [],
    disclosures: opt(data.disclosures),
    corrections: Array.isArray(data.corrections) ? data.corrections.map((c: Record<string, unknown>) => ({ date: str(c?.date).slice(0, 10), note: str(c?.note) })).filter((c: { note: string }) => c.note) : [],
    research: research
      ? {
          abstract: opt(research.abstract),
          methodology: opt(research.methodology),
          period: opt(research.period),
          datasets: list(research.datasets),
          limitations: opt(research.limitations),
          conflicts: opt(research.conflicts),
          references: Array.isArray(research.references) ? research.references.map((s: Record<string, unknown>) => ({ title: str(s?.title), url: str(s?.url) })).filter((s: { url: string }) => s.url) : [],
          report: opt(research.report),
        }
      : undefined,
    body: content,
    readMinutes: Math.max(1, Math.round(words / 230)),
  }
}

export function parseLive(file: string, raw: string): LiveCoverage {
  const { data, content } = matter(raw)
  const updates = Array.isArray(data.updates)
    ? data.updates
        .map((u: Record<string, unknown>) => ({ time: str(u?.time), title: opt(u?.title), text: str(u?.text), author: opt(u?.author) }))
        .filter((u: { time: string; text: string }) => u.text && !Number.isNaN(Date.parse(u.time)))
        .sort((a: { time: string }, b: { time: string }) => Date.parse(b.time) - Date.parse(a.time))
    : []
  return {
    slug: str(data.slug) || path.basename(file).replace(/\.mdx?$/, ''),
    title: str(data.title),
    standfirst: str(data.standfirst),
    status: str(data.status) === 'completed' ? 'completed' : 'active',
    section: str(data.section) || 'news',
    topics: list(data.topics),
    authors: list(data.authors),
    date: str(data.date) || updates.at(-1)?.time || '',
    image: opt(data.image),
    imageAlt: opt(data.imageAlt),
    draft: bool(data.draft),
    updates,
    body: content,
  }
}

export function validateLive(items: LiveCoverage[], authorSlugs: Set<string>): string[] {
  const errors: string[] = []
  const seen = new Set<string>()
  for (const l of items) {
    const where = `live "${l.slug}"`
    if (!SLUG_RE.test(l.slug)) errors.push(`${where}: slug must be lowercase-words-with-dashes`)
    if (seen.has(l.slug)) errors.push(`${where}: slug is used twice`)
    seen.add(l.slug)
    if (!l.title) errors.push(`${where}: missing headline`)
    if (!getSection(l.section)) errors.push(`${where}: unknown section "${l.section}"`)
    if (Number.isNaN(Date.parse(l.date))) errors.push(`${where}: start date is missing or invalid`)
    for (const s of l.authors) if (!authorSlugs.has(s)) errors.push(`${where}: unknown author "${s}"`)
    if (l.image && !l.imageAlt) errors.push(`${where}: image needs alt text (imageAlt)`)
  }
  return errors
}

/** Only well-formed rows survive, so a damaged or empty analytics file simply hides Trending and Most Read. */
export function parseAnalytics(raw: unknown): AnalyticsSnapshot {
  const rows = (v: unknown) =>
    Array.isArray(v) ? v.filter((r) => r && typeof r.path === 'string' && Number.isFinite(r.views) && r.views > 0).map((r) => ({ path: r.path as string, views: r.views as number })) : []
  const d = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return { updated: typeof d.updated === 'string' ? d.updated : undefined, trending: rows(d.trending), mostRead: rows(d.mostRead) }
}

/** Problems that must stop a build, so a broken article never goes live silently. */
export function validateArticles(articles: Article[], authorSlugs: Set<string>): string[] {
  const errors: string[] = []
  const seen = new Map<string, string>()
  for (const a of articles) {
    const where = `"${a.slug}"`
    if (!SLUG_RE.test(a.slug)) errors.push(`${where}: slug must be lowercase-words-with-dashes`)
    if (seen.has(a.slug)) errors.push(`${where}: slug is used twice`)
    seen.set(a.slug, a.slug)
    if (!a.title) errors.push(`${where}: missing headline`)
    if (!getSection(a.section)) errors.push(`${where}: unknown section "${a.section}"`)
    if (!getFormat(a.format)) errors.push(`${where}: unknown format "${a.format}"`)
    if (Number.isNaN(Date.parse(a.date))) errors.push(`${where}: date is missing or invalid`)
    for (const t of a.topics) if (!getTopic(t)) errors.push(`${where}: unknown topic "${t}"`)
    if (a.authors.length === 0) errors.push(`${where}: at least one author is required`)
    for (const s of a.authors) if (!authorSlugs.has(s)) errors.push(`${where}: unknown author "${s}" (add content/authors/${s}.json)`)
    if (a.image && !a.imageAlt) errors.push(`${where}: image needs alt text (imageAlt)`)
  }
  return errors
}

const DEFAULT_HOMEPAGE: HomepageConfig = { breaking: { enabled: false }, topStories: [], editorsPicks: [] }
const DEFAULT_ADS: AdsConfig = {
  header: { mode: 'off' },
  sidebar: { mode: 'off' },
  inArticle: { mode: 'off' },
  feed: { mode: 'off' },
  footer: { mode: 'off' },
}

export function createFileSource(root = path.join(process.cwd(), 'content')): ContentSource {
  const readDir = (dir: string, ext: RegExp) =>
    fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => ext.test(f) && !f.startsWith('_')).map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')] as const) : []
  const readJson = <T>(file: string, fallback: T): T => {
    const p = path.join(root, file)
    return fs.existsSync(p) ? { ...fallback, ...JSON.parse(fs.readFileSync(p, 'utf8')) } : fallback
  }

  let articles: Article[] | undefined
  let authors: Author[] | undefined
  let live: LiveCoverage[] | undefined

  return {
    authors() {
      authors ??= readDir(path.join(root, 'authors'), /\.json$/).map(([f, raw]) => {
        const d = JSON.parse(raw)
        return {
          slug: f.replace(/\.json$/, ''),
          name: str(d.name),
          role: opt(d.role),
          bio: opt(d.bio),
          image: opt(d.image),
          expertise: list(d.expertise),
          links: Array.isArray(d.links) ? d.links.filter((l: { url?: string }) => l?.url).map((l: { label?: string; url: string }) => ({ label: str(l.label) || l.url, url: l.url })) : [],
          disclosures: opt(d.disclosures),
        }
      })
      return authors
    },
    articles() {
      if (!articles) {
        const parsed = readDir(path.join(root, 'articles'), /\.mdx?$/).map(([f, raw]) => parseArticle(f, raw))
        const errors = validateArticles(parsed, new Set(this.authors().map((a) => a.slug)))
        if (errors.length) throw new Error(`Content errors (fix these in the newsroom):\n- ${errors.join('\n- ')}`)
        articles = parsed.sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || a.title.localeCompare(b.title))
      }
      return articles
    },
    live() {
      if (!live) {
        const parsed = readDir(path.join(root, 'live'), /\.mdx?$/).map(([f, raw]) => parseLive(f, raw))
        const errors = validateLive(parsed, new Set(this.authors().map((a) => a.slug)))
        if (errors.length) throw new Error(`Content errors (fix these in the newsroom):\n- ${errors.join('\n- ')}`)
        live = parsed.sort((a, b) => Date.parse(b.updates[0]?.time ?? b.date) - Date.parse(a.updates[0]?.time ?? a.date))
      }
      return live
    },
    analytics: () => parseAnalytics(readJson('analytics.json', {})),
    homepage: () => readJson('homepage.json', DEFAULT_HOMEPAGE),
    ads: () => readJson('ads.json', DEFAULT_ADS),
    page(slug) {
      const p = path.join(root, 'pages', `${slug}.mdx`)
      if (!fs.existsSync(p)) return undefined
      const { data, content } = matter(fs.readFileSync(p, 'utf8'))
      return { slug, title: str(data.title), description: opt(data.description), updated: opt(data.updated)?.slice(0, 10), body: content } satisfies StaticPage
    },
  }
}
