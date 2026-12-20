import { expect, it } from 'vitest'
import { resolveSiteUrl } from '../lib/site'

it.each([undefined, '', 'pages.dev', 'https://pages.dev/', 'bad url', 'ftp://example.com'])(
  'uses the publication default for %s', (input) => {
    expect(resolveSiteUrl(input)).toBe('https://byzantine-dispatch.docheck.workers.dev')
  },
)

it('normalizes configured origins', () => {
  expect(resolveSiteUrl(' byzantinedispatch.com/ ')).toBe('https://byzantinedispatch.com')
  expect(resolveSiteUrl('https://preview.example.pages.dev/')).toBe('https://preview.example.pages.dev')
  expect(resolveSiteUrl('http://localhost:3000/')).toBe('http://localhost:3000')
})
