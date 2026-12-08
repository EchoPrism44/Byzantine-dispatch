import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { formatDate, getPage } from '../lib/content'
import { Mdx } from './mdx'
import { PageHero } from './page-hero'

/** About, policies and other pages written in content/pages/<slug>.mdx (editable in the newsroom). */
export function pageMetadata(slug: string): Metadata {
  const page = getPage(slug)
  return page ? { title: page.title, description: page.description, alternates: { canonical: `/${slug}` } } : {}
}

/** A dark page head (bust, or the lattice B on About) above the ivory reading surface, or a dark one (Submit). */
export async function StaticPage({ slug, art = 'bust', tone = 'ivory', actions, children }: { slug: string; art?: 'bust' | 'lattice'; tone?: 'ivory' | 'dark'; actions?: React.ReactNode; children?: React.ReactNode }) {
  const page = getPage(slug)
  if (!page) notFound()
  return (
    <>
      <PageHero title={page.title} standfirst={page.description} art={art} texture={tone === 'dark' ? 'red' : 'gold'}>
        {actions && <div className="page-hero-actions">{actions}</div>}
      </PageHero>
      <div className={tone === 'dark' ? 'on-dark-page' : 'on-ivory'}>
        <div className="wrap">
          {page.updated && <p className="form-note page-updated">Last updated <span className="mono">{formatDate(page.updated)}</span></p>}
          <div className="page-body">
            <Mdx source={page.body} />
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
