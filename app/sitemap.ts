import { visibleLink } from '../lib/email-features'
import type { MetadataRoute } from 'next'
import { articleUrl, getArticles, getArticlesByAuthor, getArticlesBySection, getArticlesByTopic, getAuthors, getPage } from '../lib/content'
import { absoluteUrl } from '../lib/site'
import { SECTIONS, TOPICS } from '../lib/taxonomy'

export const dynamic = 'force-static'

/** Only pages with content: empty sections, topics and author pages are left out (and marked noindex). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['about', 'contact', 'editorial-standards', 'research-methodology', 'corrections', 'ai-policy', 'advertising-disclosure', 'privacy', 'terms', 'disclaimer', 'submit', 'newsletter'].filter((p) => getPage(p) && visibleLink({ href: `/${p}` }))
  return [
    { url: absoluteUrl('/'), changeFrequency: 'hourly' },
    ...SECTIONS.filter((s) => getArticlesBySection(s.slug).length).map((s) => ({ url: absoluteUrl(`/${s.slug}`), changeFrequency: 'daily' as const })),
    ...getArticles().map((a) => ({ url: absoluteUrl(articleUrl(a)), lastModified: a.updated || a.date })),
    ...TOPICS.filter((t) => getArticlesByTopic(t.slug).length).map((t) => ({ url: absoluteUrl(`/topics/${t.slug}`) })),
    ...getAuthors().filter((a) => getArticlesByAuthor(a.slug).length).map((a) => ({ url: absoluteUrl(`/authors/${a.slug}`) })),
    { url: absoluteUrl('/contributors') },
    ...pages.map((p) => ({ url: absoluteUrl(`/${p}`) })),
  ]
}
