import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AdSlot } from '../../../components/ad-slot'
import { LatestElsewhere } from '../../../components/latest-elsewhere'
import { Empty, StoryRow } from '../../../components/story'
import { getArticlesByTopic } from '../../../lib/content'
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
  return (
    <div className="wrap">
      <header className="page-head">
        <span className="eyebrow ruled">Topic · {topic.group}</span>
        <h1>{topic.name}</h1>
        <p>News, research, analysis and explainers about {topic.name}.</p>
      </header>
      <div className="listing">
        <div>{articles.length ? articles.map((a) => <StoryRow key={a.slug} article={a} />) : <><Empty title="Nothing here yet" text={`We haven’t published about ${topic.name} yet.`} /><LatestElsewhere /></>}</div>
        <aside><AdSlot id="sidebar" stacked /></aside>
      </div>
    </div>
  )
}
