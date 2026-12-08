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
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <section className="author-hero">
        <img className="page-hero-art" src="/brand/art/bust.webp" alt="" aria-hidden="true" />
        <div className="wrap author-head">
        {a.image ? <img className="avatar ring" src={a.image} alt="" /> : <span className="avatar ring" aria-hidden="true">{a.name.charAt(0)}</span>}
        <div>
          {a.role && <span className="eyebrow">{a.role}</span>}
          <h1>{a.name}</h1>
          {a.bio && <p>{a.bio}</p>}
          {a.expertise.length > 0 && <p className="meta" style={{ marginTop: 10 }}><span>Expertise: {a.expertise.join(' · ')}</span></p>}
          {a.links.length > 0 && <div className="author-links">{a.links.map((l) => <a key={l.url} href={l.url} rel="me noopener noreferrer" target="_blank">{l.label}</a>)}</div>}
          {a.disclosures && <p className="meta" style={{ marginTop: 10 }}><span>Disclosures: {a.disclosures}</span></p>}
        </div>
        </div>
      </section>
      <div className="wrap">
        <div className="band-head author-articles"><h2>Articles</h2><span className="rule" /></div>
        <div className="listing listing-full">
          <div>{articles.length ? articles.map((x) => <StoryRow key={x.slug} article={x} />) : <Empty title="No published work yet" text="Pieces by this author will appear here." />}</div>
        </div>
      </div>
    </>
  )
}
