import Link from 'next/link'
import { getFrontPage } from '../lib/content'
import { AdSlot } from './ad-slot'
import { Brand } from './brand'
import { MainNav, MobileDrawer } from './main-nav'
import { Today } from './today'

/** Newspaper masthead: date bar; centred lockup between the strapline and the submit button; gold-ruled section navigation. */
export function SiteHeader() {
  const { breaking } = getFrontPage()
  return (
    <>
      <header className="site-header">
        <div className="header-top">
          <div className="wrap">
            <Today />
            <div className="right">
              <Link href="/search" className="hide-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                Search
              </Link>
              <Link href="/newsletter">Newsletter</Link>
            </div>
          </div>
        </div>
        <div className="wrap header-main">
          <MobileDrawer />
          <p className="strapline">The Intersection of Crypto, Capital &amp; Ideas</p>
          <Brand variant="masthead" />
          <div className="cta"><Link href="/submit" className="btn btn-line">Submit Your Work</Link></div>
        </div>
        <MainNav />
      </header>
      {breaking && (
        <div className="breaking" role="status">
          <div className="wrap">
            <strong>Breaking</strong>
            {breaking.link ? <Link href={breaking.link}>{breaking.text}</Link> : <span>{breaking.text}</span>}
          </div>
        </div>
      )}
      <AdSlot id="header" />
    </>
  )
}
