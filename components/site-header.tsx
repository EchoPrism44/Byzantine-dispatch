import Link from 'next/link'
import { getFrontPage } from '../lib/content'
import { AdSlot } from './ad-slot'
import { Brand } from './brand'
import { MainNav, MobileDrawer } from './main-nav'

/** One-row masthead, as in the blueprint: lockup, section navigation, search and the submit button. */
export function SiteHeader() {
  const { breaking } = getFrontPage()
  return (
    <>
      <div className="bz-tess" aria-hidden="true" />
      <header className="site-header">
        <div className="wrap header-row">
          <MobileDrawer />
          <Brand variant="masthead" />
          <span className="header-rule" aria-hidden="true" />
          <MainNav />
          <div className="header-actions">
            <Link href="/search" className="icon-link" aria-label="Search">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
            </Link>
            <Link href="/submit" className="btn btn-line">Submit Your Work</Link>
          </div>
        </div>
      </header>
      <div className="bz-key" aria-hidden="true" />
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
