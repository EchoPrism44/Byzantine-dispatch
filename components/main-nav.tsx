'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SECTIONS } from '../lib/taxonomy'

const MORE = [
  { href: '/topics', name: 'Topics' },
  { href: '/contributors', name: 'Contributors' },
  { href: '/submit', name: 'Submit your work' },
  { href: '/newsletter', name: 'Newsletter' },
  { href: '/about', name: 'About' },
]

/** Section navigation with a "More" menu (no JavaScript needed to open it). */
export function MainNav() {
  const pathname = usePathname()
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined)
  return (
    <nav className="main-nav" aria-label="Sections">
      <ul className="wrap">
        {SECTIONS.map((s) => (
          <li key={s.slug}><Link href={`/${s.slug}`} aria-current={current(`/${s.slug}`)}>{s.name}</Link></li>
        ))}
        <li>
          <details className="more">
            <summary>More</summary>
            <div className="more-menu">
              {MORE.map((m) => <Link key={m.href} href={m.href}>{m.name}</Link>)}
            </div>
          </details>
        </li>
      </ul>
    </nav>
  )
}

export function MobileDrawer() {
  return (
    <details className="drawer menu-toggle">
      <summary aria-label="Open menu">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
      </summary>
      <div className="drawer-panel">
        <Link href="/search">Search</Link>
        <hr />
        {SECTIONS.map((s) => <Link key={s.slug} href={`/${s.slug}`}>{s.name}</Link>)}
        <hr />
        {MORE.map((m) => <Link key={m.href} href={m.href}>{m.name}</Link>)}
      </div>
    </details>
  )
}
