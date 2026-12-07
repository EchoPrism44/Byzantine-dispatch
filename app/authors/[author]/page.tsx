import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Empty, StoryRow } from '../../../components/story'
import { getArticlesByAuthor, getAuthor, getAuthors } from '../../../lib/content'
import { absoluteUrl } from '../../../lib/site'

export const dynamicParams = false
export function generateStaticParams() {
  const authors = getAuthors()
  return authors.length ? authors.map((a) => ({ author: a.slug })) : [{ author: 'editorial-team' }]
}

export async function generateMetadata({ params }: { params: Promise<{ author: string }> }): Promise<Metadata> {
  const a = getAuthor((await params).author)
  if (!a) return { robots: { index: false } }
  return { title: a.name, description: a.bio || `Writing by ${a.name} for Byzantine Dispatch.`, alternates: { canonical: `/authors/${a.slug}` }, robots: getArticlesByAuthor(a.slug).length ? undefined : { index: false, follow: true } }
}

export default async function AuthorPage({ params }: { params: Promise<{ author: string }> }) {
  const a = getAuthor((await params).author)
  if (!a) notFound()
  const articles = getArticlesByAuthor(a.slug)
  const jsonLd = { '@context': 'https://schema.org', '@type': 'Person', name: a.name, jobTitle: a.role, description: a.bio, url: absoluteUrl(`/authors/${a.slug}`), sameAs: a.links.map((l) => l.url) }
  return (
    <div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="author-head">
        {a.image ? <img className="avatar" src={a.image} alt="" /> : <span className="avatar" aria-hidden="true">{a.name.charAt(0)}</span>}
        <div>
          {a.role && <span className="eyebrow">{a.role}</span>}
          <h1>{a.name}</h1>
          {a.bio && <p>{a.bio}</p>}
          {a.expertise.length > 0 && <p className="meta" style={{ marginTop: 10 }}>Expertise: {a.expertise.join(' · ')}</p>}
          {a.links.length > 0 && <div className="author-links">{a.links.map((l) => <a key={l.url} href={l.url} rel="me noopener noreferrer" target="_blank">{l.label}</a>)}</div>}
          {a.disclosures && <p className="meta" style={{ marginTop: 10 }}>Disclosures: {a.disclosures}</p>}
        </div>
      </header>
      <div className="listing">
        <div>{articles.length ? articles.map((x) => <StoryRow key={x.slug} article={x} />) : <Empty title="No published work yet" text="Pieces by this author will appear here." />}</div>
      </div>
    </div>
  )
}
