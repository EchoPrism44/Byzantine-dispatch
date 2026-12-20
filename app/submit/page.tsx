import { submissionsEnabled } from '../../lib/email-features'
import { PageHero } from '../../components/page-hero'
import Link from 'next/link'
import { StaticPage, pageMetadata } from '../../components/static-page'
import { SubmissionForm } from '../../components/submission-form'

export const metadata = !submissionsEnabled ? { title: "Contributions", robots: { index: false } } : pageMetadata('submit')

export default function SubmitPage() {
  if (!submissionsEnabled) return (
    <PageHero title="Contributions" standfirst="Online submissions are currently closed.">
      <a className="btn btn-line" href="/editorial-standards">Read our editorial standards →</a>
    </PageHero>
  )
  return (
    <StaticPage
      slug="submit"
      tone="dark"
      art="arc"
      actions={
        <>
          <a href="#submission" className="btn btn-gold">Submit Your Work →</a>
          <p className="hero-guidelines"><strong>Our guidelines.</strong> Read our <Link href="/editorial-standards">editorial standards</Link> before submitting.</p>
        </>
      }
    >
      <section className="form-panel" id="submission">
        <h2>Your submission</h2>
        <SubmissionForm />
      </section>
      <p className="form-note" style={{ marginTop: 18 }}>Security disclosures: please don’t use this form for unpatched vulnerabilities. Email the editors and we will arrange a private channel.</p>
    </StaticPage>
  )
}
