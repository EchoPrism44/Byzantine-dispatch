import type { Metadata } from 'next'
import { PageHero } from '../../components/page-hero'
import { Empty, StoryRow } from '../../components/story'
import { formatDateTime, getRankings } from '../../lib/content'

/** Ranked by real Cloudflare Web Analytics page views only; without data the page says so and is not indexed. */
export function generateMetadata(): Metadata {
  const { trending } = getRankings()
  return {
    title: 'Trending',
    description: 'The most-read stories on Byzantine Dispatch over the last 24 hours.',
    alternates: { canonical: '/trending' },
    robots: trending.length ? undefined : { index: false, follow: true },
  }
}

export default function TrendingPage() {
  const { trending, mostRead, updated } = getRankings()
  return (
    <>
      <PageHero eyebrow="Readers" title="Trending" standfirst="The stories readers are opening most, ranked by page views." art="emblem" />
      <div className="wrap">
      <div className="listing listing-full">
        <div>
          {trending.length === 0 && mostRead.length === 0 ? (
            <Empty title="Not enough readership data yet" text="This page fills in once there are enough real page views to rank stories fairly." />
          ) : (
            <>
              {trending.length > 0 && (
                <section aria-labelledby="h-trend">
                  <div className="band-head"><h2 id="h-trend">Last 24 hours</h2><span className="rule" /></div>
                  {trending.map((a) => <StoryRow key={a.slug} article={a} />)}
                </section>
              )}
              {mostRead.length > 0 && (
                <section aria-labelledby="h-week" style={{ marginTop: 36 }}>
                  <div className="band-head"><h2 id="h-week">Most read this week</h2><span className="rule" /></div>
                  {mostRead.map((a) => <StoryRow key={a.slug} article={a} />)}
                </section>
              )}
              {updated && <p className="form-note">Page views from Cloudflare Web Analytics, as of {formatDateTime(updated)}.</p>}
            </>
          )}
        </div>
      </div>
      </div>
    </>
  )
}
