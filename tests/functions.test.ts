import { afterEach, describe, expect, it, vi } from 'vitest'
import { onRequestGet as auth } from '../functions/api/auth'
import { onRequestGet as callback } from '../functions/api/callback'
import { onRequestPost as submit } from '../functions/api/submit'
import { onRequestPost as subscribe } from '../functions/api/subscribe'

const SITE = 'https://example.test'
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`${SITE}${path}`, { method: 'POST', headers: { 'content-type': 'application/json', origin: SITE, ...headers }, body: JSON.stringify(body) })
const mockFetch = (status = 200, body: unknown = {}) => {
  const fn = vi.fn(async () => new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fn)
  return fn
}

afterEach(() => vi.unstubAllGlobals())

describe('/api/auth', () => {
  it('redirects to GitHub with state and callback', async () => {
    const res = await auth({ request: new Request(`${SITE}/api/auth?provider=github&site_id=x&scope=repo`), env: { GITHUB_CLIENT_ID: 'cid' } })
    expect(res.status).toBe(302)
    const loc = new URL(res.headers.get('location')!)
    expect(loc.origin + loc.pathname).toBe('https://github.com/login/oauth/authorize')
    expect(loc.searchParams.get('client_id')).toBe('cid')
    expect(loc.searchParams.get('redirect_uri')).toBe(`${SITE}/api/callback`)
    const state = loc.searchParams.get('state')!
    expect(res.headers.get('set-cookie')).toContain(`bd_oauth_state=${state}`)
  })

  it('is 503 when not configured', async () => {
    expect((await auth({ request: new Request(`${SITE}/api/auth`), env: {} })).status).toBe(503)
  })
})

describe('/api/callback', () => {
  const env = { GITHUB_CLIENT_ID: 'cid', GITHUB_CLIENT_SECRET: 'secret' }
  const req = (qs: string, state = 'abc') => new Request(`${SITE}/api/callback?${qs}`, { headers: { cookie: `other=1; bd_oauth_state=${state}` } })

  it('exchanges the code and posts the token to the newsroom window', async () => {
    const f = mockFetch(200, { access_token: 'tok_123' })
    const res = await callback({ request: req('code=c1&state=abc'), env })
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('authorization:github:success:')
    expect(html).toContain('tok_123')
    const init = (f.mock.calls[0] as unknown as [string, RequestInit])[1]
    expect(JSON.parse(String(init.body))).toMatchObject({ code: 'c1', client_secret: 'secret' })
  })

  it('rejects a mismatched state without calling GitHub', async () => {
    const f = mockFetch()
    const res = await callback({ request: req('code=c1&state=abc', 'zzz'), env })
    expect(res.status).toBe(400)
    expect(await res.text()).toContain('authorization:github:error:')
    expect(f).not.toHaveBeenCalled()
  })
})

describe('/api/subscribe', () => {
  const env = { RESEND_API_KEY: 'k', RESEND_AUDIENCE_ID: 'aud' }

  it('adds a valid address to the audience', async () => {
    const f = mockFetch(200)
    const res = await subscribe({ request: post('/api/subscribe', { email: 'Reader@Example.com' }), env })
    expect(res.status).toBe(200)
    expect((f.mock.calls[0] as unknown as [string])[0]).toBe('https://api.resend.com/audiences/aud/contacts')
  })

  it('validates, swallows bots and refuses cross-site posts', async () => {
    const f = mockFetch()
    expect((await subscribe({ request: post('/api/subscribe', { email: 'nope' }), env })).status).toBe(400)
    expect((await subscribe({ request: post('/api/subscribe', { email: 'a@b.co', company: 'Spam Ltd' }), env })).status).toBe(200)
    expect((await subscribe({ request: post('/api/subscribe', { email: 'a@b.co' }, { origin: 'https://evil.test' }), env })).status).toBe(403)
    expect(f).not.toHaveBeenCalled()
  })

  it('is 503 until Resend is configured', async () => {
    expect((await subscribe({ request: post('/api/subscribe', { email: 'a@b.co' }), env: {} })).status).toBe(503)
  })
})

describe('/api/submit', () => {
  const env = { RESEND_API_KEY: 'k', SUBMISSIONS_TO: 'editors@example.test', SUBMISSIONS_FROM: 'Dispatch <no-reply@example.test>' }
  const valid = { name: 'Ada', email: 'ada@example.com', type: 'Research', title: 'On-chain <study>', summary: 'Line one\nline two', original: 'yes', terms: 'yes' }

  it('emails the editors with reply-to set to the contributor, escaping HTML', async () => {
    const f = mockFetch(200)
    const res = await submit({ request: post('/api/submit', valid), env })
    expect(res.status).toBe(200)
    const body = JSON.parse(String((f.mock.calls[0] as unknown as [string, RequestInit])[1].body))
    expect(body).toMatchObject({ to: ['editors@example.test'], reply_to: 'ada@example.com' })
    expect(body.html).toContain('On-chain &lt;study&gt;')
    expect(body.html).not.toContain('<study>')
  })

  it('rejects incomplete or invalid submissions', async () => {
    mockFetch()
    for (const bad of [{ ...valid, title: '' }, { ...valid, email: 'x' }, { ...valid, type: 'Gossip' }, { ...valid, terms: undefined }, { ...valid, link: 'javascript:alert(1)' }])
      expect((await submit({ request: post('/api/submit', bad), env })).status).toBe(400)
  })

  it('is 503 with a fallback message until email is configured', async () => {
    const res = await submit({ request: post('/api/submit', valid), env: {} })
    expect(res.status).toBe(503)
    expect(((await res.json()) as { message: string }).message).toMatch(/email/i)
  })
})
