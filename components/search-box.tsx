'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

type Item = { url: string; title: string; standfirst: string; section: string; topics: string[]; date: string }

/** Searches the static index (/search-index.json) in the browser; no server or database needed. */
export function SearchBox() {
  const [items, setItems] = useState<Item[] | null>(null)
  const [query, setQuery] = useState('')
  useEffect(() => {
    fetch('/search-index.json').then((r) => r.json()).then(setItems).catch(() => setItems([]))
    const q = new URLSearchParams(window.location.search).get('q')
    if (q) queueMicrotask(() => setQuery(q))
  }, [])
  const results = useMemo(() => {
    if (!items) return []
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return items
    return items
      .map((it) => {
        const hay = `${it.title} ${it.standfirst} ${it.section} ${it.topics.join(' ')}`.toLowerCase()
        const ok = words.every((w) => hay.includes(w))
        return { it, score: ok ? words.filter((w) => it.title.toLowerCase().includes(w)).length + 1 : 0 }
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.it)
  }, [items, query])
  return (
    <div style={{ display: 'grid', gap: 14, maxWidth: 820, padding: '32px 0 48px' }}>
      <label className="sr-only" htmlFor="q">Search</label>
      <input id="q" type="search" className="search-input" placeholder="Search stories, research and topics…" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
      <p className="meta" aria-live="polite">{items === null ? 'Loading…' : query ? `${results.length} result${results.length === 1 ? '' : 's'}` : `${items.length} published pieces`}</p>
      <div>
        {results.map((r) => (
          <article key={r.url} className="story-row" style={{ gridTemplateColumns: '1fr' }}>
            <div>
              <span className="label">{r.section}</span>
              <h3><Link href={r.url}>{r.title}</Link></h3>
              {r.standfirst && <p>{r.standfirst}</p>}
              <div className="meta"><span className="mono">{r.date}</span></div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
