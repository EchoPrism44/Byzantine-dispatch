import { getLive, liveUrl } from '../../../lib/content'
import { rssEntries } from '../../../lib/rss'
import { SITE } from '../../../lib/site'

export const dynamic = 'force-static'

/** Live coverage, newest update first. */
export function GET() {
  return rssEntries({
    title: `${SITE.name}: Live`,
    path: '/live/rss.xml',
    description: 'Live coverage from Byzantine Dispatch.',
    entries: getLive().map((l) => ({ title: l.status === 'active' ? `Live: ${l.title}` : l.title, path: liveUrl(l), date: l.updates[0]?.time ?? l.date, authors: l.authors, section: l.section, description: l.standfirst })),
  })
}
