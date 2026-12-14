import { isReporting } from '../../lib/news'
import { articleUrl, getArticles } from '../../lib/content'
import { SITE, absoluteUrl } from '../../lib/site'

/** Google News sitemap: articles from the last 48 hours of the build. */
export const dynamic = 'force-static'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function GET() {
  const since = Date.now() - 48 * 3600 * 1000
  const urls = getArticles()
    .filter((a) => !a.draft && isReporting(a) && Date.parse(a.date) >= since && Date.parse(a.date) <= Date.now())
    .map((a) => `  <url>
    <loc>${absoluteUrl(articleUrl(a))}</loc>
    <news:news>
      <news:publication><news:name>${esc(SITE.name)}</news:name><news:language>en</news:language></news:publication>
      <news:publication_date>${new Date(a.date).toISOString()}</news:publication_date>
      <news:title>${esc(a.title)}</news:title>
    </news:news>
  </url>`)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls.join('\n')}
</urlset>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
