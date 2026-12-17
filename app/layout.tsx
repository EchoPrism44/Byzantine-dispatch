import type { Metadata, Viewport } from 'next'
import { Cinzel, Cormorant_Garamond, IBM_Plex_Mono, Inter } from 'next/font/google'
import { SiteFooter } from '../components/site-footer'
import { SiteHeader } from '../components/site-header'
import { SITE } from '../lib/site'
import './globals.css'

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], style: ['normal', 'italic'], display: 'swap', variable: '--font-serif-src' })
const display = Cinzel({ subsets: ['latin'], weight: ['500', '600', '700'], display: 'swap', variable: '--font-display-src' })
const sans = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-sans-src' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-mono-src' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  description: SITE.description,
  alternates: { canonical: '/', types: { 'application/rss+xml': [{ url: '/rss.xml', title: SITE.name }] } },
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }] },
  openGraph: { type: 'website', siteName: SITE.name, locale: SITE.locale, url: SITE.url, title: SITE.name, description: SITE.description },
  twitter: { card: 'summary_large_image', title: SITE.name, description: SITE.description },
}

export const viewport: Viewport = { themeColor: '#0b0b0c', colorScheme: 'dark' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${serif.variable} ${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
