/**
 * Small helpers shared by the Cloudflare Pages Functions in functions/api.
 * Kept free of Cloudflare-specific types so the handlers can be unit-tested in Node.
 */
export type Env = {
  GITHUB_CLIENT_ID?: string
  GITHUB_CLIENT_SECRET?: string
  RESEND_API_KEY?: string
  RESEND_AUDIENCE_ID?: string
  SUBMISSIONS_TO?: string
  SUBMISSIONS_FROM?: string
}

export type Context = { request: Request; env: Env }

export const json = (status: number, body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } })

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const isEmail = (value: unknown): value is string => typeof value === 'string' && value.length <= 254 && EMAIL.test(value)

/** Reads a JSON object body; returns null for anything else (or bodies over ~32 KB). */
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const length = Number(request.headers.get('content-length') ?? 0)
  if (length > 32_000) return null
  try {
    const text = await request.text()
    if (text.length > 32_000) return null
    const data: unknown = JSON.parse(text)
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/** Rejects cross-site form posts: the Origin header, when present, must match the request host. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    return new URL(origin).host === new URL(request.url).host
  } catch {
    return false
  }
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
