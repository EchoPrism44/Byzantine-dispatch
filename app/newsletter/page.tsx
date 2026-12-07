import { NewsletterForm } from '../../components/newsletter-form'
import { StaticPage, pageMetadata } from '../../components/static-page'

export const metadata = pageMetadata('newsletter')

export default function NewsletterPage() {
  return (
    <StaticPage slug="newsletter">
      <div style={{ marginTop: 28, maxWidth: 560 }}><NewsletterForm /></div>
    </StaticPage>
  )
}
