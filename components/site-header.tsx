import Link from 'next/link'
import { getFrontPage } from '../lib/content'
import { AdSlot } from './ad-slot'
import { Brand } from './brand'
import { MainNav, MobileDrawer } from './main-nav'
import { Today } from './today'

/** Two-tier masthead: date, search and newsletter; centred wordmark; section navigation. */
export function SiteHeader() {
  const { breaking } = getFrontPage()
  return (
    <>
      <header className="site-header">
        <div className="wrap header-top">
          <Today />
          <div className="right">
            <Link href="/search" className="hide-sm">Search</Link>
            <Link href="/newsletter">Newsletter</Link>
          </div>
        </div>
        <div className="wrap header-main">
          <MobileDrawer />
          <Brand />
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
