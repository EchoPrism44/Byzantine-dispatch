import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="wrap">
      <header className="page-head">
        <span className="eyebrow ruled">404</span>
        <h1>Page not found</h1>
        <p>That page doesn’t exist, or it has moved.</p>
      </header>
      <p style={{ padding: '28px 0 56px' }}><Link href="/" className="btn btn-line">Back to the front page</Link></p>
    </div>
  )
}
