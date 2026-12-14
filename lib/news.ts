import type { Article } from './content/types'

export function isReporting(a: Pick<Article, 'format' | 'section'>) {
  return a.format === 'news' && ['news', 'markets', 'technology'].includes(a.section)
}

/** Count distinct reports, never imply that we measure readership. */
export function coverageTopics(articles: Article[], now = Date.now()) {
  const counts = new Map<string, number>()
  for (const article of articles) {
    const age = now - Date.parse(article.date)
    if (article.draft || !isReporting(article) || !(age >= 0 && age < 7 * 86400000)) continue
    for (const topic of new Set(article.topics)) counts.set(topic, (counts.get(topic) ?? 0) + 1)
  }
  return [...counts].filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1]).slice(0, 4)
}
