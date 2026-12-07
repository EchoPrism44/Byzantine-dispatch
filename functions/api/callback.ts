/**
 * GET /api/callback — step 2 of the newsroom sign-in.
 * Exchanges GitHub's code for an access token and hands it to the Decap CMS window
 * using Decap's postMessage handshake. The token never touches our storage.
 */
import type { Context } from '../../server/http.ts'

const page = (status: 'success' | 'error', content: Record<string, string>) => {
  const message = `authorization:github:${status}:${JSON.stringify(content)}`
  // JSON.stringify twice: the message is embedded as a JS string literal; escape "<" so it cannot close the script tag.
  const literal = JSON.stringify(message).replace(/</g, '\\u003c')
  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Signing in…</title></head><body>
<p>${status === 'success' ? 'Signed in. You can close this window.' : 'Sign-in failed. Close this window and try again.'}</p>
<script>
(function () {
  var message = ${literal};
  function receive(e) {
    window.removeEventListener('message', receive);
    if (window.opener) window.opener.postMessage(message, e.origin);
  }
  window.addEventListener('message', receive);
  if (window.opener) window.opener.postMessage('authorizing:github', '*');
})();
</script></body></html>`,
    { status: status === 'success' ? 200 : 400, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'set-cookie': 'bd_oauth_state=; Path=/api/callback; Max-Age=0; HttpOnly; Secure; SameSite=Lax' } },
  )
}

const cookie = (request: Request, name: string) =>
  request.headers.get('cookie')?.split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1)

export async function onRequestGet({ request, env }: Context): Promise<Response> {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return page('error', { message: 'The newsroom sign-in is not configured.' })

  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  if (!code) return page('error', { message: url.searchParams.get('error_description') || 'GitHub did not return a code.' })
  if (!state || state !== cookie(request, 'bd_oauth_state')) return page('error', { message: 'The sign-in request expired or did not match. Please try again.' })

  try {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json', 'user-agent': 'byzantine-dispatch-newsroom' },
      body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: `${url.origin}/api/callback` }),
    })
    const data = (await res.json()) as { access_token?: string; error_description?: string }
    if (!res.ok || !data.access_token) return page('error', { message: data.error_description || 'GitHub refused the sign-in.' })
    return page('success', { token: data.access_token, provider: 'github' })
  } catch {
    return page('error', { message: 'Could not reach GitHub. Please try again.' })
  }
}
