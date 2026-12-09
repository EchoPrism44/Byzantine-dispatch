import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '../../components/page-hero'
import { Empty } from '../../components/story'
import { TimeAgo } from '../../components/time-ago'
import { formatDateTime, getLive, liveUrl } from '../../lib/content'
import type { LiveCoverage } from '../../lib/content'

export function generateMetadata(): Metadata {
  const empty = getLive().length === 0
  return {
    title: 'Live news',
    description: 'Live coverage from Byzantine Dispatch: timestamped updates as a story develops.',
    alternates: { canonical: '/live' },
    robots: empty ? { index: false, follow: true } : undefined,
  }
}

function LiveItem({ l }: { l: LiveCoverage }) {
  const last = l.updates[0]?.time ?? l.date
  return (
    <article className="live-item">
      <span className={l.status === 'active' ? 'live-badge' : 'live-badge ended'}>{l.status === 'active' ? 'Live' : 'Coverage ended'}</span>
      <h3><Link href={liveUrl(l)}>{l.title}</Link></h3>
      {l.standfirst && <p>{l.standfirst}</p>}
      <div className="meta">
        <span>{l.updates.length} update{l.updates.length === 1 ? '' : 's'}</span>
        <span>Last update <TimeAgo date={last} label={formatDateTime(last)} /></span>
      </div>
    </article>
  )
}

export default function LivePage() {
  const all = getLive()
  const active = all.filter((l) => l.status === 'active')
  const completed = all.filter((l) => l.status === 'completed')
  return (
    <>
      <PageHero eyebrow="Live" title="Live news" standfirst="Developing stories, told as timestamped updates." art="emblem" />
      <div className="wrap live-index">
        {all.length === 0 ? (
          <Empty title="No live coverage right now" text="When a major story is developing, its live coverage will appear here." />
        ) : (
          <>
            {active.length > 0 && (
              <section aria-labelledby="h-live-now">
                <div className="band-head"><h2 id="h-live-now">Live now</h2><span className="rule" /></div>
                {active.map((l) => <LiveItem key={l.slug} l={l} />)}
              </section>
            )}
            {completed.length > 0 && (
              <section aria-labelledby="h-live-past">
                <div className="band-head"><h2 id="h-live-past">Earlier coverage</h2><span className="rule" /></div>
                {completed.map((l) => <LiveItem key={l.slug} l={l} />)}
              </section>
            )}
          </>
        )}
      </div>
    </>
  )
}
