import { expect, it } from 'vitest'
import type { Article } from '../lib/content/types'
import { coverageTopics, isReporting } from '../lib/news'

const report = { section: 'markets', format: 'news', topics: ['bitcoin', 'bitcoin'], date: '2026-12-10' } as Article
it('excludes commentary even when the news format was left selected', () => {
  expect(isReporting(report)).toBe(true)
  expect(isReporting({ ...report, section: 'opinion' })).toBe(false)
  expect(isReporting({ ...report, format: 'analysis' })).toBe(false)
})
it('counts distinct current reports and omits isolated topics', () => {
  const stories = [report, { ...report, topics: ['bitcoin', 'regulation'] }, { ...report, draft: true },
    { ...report, date: '2026-12-01' }, { ...report, date: '2026-12-15' }]
  expect(coverageTopics(stories, Date.parse('2026-12-14'))).toEqual([['bitcoin', 2]])
})
