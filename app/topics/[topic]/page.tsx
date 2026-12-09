import { PageHero } from '../../../components/page-hero'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AdSlot } from '../../../components/ad-slot'
import { LatestElsewhere } from '../../../components/latest-elsewhere'
import { Empty, StoryRow } from '../../../components/story'
import { getAdSlot, getArticlesByTopic } from '../../../lib/content'
import { TOPICS, getTopic } from '../../../lib/taxonomy'

export const dynamicParams = false
export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const topic = getTopic((await params).topic)
  if (!topic) return {}
  const empty = getArticlesByTopic(topic.slug).length === 0
  return { title: topic.name, description: `${topic.name}: news, research, analysis and explainers from Byzantine Dispatch.`, alternates: { canonical: `/topics/${topic.slug}` }, robots: empty ? { index: false, follow: true } : undefined }
}

export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const topic = getTopic((await params).topic)
  if (!topic) notFound()
  const articles = getArticlesByTopic(topic.slug)
  // With the sidebar space switched off, the list takes the full width instead of leaving an empty column
  const showAd = getAdSlot('sidebar').mode !== 'off'
  return (
    <>
      <PageHero eyebrow={`Topic · ${topic.group}`} title={topic.name} standfirst={`News, research, analysis and explainers about ${topic.name}.`} />
      <div className="wrap">
      <div className={showAd ? 'listing' : 'listing listing-full'}>
        <div>{articles.length ? articles.map((a) => <StoryRow key={a.slug} article={a} />) : <><Empty title="Nothing here yet" text={`We haven’t published about ${topic.name} yet.`} /><LatestElsewhere /></>}</div>
        {showAd && <aside><AdSlot id="sidebar" stacked /></aside>}
      </div>
      </div>
    </>
  )
}
