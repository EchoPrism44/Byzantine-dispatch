import Link from 'next/link'
import { AdSlot } from '../components/ad-slot'
import { Brand, Emblem } from '../components/brand'
import { MarketWatch } from '../components/market-watch'
import { NewsletterForm } from '../components/newsletter-form'
import { FeatureCard, HeadlineRow, MiniRow, StoryCard, StoryLabel, StoryMeta, StoryRow, sectionArt } from '../components/story'
import { TimeAgo } from '../components/time-ago'
import { articleUrl, formatDate, formatDateTime, getAdSlot, getArticles, getArticlesBySection, getFrontPage, getLive, getRankings, liveUrl, type Article } from '../lib/content'
import { createPlacer } from '../lib/content/placement'
import { SECTIONS, TOPICS } from '../lib/taxonomy'

/** Hero artwork (interim, from the brand blueprint): replace public/brand/art/hero.webp with the final piece. */
const HERO_ART = '/brand/art/hero.webp'

const VALUES = [
  { title: 'Real Authors', text: 'Every piece carries a byline.', icon: <path d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4V5Zm16 0h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8V5Z" /> },
  { title: 'Editorial Integrity', text: 'Fact-checked. Well sourced.', icon: <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4" /> },
  { title: 'Open Submissions', text: 'New voices welcome.', icon: <path d="M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4" /> },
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
  return (
    <div className={compact ? 'journal journal-compact' : 'journal'}>
      <span className="eyebrow">Join our journal</span>
      <h2>Write for Byzantine Dispatch</h2>
      <p>Contribute articles, research and insights. Every published contributor has a permanent author page.</p>
      <Link href="/submit" className="btn btn-gold">Submit Your Work →</Link>
    </div>
  )
}


/** A titled band of story cards; renders nothing when the section has no pieces to show. */
function StoryBand({ id, title, items, href, eyebrow, tone }: { id: string; title: string; items: Article[]; href?: string; eyebrow?: string; tone?: 'charcoal' }) {
  if (items.length === 0) return null
  return (
    <section className={tone === 'charcoal' ? 'band band-charcoal' : 'band'} aria-labelledby={`h-${id}`}>
      <div className="wrap">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <div className="band-head"><h2 id={`h-${id}`}>{title}</h2><span className="rule" />{href && <Link href={href}>View all →</Link>}</div>
        {items.length === 1
          ? <div className="more-solo"><StoryRow article={items[0]} /></div>
          : <div className={items.length === 2 ? 'cols cols-2 even' : 'cols cols-3'}>{items.map((a) => <StoryCard key={a.slug} article={a} />)}</div>}
      </div>
    </section>
  )
}

/** A numbered list ranked by real page views (Trending, Most Read). */
function RankList({ id, title, items, href }: { id: string; title: string; items: Article[]; href?: string }) {
  return (
    <div className="rank">
      <div className="band-head"><h2 id={`h-${id}`}>{title}</h2><span className="rule" />{href && <Link href={href}>View all →</Link>}</div>
      <ol>
        {items.map((a, i) => (
          <li key={a.slug}>
            <span className="numeral" aria-hidden="true">{i + 1}</span>
            <div>
              <StoryLabel article={a} />
              <h3><Link href={articleUrl(a)}>{a.title}</Link></h3>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Active live coverage, above the lead story. */
function LiveStrip() {
  const active = getLive().filter((l) => l.status === 'active')
  if (active.length === 0) return null
  return (
    <section className="live-strip" aria-label="Live coverage">
      <div className="wrap">
        <ul>
          {active.slice(0, 3).map((l) => {
            const last = l.updates[0]?.time ?? l.date
            return (
              <li key={l.slug}>
                <span className="live-badge">Live</span>
                <Link href={liveUrl(l)}>{l.title}</Link>
                <span className="live-time">Updated <TimeAgo date={last} label={formatDateTime(last)} /></span>
              </li>
            )
          })}
        </ul>
        <Link href="/live" className="live-all">All live coverage →</Link>
      </div>
    </section>
  )
}

function WeeklyBriefing({ issue }: { issue: { title: string; date?: string; summary?: string; link: string } }) {
  const external = /^https?:/.test(issue.link)
  return (
    <section className="band" aria-labelledby="h-weekly">
      <div className="wrap">
        <div className="weekly">
          <span className="eyebrow">Weekly briefing</span>
          <h2 id="h-weekly">{external ? <a href={issue.link} target="_blank" rel="noopener noreferrer">{issue.title}</a> : <Link href={issue.link}>{issue.title}</Link>}</h2>
          {issue.date && <p className="meta"><time dateTime={issue.date}>{formatDate(issue.date)}</time></p>}
          {issue.summary && <p>{issue.summary}</p>}
        </div>
      </div>
    </section>
  )
}

const inGroups = (groups: string[]) => {
  const slugs = new Set(TOPICS.filter((t) => groups.includes(t.group)).map((t) => t.slug))
  return (a: Article) => a.topics.some((t) => slugs.has(t))
}

export default function HomePage() {
  const { lead, topStories, latest, editorsPicks, research, exclusive, bigRead, perspectives, inFocus, weeklyBriefing } = getFrontPage()
  const sidebarSlot = getAdSlot('sidebar')
  const sidebarIsNewsletter = sidebarSlot.mode === 'house' && sidebarSlot.promo === 'newsletter'

  if (!lead) {
    // No published stories yet: the publication's promise, a way to subscribe and one invitation to contribute.
    return (
      <>
        <section className="hero">
          <HeroArt src={HERO_ART} />
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <span className="eyebrow ruled">The Intersection of Crypto, Capital &amp; Ideas</span>
              <h1>Beyond the Noise.<br />Beneath the Surface.</h1>
              <p className="hero-standfirst">Independent journalism, original research and perspectives on the evolving digital economy. The first edition is in preparation.</p>
              <div className="actions"><Link href="/newsletter" className="btn btn-gold">Get the first edition →</Link></div>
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

  // The front band under the hero, as in the blueprint: Latest News, Research, Opinion and the sidebar space.
  // Every further section appears only when it has enough real pieces; no story is repeated between them,
  // except Latest News, which lists recent pieces even when they are also Top Stories.
  const place = createPlacer([lead.slug])
  const front = latest.filter((a) => a.slug !== lead.slug).slice(0, 4)
  place.mark(topStories)
  if (research) place.mark([research])
  const researchCol = place.take(getArticlesBySection('research'), 2)
  const opinionCol = place.take(getArticlesBySection('opinion'), 1)
  const showSideAd = sidebarSlot.mode !== 'off' && !sidebarIsNewsletter
  const columns = [front.length > 0 && 'latest', researchCol.length > 0 && 'research', opinionCol.length > 0 && 'opinion', showSideAd && 'journal'].filter(Boolean) as string[]
  const widths: Record<string, string> = { latest: '1.3fr', research: '1.25fr', opinion: '1fr', journal: '0.85fr' }

  const { trending, mostRead } = getRankings()
  const picks = place.take(editorsPicks, 3)
  const focus = inFocus ? place.take(inFocus.items, 3, 2) : []
  const exclusives = place.take(exclusive, 3)
  const bigReadPiece = bigRead && !place.has(bigRead.slug) ? (place.mark([bigRead]), bigRead) : undefined
  const all = getArticles()
  const marketsBand = place.take(all.filter((a) => a.section === 'markets' || a.section === 'analysis'), 3, 2)
  const techBand = place.take(all.filter((a) => a.section === 'technology' || inGroups(['Technology'])(a)), 3, 2)
  const defiBand = place.take(all.filter(inGroups(['DeFi', 'Digital finance'])), 3, 2)
  const perspectivesBand = place.take([...perspectives, ...getArticlesBySection('opinion')], 3, 2)
  const explainersBand = place.take(getArticlesBySection('learn'), 3, 2)
  // Single leftovers are pooled so nothing published is unreachable from the front page
  const more = place.take(all, 6, 2)
  const finding = research?.keyFindings[0]
  const researchNote = research?.research?.period ? `Observation period: ${research.research.period}` : research?.research?.methodology

  return (
    <>
      <LiveStrip />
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

      <section className="front" aria-label="Latest">
        <div className="wrap front-grid" style={{ gridTemplateColumns: columns.map((c) => `minmax(0, ${widths[c]})`).join(' ') }} data-cols={columns.length}>
          {front.length > 0 && (
            <div className="front-col">
              <div className="band-head"><h2>Latest news</h2><span className="rule" /><Link href="/news">View all →</Link></div>
              <StoryCard article={front[0]} />
              {front.slice(1).map((a) => <HeadlineRow key={a.slug} article={a} />)}
            </div>
          )}
          {researchCol.length > 0 && (
            <div className="front-col">
              <div className="band-head"><h2>Research</h2><span className="rule" /></div>
              {researchCol.map((a) => <MiniRow key={a.slug} article={a} />)}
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
      </section>

      {topStories.length > 0 && (
        <section className="top-stories" aria-labelledby="h-top">
          <div className="wrap">
            <div className="band-head"><h2 id="h-top">Top stories</h2><span className="rule" /></div>
            <ol data-count={topStories.length}>
              {topStories.map((a, i) => (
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

      <MarketWatch />

      {(trending.length > 0 || mostRead.length > 0) && (
        <section className="band band-charcoal" aria-label="Trending and most read">
          <div className={trending.length > 0 && mostRead.length > 0 ? 'wrap cols cols-2 even' : 'wrap'}>
            {trending.length > 0 && <RankList id="trending" title="Trending" items={trending.slice(0, 5)} href="/trending" />}
            {mostRead.length > 0 && <RankList id="most-read" title="Most read this week" items={mostRead.slice(0, 5)} />}
          </div>
        </section>
      )}

      <StoryBand id="picks" title="Editor’s picks" items={picks} />
      {inFocus && focus.length > 0 && <StoryBand id="focus" eyebrow="In focus" title={inFocus.title} items={focus} href={inFocus.topic ? `/topics/${inFocus.topic.slug}` : undefined} tone="charcoal" />}
      <StoryBand id="exclusive" eyebrow="Only at Byzantine Dispatch" title="Exclusive" items={exclusives} />

      {research && (
        <section className="research-feature" aria-label="Research spotlight">
          <div className="research-art" aria-hidden="true"><img src={research.image || sectionArt('research')} alt="" loading="lazy" /></div>
          <div className="wrap inner">
            <div className="research-copy">
              <span className="eyebrow ruled">Research spotlight</span>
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

      {bigReadPiece && (
        <section className="band big-read" aria-labelledby="h-big-read">
          <div className="wrap">
            <div className="band-head"><h2 id="h-big-read">The Big Read</h2><span className="rule" /></div>
            <FeatureCard article={bigReadPiece} />
          </div>
        </section>
      )}

      <StoryBand id="markets-analysis" title="Markets and analysis" items={marketsBand} href="/markets" tone="charcoal" />
      <StoryBand id="tech" title="Blockchain and technology" items={techBand} href="/technology" />
      <StoryBand id="defi" title="DeFi and digital assets" items={defiBand} tone="charcoal" />
      <StoryBand id="perspectives" title="Perspectives" items={perspectivesBand} href="/opinion" />
      <StoryBand id="explainers" title="Explainers" items={explainersBand} href="/learn" tone="charcoal" />
      <StoryBand id="more" title="More from Byzantine Dispatch" items={more} />

      {weeklyBriefing && <WeeklyBriefing issue={weeklyBriefing} />}

      {/* The invitation to contribute sits below the news, not above it */}
      <section className="band" aria-label="Write for us">
        <div className="wrap"><Journal compact /></div>
      </section>

      <Briefing />
    </>
  )
}
