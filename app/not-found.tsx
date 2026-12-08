import { PageHero } from '../components/page-hero'
import Link from 'next/link'

export default function NotFound() {
  return (
    <>
      <PageHero eyebrow="404" title="Page not found" standfirst="That page doesn’t exist, or it has moved." art="lattice" />
      <div className="wrap">
      <p style={{ padding: '28px 0 56px' }}><Link href="/" className="btn btn-line">Back to the front page</Link></p>
      </div>
    </>
  )
}
