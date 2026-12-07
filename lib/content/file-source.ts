import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { getFormat, getSection, getTopic } from '../taxonomy'
import type { AdsConfig, Article, Author, ContentSource, HomepageConfig, StaticPage } from './types'

/**
 * The GitHub/MDX content source: everything lives in content/ and is edited in the newsroom (Decap CMS) or directly.
 *   content/articles/<slug>.mdx   articles (YAML frontmatter + MDX body)
 *   content/authors/<slug>.json   author profiles
 *   content/homepage.json         front-page curation
 *   content/ads.json              advertising slots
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
        }
      : undefined,
    body: content,
    readMinutes: Math.max(1, Math.round(words / 230)),
  }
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
  sidebar: { mode: 'house', promo: 'newsletter' },
  inArticle: { mode: 'house', promo: 'newsletter' },
  feed: { mode: 'house', promo: 'submit' },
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
