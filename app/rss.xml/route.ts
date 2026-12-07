import { getArticles } from '../../lib/content'
import { rssFeed } from '../../lib/rss'
import { SITE } from '../../lib/site'

export const dynamic = 'force-static'

export function GET() {
  return rssFeed({ title: SITE.name, path: '/rss.xml', description: SITE.description, articles: getArticles() })
}
