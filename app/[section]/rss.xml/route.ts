import { getArticlesBySection } from '../../../lib/content'
import { rssFeed } from '../../../lib/rss'
import { SITE } from '../../../lib/site'
import { SECTIONS, getSection } from '../../../lib/taxonomy'

export const dynamic = 'force-static'
export const dynamicParams = false
export function generateStaticParams() {
  return SECTIONS.map((s) => ({ section: s.slug }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ section: string }> }) {
  const section = getSection((await params).section)!
  return rssFeed({ title: `${section.name} · ${SITE.name}`, path: `/${section.slug}/rss.xml`, description: section.description, articles: getArticlesBySection(section.slug) })
}
