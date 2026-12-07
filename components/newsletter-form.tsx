'use client'

import { useState, type FormEvent } from 'react'

type State = { kind: 'idle' | 'sending' | 'ok' | 'error'; message: string }

/** Newsletter signup. Posts to the Cloudflare Pages Function at /api/subscribe (Resend). */
export function NewsletterForm({ label = 'Subscribe' }: { label?: string }) {
  const [state, setState] = useState<State>({ kind: 'idle', message: 'Free. One email a week. Unsubscribe any time.' })
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setState({ kind: 'sending', message: 'Subscribing…' })
    try {
      const res = await fetch('/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: form.get('email'), company: form.get('company') }) })
      const data = (await res.json().catch(() => ({}))) as { message?: string }
      setState(res.ok ? { kind: 'ok', message: data.message ?? 'Check your inbox to confirm.' } : { kind: 'error', message: data.message ?? 'Something went wrong. Please try again.' })
    } catch {
      setState({ kind: 'error', message: 'Could not reach the server. Please try again.' })
    }
  }
  return (
    <form className="subscribe" onSubmit={submit}>
      <label className="sr-only" htmlFor="nl-email">Email address</label>
      <input id="nl-email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
      <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" className="btn btn-gold" disabled={state.kind === 'sending'}>{label}</button>
      <p className="form-note" role="status" data-state={state.kind}>{state.message}</p>
    </form>
  )
}
