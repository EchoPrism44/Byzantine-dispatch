import { PageHero, type HeroArt, type HeroTone } from '../../components/page-hero'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AdSlot } from '../../components/ad-slot'
import { LatestElsewhere } from '../../components/latest-elsewhere'
import { Empty, FeatureCard, StoryCard, StoryRow } from '../../components/story'
import { getAdSlot, getArticlesBySection } from '../../lib/content'
import { SECTIONS, TOPICS, getSection } from '../../lib/taxonomy'

/** Each section's page head, after the blueprint boards. Markets, Research, Analysis and Opinion read on ivory; News, Technology and Explainers on dark. */
const SECTION_HERO: Record<string, { art: HeroArt; tone: HeroTone }> = {
  news: { art: 'emblem', tone: 'dark' },
  markets: { art: 'mosaic', tone: 'ivory' },
  research: { art: 'mosaic', tone: 'ivory' },
  analysis: { art: 'mosaic', tone: 'ivory' },
  technology: { art: 'globe', tone: 'dark' },
  opinion: { art: 'mosaic', tone: 'ivory' },
  learn: { art: 'cubes', tone: 'dark' },
}

export const dynamicParams = false
export function generateStaticParams() {
  return SECTIONS.map((s) => ({ section: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const section = getSection((await params).section)
  if (!section) return {}
  const empty = getArticlesBySection(section.slug).length === 0
  return {
    title: section.name,
    description: section.description,
    alternates: { canonical: `/${section.slug}`, types: { 'application/rss+xml': [{ url: `/${section.slug}/rss.xml`, title: section.name }] } },
    robots: empty ? { index: false, follow: true } : undefined, // don't index empty archives
  }
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const section = getSection((await params).section)
  if (!section) notFound()
  const articles = getArticlesBySection(section.slug)
  const feedOn = getAdSlot('feed').mode !== 'off'
  // Lead piece first; once there are at least three more, the next three sit in a three-column grid, then rows
  const [lead, ...rest] = articles
  const grid = rest.length >= 3 ? rest.slice(0, 3) : []
  const rows = rest.slice(grid.length)
  const topics = TOPICS.filter((t) => articles.some((a) => a.topics.includes(t.slug)))
  // An empty section with no topics and no sidebar space stays compact: one column, no near-empty side box
  const hasAside = topics.length > 0 || getAdSlot('sidebar').mode !== 'off'
  const hero = SECTION_HERO[section.slug] ?? { art: 'emblem', tone: 'dark' }
  return (
    <div className={hero.tone === 'ivory' ? 'on-ivory section-ivory' : undefined}>
      <PageHero eyebrow="Section" title={section.name} standfirst={section.description} art={hero.art} tone={hero.tone} />
      <div className="wrap">
      <div className={hasAside ? 'listing' : 'listing listing-full'}>
        <div>
          {articles.length === 0 ? (
            <>
              <Empty title={`No ${section.name.toLowerCase()} published yet`} text="New pieces will appear here as soon as they are published. Subscribe to the newsletter to hear first." />
              <LatestElsewhere />
            </>
          ) : (
            <>
              <FeatureCard article={lead} />
              {grid.length > 0 && (
                <div className="cols cols-3 section-grid">{grid.map((a) => <StoryCard key={a.slug} article={a} />)}</div>
              )}
              {rows.map((a, i) => (
                <div key={a.slug}>
                  <StoryRow article={a} />
                  {1 + grid.length + i === 5 && feedOn && <div style={{ padding: '18px 0' }}><AdSlot id="feed" /></div>}
                </div>
              ))}
            </>
          )}
        </div>
        {hasAside && <aside>
          {topics.length > 0 && (
            <div>
              <div className="band-head"><h2>Topics</h2><span className="rule" /></div>
              <ul className="chip-list">{topics.map((t) => <li key={t.slug}><Link href={`/topics/${t.slug}`}>{t.name}</Link></li>)}</ul>
            </div>
          )}
          <AdSlot id="sidebar" stacked />
          <p className="meta"><a href={`/${section.slug}/rss.xml`}>RSS feed for {section.name}</a></p>
        </aside>}
      </div>
      </div>
    </div>
  )
}
