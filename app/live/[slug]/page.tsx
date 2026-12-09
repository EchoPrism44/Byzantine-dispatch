import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Mdx } from '../../../components/mdx'
import { NewsletterForm } from '../../../components/newsletter-form'
import { TimeAgo } from '../../../components/time-ago'
import { formatDateTime, getAuthor, getLive, getLiveCoverage, liveUrl } from '../../../lib/content'
import { SITE, absoluteUrl } from '../../../lib/site'
import { getSection } from '../../../lib/taxonomy'

export const dynamicParams = false

/** A placeholder keeps the static export valid while there is no live coverage; it renders the 404 page. */
export function generateStaticParams() {
  const live = getLive()
  return live.length ? live.map((l) => ({ slug: l.slug })) : [{ slug: 'coming-soon' }]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const l = getLiveCoverage((await params).slug)
  if (!l) return { robots: { index: false } }
  const title = l.status === 'active' ? `Live: ${l.title}` : l.title
  return {
    title,
    description: l.standfirst,
    alternates: { canonical: liveUrl(l) },
    openGraph: { type: 'article', title, description: l.standfirst, url: absoluteUrl(liveUrl(l)), publishedTime: l.date, modifiedTime: l.updates[0]?.time ?? l.date, images: l.image ? [{ url: l.image, alt: l.imageAlt || l.title }] : undefined },
  }
}

export default async function LiveCoveragePage({ params }: { params: Promise<{ slug: string }> }) {
  const l = getLiveCoverage((await params).slug)
  if (!l) notFound()
  const section = getSection(l.section)
  const authors = l.authors.map((s) => getAuthor(s)).filter((x): x is NonNullable<typeof x> => Boolean(x))
  const active = l.status === 'active'
  const last = l.updates[0]?.time ?? l.date
  const url = absoluteUrl(liveUrl(l))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LiveBlogPosting',
    headline: l.title,
    description: l.standfirst,
    url,
    datePublished: l.date,
    dateModified: last,
    coverageStartTime: l.date,
    ...(active ? {} : { coverageEndTime: last }),
    author: authors.map((p) => ({ '@type': 'Person', name: p.name, url: absoluteUrl(`/authors/${p.slug}`) })),
    publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: absoluteUrl('/favicon.svg') } },
    ...(l.image ? { image: [absoluteUrl(l.image)] } : {}),
    liveBlogUpdate: l.updates.map((u, i) => ({ '@type': 'BlogPosting', headline: u.title || `${l.title}: update`, datePublished: u.time, articleBody: u.text, url: `${url}#u-${l.updates.length - i}` })),
  }

  return (
    <div className="on-ivory">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <article>
        <header className={`wrap article-head live-head${l.image ? '' : ' with-mosaic'}`}>
          <div className="article-head-copy">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/live">Live</Link>
              {section && <><span aria-hidden="true">/</span><Link href={`/${section.slug}`}>{section.name}</Link></>}
            </nav>
            <span className={active ? 'live-badge' : 'live-badge ended'}>{active ? 'Live' : 'Coverage ended'}</span>
            <h1>{l.title}</h1>
            {l.standfirst && <p className="standfirst">{l.standfirst}</p>}
            <div className="byline">
              {authors.length > 0 && <span>By {authors.map((p, i) => <span key={p.slug}>{i > 0 && (i === authors.length - 1 ? ' and ' : ', ')}<Link href={`/authors/${p.slug}`}>{p.name}</Link></span>)}</span>}
              <span>Started <time dateTime={l.date}>{formatDateTime(l.date)}</time></span>
              <span>{active ? 'Last update' : 'Ended'} <TimeAgo date={last} label={formatDateTime(last)} /></span>
            </div>
          </div>
          {!l.image && <div className="article-mosaic" aria-hidden="true"><img src="/brand/art/article-mosaic.webp" alt="" /></div>}
          {l.image && (
            <figure className="hero-figure">
              <div className="frame"><img src={l.image} alt={l.imageAlt ?? ''} /></div>
            </figure>
          )}
        </header>

        <div className="wrap article-grid">
          <div>
            {l.body.trim() && <div className="prose live-summary"><Mdx source={l.body} /></div>}
            {l.updates.length === 0 ? (
              <p className="form-note">The first update will appear here shortly.</p>
            ) : (
              <ol className="live-updates" reversed>
                {l.updates.map((u, i) => {
                  const by = u.author ? getAuthor(u.author) : undefined
                  return (
                    <li key={`${u.time}-${i}`} id={`u-${l.updates.length - i}`}>
                      <time dateTime={u.time}>{formatDateTime(u.time)}</time>
                      {u.title && <h2>{u.title}</h2>}
                      <div className="prose"><Mdx source={u.text} /></div>
                      {by && <p className="live-by">{by.name}</p>}
                    </li>
                  )
                })}
              </ol>
            )}
            <p className="form-note">Times are UTC. Spotted an error? Write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. <Link href="/corrections">Corrections policy</Link></p>
          </div>
          <aside>
            <div className="side-box">
              <h2>The newsletter</h2>
              <p className="form-note" style={{ marginBottom: 10 }}>The week’s most important stories, research and perspectives.</p>
              <NewsletterForm />
            </div>
          </aside>
        </div>
      </article>
    </div>
  )
}
