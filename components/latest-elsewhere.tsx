import { getArticles } from '../lib/content'
import { StoryRow } from './story'

/**
 * For a section or topic with nothing published yet: real recent pieces from the rest of the publication,
 * so the page is not a dead end. Renders nothing while the whole site is empty.
 */
export function LatestElsewhere({ limit = 5 }: { limit?: number }) {
  const articles = getArticles().slice(0, limit)
  if (articles.length === 0) return null
  return (
    <section aria-labelledby="h-elsewhere" style={{ marginTop: 32 }}>
      <div className="band-head"><h2 id="h-elsewhere">Latest from Byzantine Dispatch</h2><span className="rule" /></div>
      {articles.map((a) => <StoryRow key={a.slug} article={a} />)}
    </section>
  )
}
