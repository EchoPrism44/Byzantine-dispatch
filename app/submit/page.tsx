import { StaticPage, pageMetadata } from '../../components/static-page'
import { SubmissionForm } from '../../components/submission-form'

export const metadata = pageMetadata('submit')

export default function SubmitPage() {
  return (
    <StaticPage slug="submit">
      <h2 style={{ font: '500 30px var(--serif)', margin: '36px 0 16px' }}>Your submission</h2>
      <SubmissionForm />
      <p className="form-note" style={{ marginTop: 18 }}>Security disclosures: please don’t use this form for unpatched vulnerabilities. Email the editors and we will arrange a private channel.</p>
    </StaticPage>
  )
}
