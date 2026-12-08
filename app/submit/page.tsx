import { StaticPage, pageMetadata } from '../../components/static-page'
import { SubmissionForm } from '../../components/submission-form'

export const metadata = pageMetadata('submit')

export default function SubmitPage() {
  return (
    <StaticPage slug="submit" tone="dark">
      <section className="form-panel">
        <h2>Your submission</h2>
        <SubmissionForm />
      </section>
      <p className="form-note" style={{ marginTop: 18 }}>Security disclosures: please don’t use this form for unpatched vulnerabilities. Email the editors and we will arrange a private channel.</p>
    </StaticPage>
  )
}
