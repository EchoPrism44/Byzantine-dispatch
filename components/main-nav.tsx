'use client'

import { visibleLink } from '../lib/email-features'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SECTIONS } from '../lib/taxonomy'

const MORE = [
  { href: '/topics', name: 'Topics' },
  { href: '/contributors', name: 'Contributors' },
  { href: '/submit', name: 'Submit your work' },
  { href: '/newsletter', name: 'Newsletter' },
  { href: '/about', name: 'About' },
].filter(visibleLink)

function useMenu() {
  const ref = useRef<HTMLDetailsElement>(null)
  const path = usePathname()
  useEffect(() => {
    const menu = ref.current
    if (!menu) return
    function close() {
      if (menu?.open) menu.open = false
    }
    function outside(event: Event) {
      if (event.target instanceof Node && !menu?.contains(event.target)) close()
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && menu?.open) {
        close()
        menu.querySelector('summary')?.focus()
      }
    }
    close()
    const mobile = window.matchMedia('(max-width: 1240px)')
    mobile.addEventListener('change', close)
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      mobile.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [path])
  return ref
}

function closeOnLink(event: React.MouseEvent<HTMLDetailsElement>) {
  if (event.target instanceof Element && event.target.closest('a')) event.currentTarget.open = false
}

/** Section navigation with a "More" menu (no JavaScript needed to open it). */
export function MainNav() {
  const menu = useMenu()
  const pathname = usePathname()
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined)
  return (
    <nav className="main-nav" aria-label="Sections">
      <ul>
        {SECTIONS.map((s) => (
          <li key={s.slug}><Link href={`/${s.slug}`} aria-current={current(`/${s.slug}`)}>{s.name}</Link></li>
        ))}
        <li>
          <details ref={menu} onClick={closeOnLink} className="more">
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
  const menu = useMenu()
  return (
    <details ref={menu} onClick={closeOnLink} className="drawer menu-toggle">
      <summary aria-label="Menu">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /><path className="close-icon" d="M5 5l14 14M19 5 5 19" /></svg>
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
