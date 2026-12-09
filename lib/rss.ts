import { articleUrl, getAuthor, type Article } from './content'
import { SITE, absoluteUrl } from './site'
import { getSection } from './taxonomy'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export type FeedEntry = { title: string; path: string; date: string; authors: string[]; section: string; description: string }

/** An RSS 2.0 feed for a list of articles. */
export function rssFeed({ title, path, description, articles }: { title: string; path: string; description: string; articles: Article[] }): Response {
  return rssEntries({ title, path, description, entries: articles.map((a) => ({ title: a.title, path: articleUrl(a), date: a.date, authors: a.authors, section: a.section, description: a.standfirst })) })
}

/** An RSS 2.0 feed for any dated entries (articles, live coverage). */
export function rssEntries({ title, path, description, entries }: { title: string; path: string; description: string; entries: FeedEntry[] }): Response {
  const items = entries.slice(0, 50).map((a) => {
    const url = absoluteUrl(a.path)
    const authors = a.authors.map((s) => getAuthor(s)?.name ?? s).join(', ')
    return `    <item>
      <title>${esc(a.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(a.date).toUTCString()}</pubDate>
      <dc:creator>${esc(authors)}</dc:creator>
      <category>${esc(getSection(a.section)?.name ?? a.section)}</category>
      <description>${esc(a.description)}</description>
    </item>`
  })
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(title)}</title>
    <link>${absoluteUrl(path.replace(/\/rss\.xml$/, '') || '/')}</link>
    <atom:link href="${absoluteUrl(path)}" rel="self" type="application/rss+xml" />
    <description>${esc(description)}</description>
    <language>en-gb</language>
    <copyright>© ${new Date().getFullYear()} ${esc(SITE.name)}</copyright>
${items.join('\n')}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
