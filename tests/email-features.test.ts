import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

it.each([
  [undefined, undefined, false, false],
  ['1', '0', true, false],
  ['0', '1', false, true],
  ['1', '1', true, true],
] as const)('filters newsletter and submission links independently (%s, %s)', async (news, pitches, showNews, showPitches) => {
  vi.stubEnv('NEXT_PUBLIC_NEWSLETTER_ENABLED', news)
  vi.stubEnv('NEXT_PUBLIC_SUBMISSIONS_ENABLED', pitches)
  const { visibleLink } = await import('../lib/email-features')
  expect(visibleLink({ href: '/newsletter' })).toBe(showNews)
  expect(visibleLink({ href: '/submit' })).toBe(showPitches)
  expect(visibleLink({ href: '/news' })).toBe(true)
})
