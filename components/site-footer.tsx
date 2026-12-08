import Link from 'next/link'
import { getAdSlot } from '../lib/content'
import { SITE } from '../lib/site'
import { SECTIONS } from '../lib/taxonomy'
import { AdSlot } from './ad-slot'
import { Brand } from './brand'
import { FooterColumn } from './footer-column'
import { HideOnPaths } from './hide-on-paths'

const PUBLICATION = [
  { href: '/about', name: 'About' },
  { href: '/contributors', name: 'Contributors' },
  { href: '/submit', name: 'Submit your work' },
  { href: '/newsletter', name: 'Newsletter' },
  { href: '/topics', name: 'Topics' },
  { href: '/contact', name: 'Contact' },
]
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
const PROMO_HOME = { submit: ['/', '/submit'], newsletter: ['/newsletter'] } as const

export function SiteFooter() {
  const slot = getAdSlot('footer')
  return (
    <>
      <HideOnPaths paths={slot.mode === 'house' ? [...PROMO_HOME[slot.promo]] : []}>
        <AdSlot id="footer" />
      </HideOnPaths>
      <div className="bz-key" aria-hidden="true" />
      <div className="bz-tess" aria-hidden="true" />
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-about">
            <Brand variant="footer" />
            <p className="footer-tagline">{SITE.tagline}</p>
            <p>{SITE.description}</p>
          </div>
          <FooterColumn title="Sections">
            <ul>{SECTIONS.map((s) => <li key={s.slug}><Link href={`/${s.slug}`}>{s.name}</Link></li>)}</ul>
          </FooterColumn>
          <FooterColumn title="Publication">
            <ul>{PUBLICATION.map((l) => <li key={l.href}><Link href={l.href}>{l.name}</Link></li>)}</ul>
          </FooterColumn>
          <FooterColumn title="Standards">
            <ul>{STANDARDS.map((l) => <li key={l.href}><Link href={l.href}>{l.name}</Link></li>)}</ul>
          </FooterColumn>
        </div>
        <div className="wrap footer-legal">
          <span>© {new Date().getFullYear()} {SITE.name}. Journalism and research only; nothing published here is financial advice.</span>
          <span><a href="/rss.xml">RSS</a></span>
        </div>
      </footer>
    </>
  )
}
