import { newsletterEnabled, submissionsEnabled } from '../lib/email-features'
import Link from 'next/link'
import { AdSlot } from '../components/ad-slot'
import { Brand, Emblem } from '../components/brand'
import { NewsletterForm } from '../components/newsletter-form'
import { HeadlineRow, MiniRow, StoryCard, StoryLabel, StoryMeta, StoryRow, sectionArt } from '../components/story'
import { articleUrl, getArticles, getAdSlot, getArticlesBySection, getFrontPage } from '../lib/content'
import { coverageTopics } from '../lib/news'
import { getTopic, SECTIONS } from '../lib/taxonomy'

/** Hero artwork (interim, from the brand blueprint): replace public/brand/art/hero.webp with the final piece. */
const HERO_ART = '/brand/art/hero.webp'

const VALUES = [
  { title: 'Real Authors', text: 'Every piece carries a byline.', icon: <path d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4V5Zm16 0h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8V5Z" /> },
  { title: 'Editorial Integrity', text: 'Fact-checked. Well sourced.', icon: <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4" /> },
  { title: 'Corrections', text: 'Changes explained.', icon: <path d="M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4" /> },
  { title: 'Deeper Context', text: 'More than headlines.', icon: <path d="m12 3 9 6-9 12L3 9l9-6Zm-9 6h18M12 3v18" /> },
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
        <li className="values-brand"><Brand variant="footer" /></li>
      </ul>
    </section>
  )
}

/** Full-bleed hero artwork on the right, fading into the page behind the headline. */
function HeroArt({ src, own = false }: { src: string; own?: boolean }) {
  return (
    <div className={own ? 'hero-art own' : 'hero-art'} aria-hidden="true">
      <img src={src} alt="" fetchPriority="high" />
    </div>
  )
}

function Briefing() {
  return (
    <section className="band band-charcoal" aria-labelledby="h-briefing">
      <div className="wrap">
        <div className="briefing">
          <Emblem className="briefing-emblem" />
          <div>
            <span className="eyebrow ruled">The newsletter</span>
            <h2 id="h-briefing">The Dispatch Briefing</h2>
            <p className="briefing-promise">One considered email a week: what mattered, what it means and what to read next.</p>
            <ul className="briefing-list">
              <li>The week’s most important stories</li>
              <li>New research and its findings</li>
              <li>Perspectives worth your time</li>
            </ul>
          </div>
          <div className="briefing-form"><NewsletterForm /></div>
        </div>
      </div>
    </section>
  )
}

function Journal({ compact = false }: { compact?: boolean }) {
  if (!submissionsEnabled) return (
    <div className="journal">
      <span className="eyebrow">Editorial standards</span>
      <h2>How we report</h2>
      <p>How we check sources, separate reporting from opinion and correct errors.</p>
      <nav className="standards-links" aria-label="Reporting policies">
        <Link href="/editorial-standards">Editorial standards <span aria-hidden="true">→</span></Link>
        <Link href="/corrections">Corrections policy <span aria-hidden="true">→</span></Link>
        <Link href="/ai-policy">How we use AI <span aria-hidden="true">→</span></Link>
        <Link href="/advertising-disclosure">Advertising disclosure <span aria-hidden="true">→</span></Link>
      </nav>
    </div>
  )
  return (
    <div className={compact ? 'journal journal-compact' : 'journal'}>
      <span className="eyebrow">Write for us</span>
      <h2>Write for Byzantine Dispatch</h2>
      <p>Contribute articles, research and insights. Every published contributor has a permanent author page.</p>
      <Link href="/submit" className="btn btn-gold">Submit Your Work →</Link>
    </div>
  )
}

export default function HomePage() {
  const { lead, curated, topStories, latest, editorsPicks, research } = getFrontPage()
  const sidebarSlot = getAdSlot('sidebar')
  const sidebarIsNewsletter = sidebarSlot.mode === 'house' && sidebarSlot.promo === 'newsletter'

  if (!lead) {
    // Keep the first edition useful before stories are available.
    return (
      <>
        <section className="hero">
          <HeroArt src={HERO_ART} />
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <span className="eyebrow ruled">The Intersection of Crypto, Capital &amp; Ideas</span>
              <h1>Beyond the Noise.<br />Beneath the Surface.</h1>
              <p className="hero-standfirst">Independent news on crypto markets, regulation and the technology behind digital finance. Our first edition is in preparation.</p>
              <div className="actions">{newsletterEnabled
                ? <Link href="/newsletter" className="btn btn-gold">Get the first edition →</Link>
                : <Link href="/about" className="btn btn-gold">About us →</Link>}</div>
            </div>
          </div>
        </section>
        <Values />
        <section className="band">
          <div className="wrap cols cols-2">
            <div>
              <div className="band-head"><h2>What we will cover</h2><span className="rule" /></div>
              <ul className="coverage">
                {SECTIONS.map((s) => (
                  <li key={s.slug}><Link href={`/${s.slug}`}><strong>{s.name}</strong><span>{s.description}</span></Link></li>
                ))}
              </ul>
            </div>
            <Journal />
          </div>
        </section>
      </>
    )
  }

  // Reserve the first columns for reporting, then fill the remaining bands.
  const shown = new Set<string>([lead.slug])
  const take = <T extends { slug: string }>(items: T[], n: number) => {
    const out = items.filter((a) => !shown.has(a.slug)).slice(0, n)
    out.forEach((a) => shown.add(a.slug))
    return out
  }
  if (research) shown.add(research.slug)
  const topics = coverageTopics(getArticles())
  const pinned = take(curated, 5)
  const front = take(latest, 6)
  const marketsCol = take(getArticlesBySection('markets'), 3)
  const opinionCol = take(getArticlesBySection('opinion'), 1)
  const showSideAd = sidebarSlot.mode !== 'off' && !sidebarIsNewsletter
  const columns = [front.length > 0 && 'latest', marketsCol.length > 0 && 'markets', opinionCol.length > 0 && 'opinion', showSideAd && 'journal'].filter(Boolean) as string[]
  const widths: Record<string, string> = { latest: '1.3fr', markets: '1.25fr', opinion: '1fr', journal: '0.85fr' }

  const secondary = [...pinned, ...take(topStories, 5 - pinned.length)]
  const picks = take(editorsPicks, 3)
  // Section bands further down: a section with two or more unseen pieces gets its own band; single leftovers are pooled.
  const leftovers = SECTIONS.filter((s) => s.slug !== 'news' && s.slug !== 'research')
    .map((s) => ({ section: s, items: getArticlesBySection(s.slug).filter((a) => !shown.has(a.slug)).slice(0, 3) }))
  const grids = leftovers.filter((g) => g.items.length >= 2)
  const more = leftovers.filter((g) => g.items.length === 1).flatMap((g) => g.items)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 6)
  const finding = research?.keyFindings[0]
  const researchNote = research?.research?.period ? `Observation period: ${research.research.period}` : research?.research?.methodology

  return (
    <>
      <section className={lead.image ? 'hero has-photo' : 'hero'} aria-label="Lead story">
        <HeroArt src={lead.image || HERO_ART} own={Boolean(lead.image)} />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <span className="eyebrow ruled"><StoryLabel article={lead} /></span>
            <h1><Link href={articleUrl(lead)}>{lead.title}</Link></h1>
            {lead.standfirst && <p className="hero-standfirst">{lead.standfirst}</p>}
            <StoryMeta article={lead} />
          </div>
        </div>
      </section>

      {topics.length > 0 && (
        <nav className="wrap coverage-topics" aria-label="Most covered topics this week">
          <strong>Most covered · 7 days</strong>
          {topics.map(([slug, count]) => (
            <Link key={slug} href={`/topics/${slug}`}>{getTopic(slug)?.name} ({count})</Link>
          ))}
        </nav>
      )}

      {columns.length > 0 && <section className="front" aria-label="Latest">
        <div className="wrap front-grid" style={{ gridTemplateColumns: columns.map((c) => `minmax(0, ${widths[c]})`).join(' ') }} data-cols={columns.length}>
          {front.length > 0 && (
            <div className="front-col">
              <div className="band-head"><h2>Latest news</h2><span className="rule" /><Link href="/news">View all →</Link></div>
              <StoryCard article={front[0]} />
              {front.slice(1).map((a) => <HeadlineRow key={a.slug} article={a} />)}
            </div>
          )}
          {marketsCol.length > 0 && (
            <div className="front-col">
              <div className="band-head"><h2>Markets</h2><span className="rule" /><Link href="/markets">View all →</Link></div>
              {marketsCol.map((a) => <MiniRow key={a.slug} article={a} />)}
            </div>
          )}
          {opinionCol.length > 0 && (
            <div className="front-col">
              <div className="band-head"><h2>Opinion</h2><span className="rule" /></div>
              <StoryCard article={opinionCol[0]} />
            </div>
          )}
          {showSideAd && (
            <div className="front-col side-stack">
              <AdSlot id="sidebar" stacked />
            </div>
          )}
        </div>
      </section>}

      {secondary.length > 0 && (
        <section className="top-stories" aria-labelledby="h-top">
          <div className="wrap">
            <div className="band-head"><h2 id="h-top">Top stories</h2><span className="rule" /></div>
            <ol data-count={secondary.length}>
              {secondary.map((a, i) => (
                <li key={a.slug}>
                  <span className="numeral" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <StoryLabel article={a} />
                    <h3><Link href={articleUrl(a)}>{a.title}</Link></h3>
                    <StoryMeta article={a} showAuthor={false} />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {research && (
        <section className="research-feature" aria-label="Research">
          <div className="research-art" aria-hidden="true"><img src={research.image || sectionArt('research')} alt="" loading="lazy" /></div>
          <div className="wrap inner">
            <div className="research-copy">
              <span className="eyebrow ruled">Research</span>
              <h2><Link href={articleUrl(research)}>{research.title}</Link></h2>
              {research.standfirst && <p className="research-standfirst">{research.standfirst}</p>}
              {finding && (
                <div className="research-finding">
                  <span className="label">Key finding</span>
                  <p>{finding}</p>
                </div>
              )}
              {researchNote && <p className="research-note mono">{researchNote}</p>}
              <div className="actions">
                <Link href={articleUrl(research)} className="btn btn-gold">Read the research →</Link>
                <Link href="/research" className="btn btn-line">All research</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* The invitation to contribute sits below the news, not above it */}
      {submissionsEnabled && <section className="band" aria-label="Write for us">
        <div className="wrap"><Journal compact /></div>
      </section>}

      {picks.length > 0 && (
        <section className="band" aria-labelledby="h-picks">
          <div className="wrap">
            <div className="band-head"><h2 id="h-picks">Editor’s picks</h2><span className="rule" /></div>
            <div className={picks.length === 1 ? 'more-solo' : picks.length === 2 ? 'cols cols-2 even' : 'cols cols-3'}>
              {picks.length === 1 ? <StoryRow article={picks[0]} /> : picks.map((a) => <StoryCard key={a.slug} article={a} />)}
            </div>
          </div>
        </section>
      )}

      {more.length > 0 && (
        <section className="band" aria-labelledby="h-more">
          <div className="wrap">
            <div className="band-head"><h2 id="h-more">More from Byzantine Dispatch</h2><span className="rule" /></div>
            {more.length === 1
              ? <div className="more-solo"><StoryRow article={more[0]} /></div>
              : <div className={more.length === 2 ? 'cols cols-2 even' : 'cols cols-3'}>{more.map((a) => <StoryCard key={a.slug} article={a} />)}</div>}
          </div>
        </section>
      )}

      {grids.map(({ section, items }, i) => (
        <section key={section.slug} className={i % 2 === 0 ? 'band band-charcoal' : 'band'} aria-labelledby={`h-${section.slug}`}>
          <div className="wrap">
            <div className="band-head"><h2 id={`h-${section.slug}`}>{section.name}</h2><span className="rule" /><Link href={`/${section.slug}`}>View all →</Link></div>
            <div className="cols cols-3">{items.map((a) => <StoryCard key={a.slug} article={a} />)}</div>
          </div>
        </section>
      ))}

      {newsletterEnabled && <Briefing />}
    </>
  )
}
