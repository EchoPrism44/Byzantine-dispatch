import { articleUrl, formatDate, getArticles } from '../../lib/content'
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
  return Response.json(items)
}
