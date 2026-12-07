/**
 * POST /api/subscribe — newsletter sign-up. Adds the address to a Resend audience (free tier).
 */
import { isEmail, json, readJson, sameOrigin, type Context } from '../../server/http.ts'

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!sameOrigin(request)) return json(403, { message: 'Forbidden.' })
  const data = await readJson(request)
  if (!data) return json(400, { message: 'Invalid request.' })

  // Honeypot: bots fill the hidden "company" field; pretend success.
  if (typeof data.company === 'string' && data.company.trim()) return json(200, { message: 'Thank you. You are on the list.' })

  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : ''
  if (!isEmail(email)) return json(400, { message: 'Please enter a valid email address.' })

  if (!env.RESEND_API_KEY || !env.RESEND_AUDIENCE_ID)
    return json(503, { message: 'Sign-ups open with our first edition. Please check back soon.' })

  try {
    const res = await fetch(`https://api.resend.com/audiences/${encodeURIComponent(env.RESEND_AUDIENCE_ID)}/contacts`, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ email, unsubscribed: false }),
    })
    // An address that is already subscribed is still a success from the reader's point of view.
    if (res.ok || res.status === 409) return json(200, { message: 'Thank you. You are on the list.' })
    return json(502, { message: 'We could not add you just now. Please try again later.' })
  } catch {
    return json(502, { message: 'We could not add you just now. Please try again later.' })
  }
}
