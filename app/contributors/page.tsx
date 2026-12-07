import type { Metadata } from 'next'
import Link from 'next/link'
import { getArticlesByAuthor, getPublishedAuthors } from '../../lib/content'

export const metadata: Metadata = { title: 'Contributors', description: 'The writers and researchers published in Byzantine Dispatch, and how to join them.', alternates: { canonical: '/contributors' } }

export default function ContributorsPage() {
  const authors = getPublishedAuthors()
  return (
    <div className="wrap">
      <header className="page-head">
        <span className="eyebrow ruled">Contributors</span>
        <h1>Our contributors</h1>
        <p>Independent writers, researchers, developers and informed thinkers. Every published contributor has a permanent author page.</p>
      </header>
      {authors.length > 0 ? (
        <div className="directory">
          {authors.map((a) => (
            <Link key={a.slug} href={`/authors/${a.slug}`}>
              {a.image ? <img className="avatar" src={a.image} alt="" /> : <span className="avatar" aria-hidden="true">{a.name.charAt(0)}</span>}
              <div><strong>{a.name}</strong><div className="meta">{a.role ?? 'Contributor'} · {getArticlesByAuthor(a.slug).length} published</div></div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty" style={{ margin: '32px 0' }}><h3>The first contributors are being published</h3><p>Profiles appear here as pieces go live.</p></div>
      )}
      <div className="journal" style={{ margin: '0 0 48px' }}>
        <h2>Write for Byzantine Dispatch</h2>
        <p>Have research, an analysis or a fresh perspective? We welcome submissions from independent writers, researchers and analysts. No audience required.</p>
        <Link href="/submit" className="btn btn-gold">Submit Your Work →</Link>
      </div>
    </div>
  )
}
