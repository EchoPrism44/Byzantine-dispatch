import type { Metadata } from 'next'
import Link from 'next/link'
import { getArticlesByTopic } from '../../lib/content'
import { TOPICS } from '../../lib/taxonomy'

export const metadata: Metadata = { title: 'Topics', description: 'Every subject Byzantine Dispatch covers.', alternates: { canonical: '/topics' } }

export default function TopicsPage() {
  const groups = [...new Set(TOPICS.map((t) => t.group))]
  return (
    <div className="wrap">
      <header className="page-head">
        <span className="eyebrow ruled">Topics</span>
        <h1>Topics</h1>
        <p>Subjects we cover across News, Markets, Research, Analysis, Technology, Opinion and Explainers.</p>
      </header>
      <div className="cols cols-3" style={{ padding: '32px 0 48px', rowGap: 32 }}>
        {groups.map((g) => (
          <section key={g}>
            <div className="band-head"><h2>{g}</h2><span className="rule" /></div>
            <ul className="chip-list">
              {TOPICS.filter((t) => t.group === g).map((t) => {
                const n = getArticlesByTopic(t.slug).length
                return <li key={t.slug}><Link href={`/topics/${t.slug}`}>{t.name}{n > 0 && <span className="mono"> {n}</span>}</Link></li>
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
