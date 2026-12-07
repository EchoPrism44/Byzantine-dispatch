import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { formatDate, getPage } from '../lib/content'
import { Mdx } from './mdx'

/** About, policies and other pages written in content/pages/<slug>.mdx (editable in the newsroom). */
export function pageMetadata(slug: string): Metadata {
  const page = getPage(slug)
  return page ? { title: page.title, description: page.description, alternates: { canonical: `/${slug}` } } : {}
}

export async function StaticPage({ slug, children }: { slug: string; children?: React.ReactNode }) {
  const page = getPage(slug)
  if (!page) notFound()
  return (
    <div className="on-ivory">
      <div className="wrap">
        <header className="article-head">
          <span className="label on-light">Byzantine Dispatch</span>
          <h1>{page.title}</h1>
          {page.description && <p className="standfirst">{page.description}</p>}
          {page.updated && <p className="form-note">Last updated <span className="mono">{formatDate(page.updated)}</span></p>}
        </header>
        <div className="page-body">
          <Mdx source={page.body} />
          {children}
        </div>
      </div>
    </div>
  )
}
