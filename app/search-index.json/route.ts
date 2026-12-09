import { articleUrl, formatDate, getArticles, getLive, liveUrl } from '../../lib/content'
import { getSection, getTopic } from '../../lib/taxonomy'

/** The search index, built into a static file at deploy time and searched in the reader's browser. */
export const dynamic = 'force-static'

export function GET() {
  const items = getArticles().map((a) => ({
    url: articleUrl(a),
    title: a.title,
    standfirst: a.standfirst,
    section: getSection(a.section)?.name ?? a.section,
    topics: a.topics.map((t) => getTopic(t)?.name ?? t),
    date: formatDate(a.date),
  }))
  const live = getLive().map((l) => ({
    url: liveUrl(l),
    title: l.title,
    standfirst: l.standfirst,
    section: l.status === 'active' ? 'Live' : 'Live (ended)',
    topics: l.topics.map((t) => getTopic(t)?.name ?? t),
    date: formatDate(l.updates[0]?.time ?? l.date),
  }))
  return Response.json([...live, ...items])
}
