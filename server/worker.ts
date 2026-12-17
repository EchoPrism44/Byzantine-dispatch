import { onRequestGet as auth } from '../functions/api/auth'
import { onRequestGet as callback } from '../functions/api/callback'
import { onRequestPost as submit } from '../functions/api/submit'
import { onRequestPost as subscribe } from '../functions/api/subscribe'
import type { Env } from './http'

// Workers serves the static export directly and forwards /api/* here.
const routes = new Map([
  ['/api/auth', { method: 'GET', handle: auth }],
  ['/api/callback', { method: 'GET', handle: callback }],
  ['/api/submit', { method: 'POST', handle: submit }],
  ['/api/subscribe', { method: 'POST', handle: subscribe }],
])

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const route = routes.get(new URL(request.url).pathname.replace(/\/$/, ''))
    if (!route) return new Response('Not found', { status: 404 })
    if (request.method !== route.method) {
      return new Response('Method not allowed', { status: 405, headers: { Allow: route.method } })
    }
    return route.handle({ request, env })
  },
}
