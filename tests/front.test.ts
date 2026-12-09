import path from 'node:path'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { parseAnalytics, parseLive, validateLive } from '../lib/content/file-source'
import { createPlacer } from '../lib/content/placement'

describe('homepage placement', () => {
  const items = ['a', 'b', 'c', 'd'].map((slug) => ({ slug }))

  it('never places the same story twice', () => {
    const place = createPlacer(['a'])
    expect(place.take(items, 2).map((x) => x.slug)).toEqual(['b', 'c'])
    expect(place.take(items, 3).map((x) => x.slug)).toEqual(['d'])
    expect(place.take(items, 3)).toEqual([])
  })

  it('keeps a section hidden when fewer than its minimum pieces are left', () => {
    const place = createPlacer(['a', 'b', 'c'])
    expect(place.take(items, 3, 2)).toEqual([])
    // and a hidden section does not use up the piece
    expect(place.has('d')).toBe(false)
  })
})

describe('live coverage', () => {
  const raw = (front: string) => `---\n${front}\n---\nContext.\n`

  it('sorts updates newest first and drops updates without a valid time', () => {
    const l = parseLive('x.mdx', raw('title: T\nauthors: [jane-doe]\ndate: 2026-11-05T08:00:00Z\nupdates:\n  - time: 2026-11-05T08:00:00Z\n    text: one\n  - time: 2026-11-05T09:00:00Z\n    text: two\n  - time: soon\n    text: bad'))
    expect(l.updates.map((u) => u.text)).toEqual(['two', 'one'])
    expect(l.status).toBe('active')
    expect(l.section).toBe('news')
  })

  it('treats anything but "completed" as active', () => {
    expect(parseLive('x.mdx', raw('title: T\nstatus: completed')).status).toBe('completed')
    expect(parseLive('x.mdx', raw('title: T\nstatus: paused')).status).toBe('active')
  })

  it('reports problems that must stop a build', () => {
    const bad = parseLive('Bad Slug.mdx', raw('section: gossip\nauthors: [ghost]\nimage: /x.jpg'))
    const errors = validateLive([bad], new Set(['jane-doe'])).join('\n')
    for (const fragment of ['slug must be', 'missing headline', 'unknown section', 'start date', 'unknown author "ghost"', 'alt text']) expect(errors).toContain(fragment)
  })
})

describe('analytics snapshot', () => {
  it('keeps only well-formed rows with real views', () => {
    const snap = parseAnalytics({ updated: '2026-11-05T10:00:00Z', trending: [{ path: '/news/a', views: 12 }, { path: '/news/b', views: 0 }, { path: 3, views: 5 }, null], mostRead: 'nope' })
    expect(snap).toEqual({ updated: '2026-11-05T10:00:00Z', trending: [{ path: '/news/a', views: 12 }], mostRead: [] })
  })

  it('treats a missing or damaged file as empty', () => {
    expect(parseAnalytics(undefined)).toEqual({ updated: undefined, trending: [], mostRead: [] })
  })
})

describe('content queries: live, rankings and new front-page sections (fixtures)', () => {
  let content: typeof import('../lib/content')

  beforeAll(async () => {
    vi.resetModules()
    vi.stubEnv('CONTENT_DIR', path.join(__dirname, 'fixtures', 'content'))
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('PREVIEW_DRAFTS', '')
    content = await import('../lib/content')
  })

  it('publishes live coverage but holds back drafts', () => {
    const live = content.getLive()
    expect(live.map((l) => l.slug)).toEqual(['market-open'])
    expect(live[0].updates.map((u) => u.title ?? '')).toEqual(['Latest', ''])
    expect(content.liveUrl(live[0])).toBe('/live/market-open')
  })

  it('hides Trending and Most Read without real analytics data', () => {
    const r = content.getRankings()
    expect(r.trending).toEqual([])
    expect(r.mostRead).toEqual([])
  })

  it('leaves the optional front-page sections empty when the editors have not chosen anything', () => {
    const fp = content.getFrontPage()
    expect(fp.exclusive).toEqual([])
    expect(fp.perspectives).toEqual([])
    expect(fp.bigRead).toBeUndefined()
    expect(fp.inFocus).toBeUndefined()
    expect(fp.weeklyBriefing).toBeUndefined()
  })
})
