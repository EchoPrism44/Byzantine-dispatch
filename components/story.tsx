import Link from 'next/link'
import { articleUrl, formatDate, getAuthor, type Article } from '../lib/content'
import { getFormat, getSection } from '../lib/taxonomy'

/** "Research · Report" style label: section, plus the format when it differs. */
export function StoryLabel({ article }: { article: Article }) {
  const section = getSection(article.section)
  const format = getFormat(article.format)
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
      <time className="mono" dateTime={article.date}>{formatDate(article.date)}</time>
      <span>{article.readMinutes} min read</span>
    </div>
  )
}

function Thumb({ article }: { article: Article }) {
  return (
    <div className={article.image ? 'thumb' : 'thumb thumb-empty'} aria-hidden="true">
      {article.image ? (
        <img src={article.image} alt="" loading="lazy" />
      ) : (
        // No thumbnail yet: a quiet brand mark instead of an empty grey box
        <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M20 3 35 11.5v17L20 37 5 28.5v-17Z" /></svg>
      )}
    </div>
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
    <article className={article.image ? 'story-row' : 'story-row no-thumb'}>
      <div>
        <StoryLabel article={article} />
        <h3><Link href={articleUrl(article)}>{article.title}</Link></h3>
        {article.standfirst && <p>{article.standfirst}</p>}
        <StoryMeta article={article} />
      </div>
      {article.image && <Thumb article={article} />}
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
