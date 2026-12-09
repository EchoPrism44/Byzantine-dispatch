import type { MetadataRoute } from 'next'
import { articleUrl, getArticles, getArticlesByAuthor, getArticlesBySection, getArticlesByTopic, getAuthors, getLive, getPage, getRankings, liveUrl } from '../lib/content'
import { absoluteUrl } from '../lib/site'
import { SECTIONS, TOPICS } from '../lib/taxonomy'

export const dynamic = 'force-static'

/** Only pages with content: empty sections, topics and author pages are left out (and marked noindex). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['about', 'contact', 'editorial-standards', 'research-methodology', 'corrections', 'ai-policy', 'advertising-disclosure', 'privacy', 'terms', 'disclaimer', 'submit', 'newsletter'].filter((p) => getPage(p))
  const live = getLive()
  return [
    { url: absoluteUrl('/'), changeFrequency: 'hourly' },
    ...(live.length ? [{ url: absoluteUrl('/live'), changeFrequency: 'hourly' as const }] : []),
    ...live.map((l) => ({ url: absoluteUrl(liveUrl(l)), lastModified: l.updates[0]?.time ?? l.date })),
    ...(getRankings().trending.length ? [{ url: absoluteUrl('/trending'), changeFrequency: 'hourly' as const }] : []),
    ...SECTIONS.filter((s) => getArticlesBySection(s.slug).length).map((s) => ({ url: absoluteUrl(`/${s.slug}`), changeFrequency: 'daily' as const })),
    ...getArticles().map((a) => ({ url: absoluteUrl(articleUrl(a)), lastModified: a.updated || a.date })),
    ...TOPICS.filter((t) => getArticlesByTopic(t.slug).length).map((t) => ({ url: absoluteUrl(`/topics/${t.slug}`) })),
    ...getAuthors().filter((a) => getArticlesByAuthor(a.slug).length).map((a) => ({ url: absoluteUrl(`/authors/${a.slug}`) })),
    { url: absoluteUrl('/contributors') },
    ...pages.map((p) => ({ url: absoluteUrl(`/${p}`) })),
  ]
}
