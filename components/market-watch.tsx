'use client'

import { useEffect, useState } from 'react'

/**
 * Market Watch: spot prices loaded in the reader's browser from CoinGecko's free public API, with attribution
 * and the time CoinGecko last updated them. Nothing is stored or estimated: until real prices arrive, or if the
 * request fails, the block renders nothing at all.
 */
const COINS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
] as const

const URL = `https://api.coingecko.com/api/v3/simple/price?ids=${COINS.map((c) => c.id).join(',')}&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true`

type Quote = { usd: number; usd_24h_change?: number; last_updated_at?: number }
type Row = { symbol: string; name: string; price: number; change?: number }

const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n >= 100 ? 0 : n >= 1 ? 2 : 4 })

export function MarketWatch() {
  const [data, setData] = useState<{ rows: Row[]; updated: number } | null>(null)

  useEffect(() => {
    const ctrl = new AbortController()
    fetch(URL, { signal: ctrl.signal, headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((json: Record<string, Quote>) => {
        const rows = COINS.flatMap((c) => {
          const q = json[c.id]
          return q && Number.isFinite(q.usd) && q.usd > 0 ? [{ symbol: c.symbol, name: c.name, price: q.usd, change: Number.isFinite(q.usd_24h_change) ? q.usd_24h_change : undefined }] : []
        })
        const updated = Math.max(...COINS.map((c) => json[c.id]?.last_updated_at ?? 0))
        // Show only a complete, recent set (no stale or partial board)
        if (rows.length === COINS.length && updated > 0 && Date.now() / 1000 - updated < 3600) setData({ rows, updated })
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [])

  if (!data) return null
  const time = new Date(data.updated * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
  return (
    <section className="market-watch" aria-labelledby="h-markets-watch">
      <div className="wrap">
        <div className="band-head"><h2 id="h-markets-watch">Market watch</h2><span className="rule" /></div>
        <ul>
          {data.rows.map((r) => (
            <li key={r.symbol}>
              <span className="mw-name"><strong>{r.symbol}</strong> {r.name}</span>
              <span className="mw-price">{usd(r.price)}</span>
              {r.change !== undefined && (
                <span className={r.change >= 0 ? 'mw-change up' : 'mw-change down'}>
                  {r.change >= 0 ? '▲' : '▼'} {Math.abs(r.change).toFixed(2)}%
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="mw-note">
          Prices in US dollars, 24-hour change. Data: <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer">CoinGecko</a>, updated {time} UTC. Not investment advice.
        </p>
      </div>
    </section>
  )
}
