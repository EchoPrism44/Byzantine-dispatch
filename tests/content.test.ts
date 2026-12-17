import path from 'node:path'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { parseArticle, validateArticles } from '../lib/content/file-source'

const article = (front: string, body = 'Body text.') => `---\n${front}\n---\n${body}\n`

describe('parseArticle', () => {
  it('derives the slug from the file name and normalises fields', () => {
    const a = parseArticle(
      'my-first-piece.mdx',
      article('title: Hello\nsection: news\nauthors: vivek\ndate: 2026-11-01T09:00:00Z\nfeatured: true\ntopics: [bitcoin, defi-lending]'),
    )
    expect(a.slug).toBe('my-first-piece')
    expect(a.authors).toEqual(['vivek'])
    expect(a.format).toBe('news')
    expect(a.featured).toBe(true)
    expect(a.draft).toBe(false)
    expect(Date.parse(a.date)).toBe(Date.parse('2026-11-01T09:00:00Z'))
    expect(a.readMinutes).toBe(1)
  })

  it('prefers an explicit slug', () => {
    expect(parseArticle('file.mdx', article('title: X\nslug: custom-slug')).slug).toBe('custom-slug')
  })
})

describe('validateArticles', () => {
  const ok = (front: string) => parseArticle('ok-piece.mdx', article(`title: T\nsection: news\nformat: news\nauthors: [vivek]\ndate: 2026-11-01T09:00:00Z\n${front}`))

  it('accepts a valid article', () => {
    expect(validateArticles([ok('')], new Set(['vivek']))).toEqual([])
  })

  it('reports every problem that should stop a build', () => {
    const bad = parseArticle('Bad Slug.mdx', article('section: gossip\nformat: rumour\ntopics: [nope]\nauthors: [ghost]\nimage: /x.jpg'))
    const errors = validateArticles([bad], new Set(['vivek'])).join('\n')
    for (const fragment of ['slug must be', 'missing headline', 'unknown section', 'unknown format', 'date is missing', 'unknown topic', 'unknown author "ghost"', 'alt text'])
      expect(errors).toContain(fragment)
  })

  it('catches duplicate slugs', () => {
    expect(validateArticles([ok(''), ok('')], new Set(['vivek'])).join()).toContain('used twice')
  })
})

describe('content queries (fixtures)', () => {
  let content: typeof import('../lib/content')

  beforeAll(async () => {
    vi.stubEnv('CONTENT_DIR', path.join(__dirname, 'fixtures', 'content'))
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('PREVIEW_DRAFTS', '')
    content = await import('../lib/content')
  })

  it('hides drafts and future-dated articles, newest first', () => {
    expect(content.getArticles().map((a) => a.slug)).toEqual(['newest-news', 'featured-piece', 'research-report', 'lead-story'])
  })

  it('keeps drafts and scheduled stories out of Workers builds', () => {
    vi.stubEnv('WORKERS_CI', '1')
    vi.stubEnv('PREVIEW_DRAFTS', '1')
    try {
      expect(content.getArticles().map(a => a.slug)).toEqual(['newest-news', 'featured-piece', 'research-report', 'lead-story'])
    } finally {
      vi.stubEnv('PREVIEW_DRAFTS', '')
      vi.stubEnv('WORKERS_CI', undefined)
    }
  })

  it('isPublished honours draft and schedule', () => {
    const base = { draft: false, date: '2026-01-01T00:00:00Z' } as Parameters<typeof content.isPublished>[0]
    expect(content.isPublished(base)).toBe(true)
    expect(content.isPublished({ ...base, draft: true })).toBe(false)
    expect(content.isPublished({ ...base, date: '2099-01-01T00:00:00Z' })).toBe(false)
  })

  it('resolves the front page: chosen lead, curated order, no repeats', () => {
    const fp = content.getFrontPage()
    expect(fp.lead?.slug).toBe('lead-story')
    const top = fp.topStories.map((a) => a.slug)
    expect(top[0]).toBe('research-report')
    expect(top).not.toContain('lead-story')
    expect(new Set(top).size).toBe(top.length)
    expect(top).not.toContain('held-draft')
    expect(fp.editorsPicks.map((a) => a.slug)).toEqual(['featured-piece'])
    expect(fp.research?.slug).toBe('research-report')
  })

  it('keeps Latest News chronological and independent of Top Stories', () => {
    const fp = content.getFrontPage()
    expect(fp.latest.map((a) => a.slug)).toEqual(['newest-news', 'featured-piece'])
    // The same story may be both a Top Story and in Latest News
    expect(fp.topStories.map((a) => a.slug)).toContain('newest-news')
    const times = fp.latest.map((a) => Date.parse(a.date))
    expect([...times].sort((a, b) => b - a)).toEqual(times)
  })

  it('builds article URLs from section and slug', () => {
    expect(content.articleUrl({ section: 'markets', slug: 'lead-story' })).toBe('/markets/lead-story')
  })
})
