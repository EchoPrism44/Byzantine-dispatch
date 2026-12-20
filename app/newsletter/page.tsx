import { newsletterEnabled } from '../../lib/email-features'
import { PageHero } from '../../components/page-hero'
import { NewsletterForm } from '../../components/newsletter-form'
import { StaticPage, pageMetadata } from '../../components/static-page'

export const metadata = !newsletterEnabled ? { title: "Newsletter", robots: { index: false } } : pageMetadata('newsletter')

export default function NewsletterPage() {
  if (!newsletterEnabled) return (
    <PageHero title="Newsletter" standfirst="Email signups are currently closed. You can follow new stories via RSS.">
      <a className="btn btn-line" href="/rss.xml">Open the RSS feed →</a>
    </PageHero>
  )
  return (
    <StaticPage slug="newsletter">
      <div style={{ marginTop: 28, maxWidth: 560 }}><NewsletterForm /></div>
    </StaticPage>
  )
}
