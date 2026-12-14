'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { dispatch } from '../lib/dispatch'

type Snapshot = ReturnType<typeof dispatch>

export function NewsAlert({ initial }: { initial: Snapshot }) {
  const [snapshot, setSnapshot] = useState(initial)
  const pathname = usePathname()
  useEffect(() => {
    const controller = new AbortController()
    let pending = false
    async function check() {
      if (document.hidden || pending) return
      pending = true
      try {
        const response = await fetch('/dispatch.json', { cache: 'no-store', signal: controller.signal })
        if (!response.ok) return
        const next: Snapshot = await response.json()
        if (typeof next.version === 'string' && (next.breaking === null || typeof next.breaking?.text === 'string')) {
          setSnapshot(next)
        }
      } catch {
        // Keep the last published alert while offline.
      } finally {
        pending = false
      }
    }
    const timer = window.setInterval(check, 60000)
    document.addEventListener('visibilitychange', check)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  const { breaking, version } = snapshot
  const changed = pathname === '/' && version !== initial.version
  return (
    <div role="status" aria-live="polite">
      {breaking && <div className="breaking">
        <div className="wrap">
          <strong>Breaking</strong>
          {breaking.link ? <a href={breaking.link}>{breaking.text}</a> : <span>{breaking.text}</span>}
        </div>
      </div>}
      {changed && <div className="refresh-news">
        <button type="button" onClick={() => window.location.reload()}>New headlines · Refresh front page ↑</button>
      </div>}
    </div>
  )
}
