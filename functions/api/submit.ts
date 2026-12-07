/**
 * POST /api/submit — contributor submissions. Emails the pitch to the editors through Resend,
 * with Reply-To set to the contributor. Nothing is stored on our side.
 */
import { escapeHtml, isEmail, json, readJson, sameOrigin, type Context } from '../../server/http.ts'

// Must match the options in components/submission-form.tsx
const TYPES = new Set(['News tip', 'Article', 'Research', 'Analysis', 'Opinion / essay', 'Explainer', 'Interview pitch'])
const LIMITS = { name: 120, title: 200, summary: 3000, link: 500, methodology: 3000, conflicts: 2000 } as const

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!sameOrigin(request)) return json(403, { message: 'Forbidden.' })
  const data = await readJson(request)
  if (!data) return json(400, { message: 'Invalid request.' })

  if (typeof data.company === 'string' && data.company.trim()) return json(200, { message: 'Thank you. We have received your submission and will reply by email.' })

  const email = typeof data.email === 'string' ? data.email.trim() : ''
  const f = {
    name: str(data.name, LIMITS.name),
    title: str(data.title, LIMITS.title),
    summary: str(data.summary, LIMITS.summary),
    link: str(data.link, LIMITS.link),
    methodology: str(data.methodology, LIMITS.methodology),
    conflicts: str(data.conflicts, LIMITS.conflicts),
    type: str(data.type, 40),
  }

  if (!f.name || !f.title || !f.summary) return json(400, { message: 'Please fill in your name, a title and a summary.' })
  if (!isEmail(email)) return json(400, { message: 'Please enter a valid email address.' })
  if (!TYPES.has(f.type)) return json(400, { message: 'Please choose what kind of piece this is.' })
  if (f.link && !/^https?:\/\//i.test(f.link)) return json(400, { message: 'The link must start with http:// or https://.' })
  if (data.original !== 'yes' || data.terms !== 'yes') return json(400, { message: 'Please confirm the work is original and that you accept the contributor terms.' })

  if (!env.RESEND_API_KEY || !env.SUBMISSIONS_TO || !env.SUBMISSIONS_FROM)
    return json(503, { message: 'Online submissions are not open yet. Please email your pitch to the editors instead.' })

  const rows: [string, string][] = [
    ['Name', f.name], ['Email', email], ['Type', f.type], ['Title', f.title], ['Summary', f.summary],
    ['Link', f.link || '—'], ['Methodology and data', f.methodology || '—'], ['Conflicts and funding', f.conflicts || '—'],
  ]
  const text = rows.map(([k, v]) => `${k}:\n${v}`).join('\n\n')
  const html = `<h2>New submission</h2>${rows.map(([k, v]) => `<p><strong>${k}</strong><br>${escapeHtml(v).replace(/\n/g, '<br>')}</p>`).join('')}`

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: env.SUBMISSIONS_FROM, to: [env.SUBMISSIONS_TO], reply_to: email, subject: `[Submission · ${f.type}] ${f.title.replace(/[\r\n]+/g, ' ')}`, text, html }),
    })
    if (!res.ok) return json(502, { message: 'We could not send your submission just now. Please try again, or email the editors.' })
    return json(200, { message: 'Thank you. We have received your submission and will reply by email.' })
  } catch {
    return json(502, { message: 'We could not send your submission just now. Please try again, or email the editors.' })
  }
}
