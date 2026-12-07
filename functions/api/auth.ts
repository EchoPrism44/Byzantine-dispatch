/**
 * GET /api/auth — step 1 of the newsroom (Decap CMS) sign-in.
 * Sends the editor to GitHub to authorise the OAuth app; GitHub returns them to /api/callback.
 */
import type { Context } from '../../server/http.ts'

export async function onRequestGet({ request, env }: Context): Promise<Response> {
  if (!env.GITHUB_CLIENT_ID) return new Response('The newsroom sign-in is not configured (GITHUB_CLIENT_ID).', { status: 503 })

  const url = new URL(request.url)
  const state = crypto.randomUUID()
  const authorize = new URL('https://github.com/login/oauth/authorize')
  authorize.searchParams.set('client_id', env.GITHUB_CLIENT_ID)
  authorize.searchParams.set('redirect_uri', `${url.origin}/api/callback`)
  authorize.searchParams.set('scope', url.searchParams.get('scope') || 'repo,user')
  authorize.searchParams.set('state', state)

  return new Response(null, {
    status: 302,
    headers: {
      location: authorize.toString(),
      'set-cookie': `bd_oauth_state=${state}; Path=/api/callback; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
      'cache-control': 'no-store',
    },
  })
}
