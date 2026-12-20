import { visibleLink } from '../lib/email-features'
import Link from 'next/link'
import { getAdSlot } from '../lib/content'
import { SITE } from '../lib/site'
import { SECTIONS } from '../lib/taxonomy'
import { AdSlot } from './ad-slot'
import { Brand } from './brand'
import { HideOnPaths } from './hide-on-paths'

const PUBLICATION = [
  { href: '/about', name: 'About' },
  { href: '/contributors', name: 'Contributors' },
  { href: '/submit', name: 'Submit your work' },
  { href: '/newsletter', name: 'Newsletter' },
  { href: '/topics', name: 'Topics' },
  { href: '/contact', name: 'Contact' },
].filter(visibleLink)
const STANDARDS = [
  { href: '/editorial-standards', name: 'Editorial standards' },
  { href: '/research-methodology', name: 'Research methodology' },
  { href: '/corrections', name: 'Corrections' },
  { href: '/ai-policy', name: 'AI policy' },
  { href: '/advertising-disclosure', name: 'Advertising disclosure' },
  { href: '/privacy', name: 'Privacy' },
  { href: '/terms', name: 'Terms' },
  { href: '/disclaimer', name: 'Disclaimer' },
]

/** Pages that already carry the same call to action as a house promo (the home page has its own Join our journal box). */
const PROMO_HOME = { submit: ['/', '/submit'], newsletter: ['/newsletter'], advertise: ['/contact'] } as const

export function SiteFooter() {
  const slot = getAdSlot('footer')
  return (
    <>
      <HideOnPaths paths={slot.mode === 'house' ? [...PROMO_HOME[slot.promo]] : []}>
        <AdSlot id="footer" />
      </HideOnPaths>
      <div className="bz-tess" aria-hidden="true" />
      <footer className="site-footer">
        <div className="wrap footer-main">
          <Brand variant="footer" />
          <span className="footer-rule" aria-hidden="true" />
          <p className="footer-strap">The Intersection of Crypto, Capital &amp; Ideas.</p>
          <nav className="footer-sections" aria-label="Sections">
            {SECTIONS.map((s) => <Link key={s.slug} href={`/${s.slug}`}>{s.name}</Link>)}
          </nav>
          <a className="footer-icon" href="/rss.xml" aria-label="RSS feed" title="RSS feed">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14" /><circle cx="6" cy="18" r="1.4" fill="currentColor" /></svg>
          </a>
        </div>
        <div className="wrap footer-links">
          <nav aria-label="Publication">{PUBLICATION.map((l) => <Link key={l.href} href={l.href}>{l.name}</Link>)}</nav>
          <nav aria-label="Standards">{STANDARDS.map((l) => <Link key={l.href} href={l.href}>{l.name}</Link>)}</nav>
        </div>
        <div className="wrap footer-legal">
          <span>© {new Date().getFullYear()} {SITE.name}. {SITE.tagline} Journalism and research only; nothing published here is financial advice.</span>
        </div>
      </footer>
    </>
  )
}
