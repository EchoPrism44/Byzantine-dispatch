import { submissionsEnabled } from '../../lib/email-features'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '../../components/page-hero'
import { getArticlesByAuthor, getPublishedAuthors } from '../../lib/content'

export const metadata: Metadata = { title: 'Contributors', description: 'The writers and researchers published in Byzantine Dispatch.', alternates: { canonical: '/contributors' } }

export default function ContributorsPage() {
  const authors = getPublishedAuthors()
  return (
    <>
      <PageHero title="Contributors" standfirst="Writers, researchers and thinkers. Every published contributor has a permanent author page." />
      <div className="wrap">
        {authors.length > 0 ? (
          <div className="directory">
            {authors.map((a) => (
              <Link key={a.slug} href={`/authors/${a.slug}`}>
                {a.image ? <img className="avatar ring" src={a.image} alt="" /> : <span className="avatar ring" aria-hidden="true">{a.name.charAt(0)}</span>}
                <strong>{a.name}</strong>
                <span className="directory-role">{a.role ?? 'Contributor'}</span>
                <span className="meta"><span>{getArticlesByAuthor(a.slug).length} published</span></span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty" style={{ margin: '32px 0' }}><h3>Contributor profiles coming soon</h3><p>Profiles appear here as pieces go live.</p></div>
        )}
        {submissionsEnabled && <p className="directory-join"><Link href="/submit" className="btn btn-line">Join our contributors →</Link></p>}
      </div>
    </>
  )
}
