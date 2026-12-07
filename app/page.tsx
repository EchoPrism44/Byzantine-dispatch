import fs from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import { AdSlot } from '../components/ad-slot'
import { Emblem } from '../components/brand'
import { NewsletterForm } from '../components/newsletter-form'
import { StoryCard, StoryLabel, StoryMeta, StoryRow } from '../components/story'
import { articleUrl, getAdSlot, getArticlesBySection, getFrontPage } from '../lib/content'
import { SITE } from '../lib/site'
import { SECTIONS } from '../lib/taxonomy'

/** Hero artwork for the empty front page: public/brand/hero.jpg once the artwork is supplied. */
const heroArt = fs.existsSync(path.join(process.cwd(), 'public', 'brand', 'hero.jpg')) ? '/brand/hero.jpg' : undefined

const VALUES = [
  { title: 'Real authors', text: 'Every piece carries a byline.', icon: <path d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4V5Zm16 0h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8V5Z" /> },
  { title: 'Editorial integrity', text: 'Fact-checked. Well sourced.', icon: <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4" /> },
  { title: 'Open submissions', text: 'New voices welcome.', icon: <path d="M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4" /> },
  { title: 'Deeper context', text: 'More than headlines.', icon: <path d="m12 3 9 6-9 12L3 9l9-6Zm-9 6h18M12 3v18" /> },
]

function Values() {
  return (
    <section className="values" aria-label="What we stand for">
      <ul className="wrap">
        {VALUES.map((v) => (
          <li key={v.title}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">{v.icon}</svg>
            <div><strong>{v.title}</strong><span>{v.text}</span></div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Art({ src }: { src?: string }) {
  return src ? (
    <div className="art"><img src={src} alt="" /></div>
  ) : (
    <div className="art placeholder" aria-hidden="true"><Emblem /></div>
  )
}

export default function HomePage() {
  const { lead, topStories, latest, editorsPicks, research } = getFrontPage()
  const sidebarSlot = getAdSlot('sidebar')
  const sidebarIsNewsletter = sidebarSlot.mode === 'house' && sidebarSlot.promo === 'newsletter'

  if (!lead) {
    // No published stories yet: the publication's promise, a way to subscribe and a way to contribute.
    return (
      <>
        <section className="hero">
          <div className="wrap hero-empty">
            <div>
              <span className="eyebrow ruled">{SITE.strapline}</span>
              <h1>Beyond the Noise.<br />Beneath the Surface.</h1>
              <p>Independent journalism, original research and perspectives on the evolving digital economy. The first edition is in preparation.</p>
              <div className="actions">
                <Link href="/newsletter" className="btn btn-gold">Get the first edition →</Link>
                <Link href="/submit" className="btn btn-line">Submit Your Work</Link>
              </div>
            </div>
            <Art src={heroArt} />
          </div>
        </section>
        <Values />
        <section className="band">
          <div className="wrap cols cols-2">
            <div>
              <div className="band-head"><h2>What we will cover</h2><span className="rule" /></div>
              <ul className="chip-list">{SECTIONS.map((s) => <li key={s.slug}><Link href={`/${s.slug}`}>{s.name}</Link></li>)}</ul>
            </div>
            <div className="journal">
              <h2>Join our journal</h2>
              <p>Contribute articles, research and insights. Every published contributor has a permanent author page.</p>
              <Link href="/submit" className="btn btn-gold">Submit Your Work →</Link>
            </div>
          </div>
        </section>
      </>
    )
  }

  // Section bands below the fold: skip pieces already shown above. A section with two or more pieces left gets its own band;
  // single leftovers are pooled into one "More from Byzantine Dispatch" band, so thin sections never look empty.
  const shown = new Set([lead.slug, ...topStories.map((a) => a.slug), ...latest.map((a) => a.slug), ...editorsPicks.map((a) => a.slug), research?.slug])
  const leftovers = SECTIONS.filter((s) => s.slug !== 'news' && s.slug !== 'research')
    .map((s) => ({ section: s, items: getArticlesBySection(s.slug).filter((a) => !shown.has(a.slug)).slice(0, 3) }))
  const grids = leftovers.filter((g) => g.items.length >= 2)
  const more = leftovers.filter((g) => g.items.length === 1).flatMap((g) => g.items)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 6)

  return (
    <>
      <section className="hero" aria-label="Top stories">
        <div className={topStories.length > 0 ? 'wrap hero-grid' : 'wrap hero-grid solo'}>
          <div className="lead">
            <div>
              <span className="eyebrow ruled"><StoryLabel article={lead} /></span>
              <h1><Link href={articleUrl(lead)}>{lead.title}</Link></h1>
              {lead.standfirst && <p>{lead.standfirst}</p>}
              <StoryMeta article={lead} />
              <p style={{ margin: '20px 0 0' }}><Link href={articleUrl(lead)} className="btn btn-gold">Read the {lead.format === 'news' ? 'story' : lead.format} →</Link></p>
            </div>
            <Art src={lead.image} />
          </div>
          {topStories.length > 0 && (
            <div className="top-stories">
              <span className="eyebrow ruled">Top stories</span>
              <ol>
                {topStories.map((a) => (
                  <li key={a.slug}>
                    <div>
                      <StoryLabel article={a} />
                      <h3><Link href={articleUrl(a)}>{a.title}</Link></h3>
                      <StoryMeta article={a} showAuthor={false} />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      <section className="band">
        <div className={latest.length > 0 ? 'wrap cols cols-2' : 'wrap'}>
          {latest.length > 0 && (
            <div>
              <div className="band-head"><h2>Latest news</h2><span className="rule" /><Link href="/news">View all →</Link></div>
              {latest.map((a) => <StoryRow key={a.slug} article={a} />)}
            </div>
          )}
          {/* Without news yet, these sit side by side instead of leaving an empty column */}
          <div className={latest.length > 0 ? 'side-stack' : 'side-stack side-row'}>
            {editorsPicks.length > 0 && (
              <div>
                <div className="band-head"><h2>Editor’s picks</h2><span className="rule" /></div>
                <div style={{ display: 'grid', gap: 22 }}>{editorsPicks.map((a) => <StoryCard key={a.slug} article={a} standfirst={false} />)}</div>
              </div>
            )}
            {/* Without the news column, a newsletter promo here would sit right above the newsletter band */}
            {!(latest.length === 0 && sidebarIsNewsletter) && <AdSlot id="sidebar" stacked />}
            <div className="journal">
              <h2>Join our journal</h2>
              <p>Contribute articles, research and insights to Byzantine Dispatch.</p>
              <Link href="/submit" className="btn btn-gold">Submit Your Work →</Link>
            </div>
          </div>
        </div>
      </section>

      {research && (
        <section className="research-feature" aria-label="Research">
          <div className="wrap inner">
            <div>
              <span className="eyebrow ruled">Research</span>
              <h2><Link href={articleUrl(research)}>{research.title}</Link></h2>
              {research.standfirst && <p>{research.standfirst}</p>}
              <Link href={articleUrl(research)} className="btn btn-line">Read the research →</Link>
            </div>
            <Art src={research.image} />
          </div>
        </section>
      )}

      {more.length > 0 && (
        <section className="band" aria-labelledby="h-more">
          <div className="wrap">
            <div className="band-head"><h2 id="h-more">More from Byzantine Dispatch</h2><span className="rule" /></div>
            <div className="cols cols-3">{more.map((a) => <StoryCard key={a.slug} article={a} />)}</div>
          </div>
        </section>
      )}

      {grids.map(({ section, items }) => (
        <section key={section.slug} className="band" aria-labelledby={`h-${section.slug}`}>
          <div className="wrap">
            <div className="band-head"><h2 id={`h-${section.slug}`}>{section.name}</h2><span className="rule" /><Link href={`/${section.slug}`}>View all →</Link></div>
            <div className="cols cols-3">{items.map((a) => <StoryCard key={a.slug} article={a} />)}</div>
          </div>
        </section>
      ))}

      <section className="band">
        <div className="wrap">
          <div className="newsletter-band">
            <div className="band-head"><h2>The newsletter</h2><span className="rule" /></div>
            <p style={{ margin: '0 0 16px', font: '400 20px/1.45 var(--serif)', color: 'var(--on-dark-2)' }}>The week’s most important stories, research and perspectives, in one email.</p>
            <NewsletterForm />
          </div>
        </div>
      </section>
      <Values />
    </>
  )
}
