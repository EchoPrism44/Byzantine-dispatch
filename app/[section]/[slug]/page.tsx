import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AdSlot } from '../../../components/ad-slot'
import { Mdx, withInArticleSlot } from '../../../components/mdx'
import { NewsletterForm } from '../../../components/newsletter-form'
import { StoryCard, StoryLabel } from '../../../components/story'
import { articleUrl, formatDate, getAdSlot, getArticles, getAuthor, getRelated } from '../../../lib/content'
import { SITE, absoluteUrl } from '../../../lib/site'
import { getSection, getTopic } from '../../../lib/taxonomy'

export const dynamicParams = false

/** A placeholder keeps the static export valid while no articles are published; it renders the 404 page. */
const PLACEHOLDER = { section: 'news', slug: 'coming-soon' }
export function generateStaticParams() {
  const articles = getArticles()
  return articles.length ? articles.map((a) => ({ section: a.section, slug: a.slug })) : [PLACEHOLDER]
}

const find = async (params: Promise<{ section: string; slug: string }>) => {
  const { section, slug } = await params
  return getArticles().find((a) => a.slug === slug && a.section === section)
}

export async function generateMetadata({ params }: { params: Promise<{ section: string; slug: string }> }): Promise<Metadata> {
  const a = await find(params)
  if (!a) return { robots: { index: false } }
  const title = a.seoTitle || a.title
  const description = a.seoDescription || a.standfirst
  const images = a.image ? [{ url: a.image, alt: a.imageAlt || a.title, width: 1200, height: 675 }] : undefined
  return {
    title,
    description,
    alternates: { canonical: a.canonical || articleUrl(a) },
    robots: a.draft ? { index: false, follow: false } : undefined,
    openGraph: { type: 'article', title, description, url: absoluteUrl(articleUrl(a)), publishedTime: a.date, modifiedTime: a.updated || a.date, section: getSection(a.section)?.name, tags: a.topics.map((t) => getTopic(t)?.name ?? t), images },
    twitter: { card: 'summary_large_image', title, description, images: a.image ? [a.image] : undefined },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ section: string; slug: string }> }) {
  const a = await find(params)
  if (!a) notFound()
  const section = getSection(a.section)!
  const authors = a.authors.map((s) => getAuthor(s)).filter((x): x is NonNullable<typeof x> => Boolean(x))
  const editor = a.editor ? getAuthor(a.editor) : undefined
  const related = getRelated(a)
  const sidebarSlot = getAdSlot('sidebar')
  const sidebarIsNewsletter = sidebarSlot.mode === 'house' && sidebarSlot.promo === 'newsletter'
  const isResearch = a.section === 'research' || a.format === 'report' || a.format === 'investigation'
  const r = a.research

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': a.format === 'news' ? 'NewsArticle' : isResearch ? 'Report' : 'Article',
      headline: a.title,
      description: a.standfirst,
      datePublished: a.date,
      dateModified: a.updated || a.date,
      author: authors.map((p) => ({ '@type': 'Person', name: p.name, url: absoluteUrl(`/authors/${p.slug}`) })),
      publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: absoluteUrl('/favicon.svg') } },
      mainEntityOfPage: absoluteUrl(articleUrl(a)),
      articleSection: section.name,
      keywords: a.topics.map((t) => getTopic(t)?.name ?? t).join(', '),
      ...(a.image ? { image: [absoluteUrl(a.image)] } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: section.name, item: absoluteUrl(`/${section.slug}`) },
        { '@type': 'ListItem', position: 3, name: a.title, item: absoluteUrl(articleUrl(a)) },
      ],
    },
  ]

  return (
    <div className="on-ivory">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <article>
        <header className="wrap article-head">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href={`/${section.slug}`}>{section.name}</Link>
          </nav>
          <span className="label on-light"><StoryLabel article={a} /></span>
          <h1>{a.title}</h1>
          {a.standfirst && <p className="standfirst">{a.standfirst}</p>}
          <div className="byline">
            {authors.length > 0 && (
              <span>By {authors.map((p, i) => <span key={p.slug}>{i > 0 && (i === authors.length - 1 ? ' and ' : ', ')}<Link href={`/authors/${p.slug}`}>{p.name}</Link></span>)}</span>
            )}
            {editor && <span>Edited by <Link href={`/authors/${editor.slug}`}>{editor.name}</Link></span>}
            <span className="mono">Published {formatDate(a.date)}</span>
            {a.updated && a.updated.slice(0, 10) !== a.date.slice(0, 10) && <span className="mono">Updated {formatDate(a.updated)}</span>}
            <span>{a.readMinutes} min read</span>
          </div>
          {a.image && (
            <figure className="hero-figure">
              <div className="frame"><img src={a.image} alt={a.imageAlt ?? ''} /></div>
              {a.imageCredit && <figcaption>{a.imageCredit}</figcaption>}
            </figure>
          )}
        </header>

        <div className="wrap article-grid">
          <div>
            {a.sponsored && (
              <p className="sponsored-box"><strong>Sponsored{a.sponsor ? ` by ${a.sponsor}` : ''}.</strong> This content was paid for and is not independent Byzantine Dispatch journalism. <Link href="/advertising-disclosure">Our advertising policy</Link>.</p>
            )}
            {a.keyFindings.length > 0 && (
              <section className="key-findings" aria-labelledby="h-findings">
                <h2 id="h-findings">{isResearch ? 'Key findings' : 'Key points'}</h2>
                <ul>{a.keyFindings.map((f) => <li key={f}>{f}</li>)}</ul>
              </section>
            )}
            {isResearch && r && (r.abstract || r.methodology || r.period || r.datasets?.length) && (
              <section className="research-box" aria-label="About this research">
                <dl>
                  {r.abstract && <div className="abstract"><dt>Abstract</dt><dd>{r.abstract}</dd></div>}
                  {r.period && <div><dt>Observation period</dt><dd>{r.period}</dd></div>}
                  {r.datasets && r.datasets.length > 0 && <div><dt>Datasets</dt><dd>{r.datasets.join('; ')}</dd></div>}
                  {r.methodology && <div className="abstract"><dt>Methodology</dt><dd>{r.methodology}</dd></div>}
                </dl>
              </section>
            )}

            <Mdx source={withInArticleSlot(a.body)} extra={{ InArticleAd: () => <AdSlot id="inArticle" /> }} />

            <div className="article-foot">
              {isResearch && r?.limitations && <section><h2>Limitations</h2><p>{r.limitations}</p></section>}
              {isResearch && r?.conflicts && <section><h2>Conflicts of interest</h2><p>{r.conflicts}</p></section>}
              {(a.sources.length > 0 || (r?.references?.length ?? 0) > 0) && (
                <section>
                  <h2>Sources</h2>
                  <ol>{[...a.sources, ...(r?.references ?? [])].map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a></li>)}</ol>
                </section>
              )}
              {a.disclosures && <section><h2>Disclosures</h2><p>{a.disclosures}</p></section>}
              {a.corrections.length > 0 && (
                <section>
                  <h2>Corrections</h2>
                  <ul>{a.corrections.map((c) => <li key={c.date + c.note}><span className="mono">{c.date}</span>: {c.note}</li>)}</ul>
                </section>
              )}
              {a.topics.length > 0 && (
                <ul className="tag-list" aria-label="Topics">{a.topics.map((t) => <li key={t}><Link href={`/topics/${t}`}>{getTopic(t)?.name ?? t}</Link></li>)}</ul>
              )}
              {authors.map((p) => (
                <section key={p.slug}>
                  <div className="author-card">
                    {p.image ? <img className="avatar" src={p.image} alt="" /> : <span className="avatar" aria-hidden="true">{p.name.charAt(0)}</span>}
                    <div>
                      <strong><Link href={`/authors/${p.slug}`}>{p.name}</Link></strong>
                      {p.role && <p>{p.role}</p>}
                      {p.bio && <p>{p.bio}</p>}
                    </div>
                  </div>
                </section>
              ))}
              <p className="form-note">Spotted an error? Write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. <Link href="/corrections">Corrections policy</Link> · <Link href="/editorial-standards">Editorial standards</Link></p>
            </div>
          </div>
          <aside>
            {/* The newsletter form below already does the house newsletter promo's job; don't show both */}
            {!sidebarIsNewsletter && <AdSlot id="sidebar" stacked />}
            {related.length > 0 && (
              <div className="side-box">
                <h2>Read next</h2>
                <ol>{related.map((x) => <li key={x.slug}><Link href={articleUrl(x)}>{x.title}</Link></li>)}</ol>
              </div>
            )}
            <div className="side-box">
              <h2>The newsletter</h2>
              <p className="form-note" style={{ marginBottom: 10 }}>The week’s most important stories, research and perspectives.</p>
              <NewsletterForm />
            </div>
          </aside>
        </div>
      </article>
      {related.length > 0 && (
        <section className="related">
          <div className="wrap">
            <h2>Related</h2>
            <div className="cols cols-3">{related.map((x) => <StoryCard key={x.slug} article={x} />)}</div>
          </div>
        </section>
      )}
    </div>
  )
}
