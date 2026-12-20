import { isReporting } from '../lib/news'
import Link from 'next/link'
import { articleUrl, formatDate, getAuthor, type Article } from '../lib/content'
import { getFormat, getSection } from '../lib/taxonomy'
import { TimeAgo } from './time-ago'

/** "Research · Report" style label: section, plus the format when it differs. */
export function StoryLabel({ article }: { article: Article }) {
  const section = getSection(article.section)
  const format = article.format === 'news' && !isReporting(article) ? undefined : getFormat(article.format)
  return (
    <span className="label">
      {article.sponsored && 'Sponsored · '}
      <Link href={`/${article.section}`}>{section?.name}</Link>
      {format && format.name !== section?.name && ` · ${format.name}`}
    </span>
  )
}

export function StoryMeta({ article, showAuthor = true }: { article: Article; showAuthor?: boolean }) {
  const authors = article.authors.map((slug) => getAuthor(slug)).filter(Boolean)
  return (
    <div className="meta">
      {showAuthor && authors.length > 0 && (
        <span>
          {authors.map((a, i) => (
            <span key={a!.slug}>{i > 0 && ', '}<Link href={`/authors/${a!.slug}`}>{a!.name}</Link></span>
          ))}
        </span>
      )}
      <TimeAgo date={article.date} label={formatDate(article.date)} />
      <span>{article.readMinutes} min read</span>
    </div>
  )
}

/**
 * Interim artwork (public/brand/art), used when a story has no image of its own, so a list never shows empty boxes.
 * These are the four thumbnail templates from the brand sheet: coin and candles, lattice diamond over the globe,
 * the temple with rising mosaic bars, and the visored bust. Each section has a fitting default; news and
 * explainers rotate through all four by slug, so neighbours differ. Research keeps its gold lattice.
 */
const THUMBS = { btc: '/brand/art/thumb-btc.webp', eth: '/brand/art/thumb-eth.webp', temple: '/brand/art/thumb-temple.webp', bust: '/brand/art/thumb-bust.webp' }
const SECTION_THUMB: Record<string, string> = { markets: THUMBS.btc, technology: THUMBS.eth, analysis: THUMBS.temple, opinion: THUMBS.bust }
const ROTATION = [THUMBS.temple, THUMBS.eth, THUMBS.btc, THUMBS.bust]
const RESEARCH_ART = '/brand/art/research.svg'

/** Interim artwork for a story without an image. */
export function sectionArt(section: string, slug = '') {
  if (section === 'research') return RESEARCH_ART
  if (SECTION_THUMB[section]) return SECTION_THUMB[section]
  let h = 0
  for (const ch of section + slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return ROTATION[h % ROTATION.length]
}

/** Thumbnail in the brand-sheet template: square gold frame, with the emblem in a dark roundel at the top left. */
export function Thumb({ article }: { article: Article }) {
  return (
    <div className={article.image ? 'thumb' : 'thumb thumb-art'} aria-hidden="true">
      <img src={article.image || sectionArt(article.section, article.slug)} alt="" loading="lazy" />
      <span className="thumb-badge"><img src="/brand/emblem.svg" alt="" /></span>
    </div>
  )
}

/** The lead piece of a section: a wide picture inside a mosaic frame, the headline set over its dark side. */
export function FeatureCard({ article }: { article: Article }) {
  return (
    <article className={article.image ? 'feature-card has-photo' : 'feature-card'}>
      <img src={article.image || sectionArt(article.section, article.slug)} alt={article.image ? article.imageAlt ?? '' : ''} />
      <div className="feature-copy">
        <StoryLabel article={article} />
        <h2><Link href={articleUrl(article)}>{article.title}</Link></h2>
        {article.standfirst && <p>{article.standfirst}</p>}
        <StoryMeta article={article} />
      </div>
    </article>
  )
}

/** A story with its thumbnail on top (grids). */
export function StoryCard({ article, image = true, standfirst = true }: { article: Article; image?: boolean; standfirst?: boolean }) {
  return (
    <article className="story">
      {image && <Thumb article={article} />}
      <StoryLabel article={article} />
      <h3><Link href={articleUrl(article)}>{article.title}</Link></h3>
      {standfirst && article.standfirst && <p>{article.standfirst}</p>}
      <StoryMeta article={article} />
    </article>
  )
}

/** A story as a row with its thumbnail on the right (lists). */
export function StoryRow({ article }: { article: Article }) {
  return (
    <article className="story-row">
      <div>
        <StoryLabel article={article} />
        <h3><Link href={articleUrl(article)}>{article.title}</Link></h3>
        {article.standfirst && <p>{article.standfirst}</p>}
        <StoryMeta article={article} />
      </div>
      <Thumb article={article} />
    </article>
  )
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}

/** Thumbnail on the left, as in the blueprint's Research column. */
export function MiniRow({ article }: { article: Article }) {
  return (
    <article className="mini-row">
      <Thumb article={article} />
      <div>
        <StoryLabel article={article} />
        <h3><Link href={articleUrl(article)}>{article.title}</Link></h3>
        {article.standfirst && <p>{article.standfirst}</p>}
        <StoryMeta article={article} showAuthor={false} />
      </div>
    </article>
  )
}

/** A headline and its date only: the compact continuation of a column. */
export function HeadlineRow({ article }: { article: Article }) {
  return (
    <article className="headline-row">
      <h3><Link href={articleUrl(article)}>{article.title}</Link></h3>
      <StoryMeta article={article} showAuthor={false} />
    </article>
  )
}
