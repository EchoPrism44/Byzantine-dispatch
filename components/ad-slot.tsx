import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { getAdSlot, type AdSlotId } from '../lib/content'

/**
 * An advertising placement, controlled from the newsroom (Advertising screen → content/ads.json).
 * Modes: off (renders nothing), house (our own promo, or the animated "advertise here" space),
 * sponsor (image + link, between optional dates).
 * Sponsors are always labelled "Advertisement"; space is reserved so the page never jumps.
 */
const PROMOS = {
  newsletter: { title: 'The Byzantine Dispatch newsletter', text: 'The week’s most important stories, research and perspectives. Free, every week.', href: '/newsletter', cta: 'Subscribe' },
  submit: { title: 'Write for Byzantine Dispatch', text: 'Have research, analysis or a fresh perspective? We publish independent voices. No audience required.', href: '/submit', cta: 'Submit your work' },
} as const

/** The wide 970×90 spaces, which also take a phone-sized 320×100 creative. */
const WIDE = new Set<AdSlotId>(['header', 'footer', 'feed'])
/** 48 tesserae, laid in a scrambled order so the mosaic assembles piece by piece. */
const TILES = Array.from({ length: 48 }, (_, i) => (i * 29) % 48)

export function AdSlot({ id, stacked = false }: { id: AdSlotId; stacked?: boolean }) {
  const slot = getAdSlot(id)
  if (slot.mode === 'off') return null
  if (slot.mode === 'house') return frame(id, slot.promo === 'advertise' ? <OpenSpace id={id} /> : <HousePromo promo={PROMOS[slot.promo]} stacked={stacked} />)
  const mobile = WIDE.has(id) ? slot.mobileImage : undefined
  const img = <img src={slot.image} alt={slot.alt || slot.name} loading="lazy" />
  return frame(
    id,
    <div className={`ad-box ad-sponsor${mobile ? ' has-mobile' : ''}`} data-slot={id}>
      <span className="ad-label">Advertisement</span>
      <a className="ad-frame" href={slot.link} target="_blank" rel="sponsored noopener noreferrer">
        {mobile ? (
          <picture>
            <source media="(max-width: 639px)" srcSet={mobile} />
            {img}
          </picture>
        ) : (
          img
        )}
      </a>
    </div>,
  )
}

function HousePromo({ promo, stacked }: { promo: (typeof PROMOS)[keyof typeof PROMOS]; stacked: boolean }) {
  return (
    <div className="ad-box ad-house">
      <span className="ad-label">From the editors</span>
      <div className={`house ${stacked ? 'stack' : ''}`.trim()}>
        <div>
          <strong>{promo.title}</strong>
          <p>{promo.text}</p>
        </div>
        <Link href={promo.href} className="btn btn-line">{promo.cta} →</Link>
      </div>
    </div>
  )
}

/** An unsold space: a Byzantine mosaic that lays itself tile by tile, inviting advertisers to enquire. */
function OpenSpace({ id }: { id: AdSlotId }) {
  const wide = WIDE.has(id)
  return (
    <div className={`ad-box ad-sponsor ad-open${wide ? ' has-mobile' : ''}`} data-slot={id}>
      <span className="ad-label">Advertising space</span>
      <Link className="ad-frame" href="/contact">
        <span className="ad-tiles" aria-hidden="true">
          {TILES.map((order, i) => <i key={i} style={{ '--o': order } as CSSProperties} />)}
        </span>
        <span className="ad-open-copy">
          <strong>Your Brand Here</strong>
          <span>{wide ? <><b className="sz-desk">970×90</b><b className="sz-phone">320×100</b></> : '300×250'} · Advertise with us →</span>
        </span>
      </Link>
    </div>
  )
}

function frame(id: AdSlotId, inner: ReactNode) {
  if (id === 'header' || id === 'footer') return <div className={`ad ad-${id}`}><div className="wrap">{inner}</div></div>
  return <div className={`ad ad-${id}`}>{inner}</div>
}
