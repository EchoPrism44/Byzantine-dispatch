import Link from 'next/link'
import { getAdSlot, type AdSlotId } from '../lib/content'

/**
 * An advertising placement, controlled from the newsroom (Advertising screen → content/ads.json).
 * Modes: off (renders nothing), house (our own promo), sponsor (image + link, between optional dates).
 * Sponsors are always labelled "Advertisement"; space is reserved so the page never jumps.
 */
const PROMOS = {
  newsletter: { title: 'The Byzantine Dispatch newsletter', text: 'The week’s most important stories, research and perspectives. Free, every week.', href: '/newsletter', cta: 'Subscribe' },
  submit: { title: 'Write for Byzantine Dispatch', text: 'Have research, analysis or a fresh perspective? We publish independent voices. No audience required.', href: '/submit', cta: 'Submit your work' },
} as const

export function AdSlot({ id, stacked = false }: { id: AdSlotId; stacked?: boolean }) {
  const slot = getAdSlot(id)
  if (slot.mode === 'off') return null
  const inner =
    slot.mode === 'sponsor' ? (
      <div className="ad-box ad-sponsor" data-slot={id}>
        <span className="ad-label">Advertisement</span>
        <a className="ad-frame" href={slot.link} target="_blank" rel="sponsored noopener noreferrer">
          <img src={slot.image} alt={slot.alt || slot.name} loading="lazy" />
        </a>
      </div>
    ) : (
      <div className="ad-box ad-house" data-slot={id}>
        <span className="ad-label">From the editors</span>
        <div className={`house ${stacked ? 'stack' : ''}`.trim()}>
          <div>
            <strong>{PROMOS[slot.promo].title}</strong>
            <p>{PROMOS[slot.promo].text}</p>
          </div>
          <Link href={PROMOS[slot.promo].href} className="btn btn-line">{PROMOS[slot.promo].cta} →</Link>
        </div>
      </div>
    )
  if (id === 'header' || id === 'footer') return <div className={`ad ad-${id}`}><div className="wrap">{inner}</div></div>
  return <div className={`ad ad-${id}`}>{inner}</div>
}
