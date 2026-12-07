'use client'

import { useState, type FormEvent } from 'react'

type State = { kind: 'idle' | 'sending' | 'ok' | 'error'; message: string }
// Keep in step with TYPES in functions/api/submit.ts
const TYPES = ['News tip', 'Article', 'Research', 'Analysis', 'Opinion / essay', 'Explainer', 'Interview pitch']

/** Contributor submissions. Posts to /api/submit (Cloudflare Pages Function), which emails the editors. */
export function SubmissionForm() {
  const [state, setState] = useState<State>({ kind: 'idle', message: '' })
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget).entries())
    setState({ kind: 'sending', message: 'Sending…' })
    try {
      const res = await fetch('/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
      const body = (await res.json().catch(() => ({}))) as { message?: string }
      if (res.ok) {
        event.currentTarget?.reset?.()
        setState({ kind: 'ok', message: body.message ?? 'Thank you. We have received your submission and will reply by email.' })
      } else setState({ kind: 'error', message: body.message ?? 'Something went wrong. Please try again.' })
    } catch {
      setState({ kind: 'error', message: 'Could not reach the server. Please try again.' })
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      <label>Name<input name="name" required autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Submission type
        <select name="type" required defaultValue="">
          <option value="" disabled>Choose one</option>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label>Proposed title<input name="title" required maxLength={200} /></label>
      <label>Summary <span className="hint">What is it, why does it matter, and what is new? (up to 300 words)</span><textarea name="summary" required maxLength={3000} /></label>
      <label>Link to your draft or document <span className="hint">Google Doc, Notion, PDF or similar, shared so we can view it</span><input name="link" type="url" placeholder="https://" /></label>
      <label>Methodology and data sources <span className="hint">For research and analysis</span><textarea name="methodology" maxLength={3000} style={{ minHeight: 90 }} /></label>
      <label>Conflicts of interest and funding <span className="hint">Holdings, employers, sponsors or anyone who paid for this work</span><textarea name="conflicts" maxLength={2000} style={{ minHeight: 70 }} /></label>
      <label className="check"><input type="checkbox" name="original" value="yes" required /> This is my original, unpublished work and I hold the rights to it.</label>
      <label className="check"><input type="checkbox" name="terms" value="yes" required /> I have read the contributor terms above. Submitting does not guarantee publication or payment.</label>
      <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div><button type="submit" className="btn btn-burgundy" disabled={state.kind === 'sending'}>Send submission</button></div>
      {state.message && <p className="form-note" role="status" data-state={state.kind}>{state.message}</p>}
    </form>
  )
}
