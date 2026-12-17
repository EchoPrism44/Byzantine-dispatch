import { createHash } from 'node:crypto'
import { getArticles, getFrontPage } from './content'

/** Static snapshot shared by the masthead and the lightweight refresh endpoint. */
export function dispatch() {
  const { breaking, lead, topStories } = getFrontPage()
  const headlines = getArticles().slice(0, 20).map(({ slug, title, updated, date, section }) =>
    [slug, title, updated, date, section])
  const version = createHash('sha256')
    .update(JSON.stringify([lead?.slug, topStories.map(a => a.slug), headlines]))
    .digest('hex')
  return { version, breaking: breaking ?? null }
}
