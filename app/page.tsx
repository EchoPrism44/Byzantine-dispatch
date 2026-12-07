import Link from 'next/link'
import { AdSlot } from '../components/ad-slot'
import { Emblem } from '../components/brand'
import { NewsletterForm } from '../components/newsletter-form'
import { StoryCard, StoryLabel, StoryMeta, StoryRow, sectionArt } from '../components/story'
import { articleUrl, getAdSlot, getArticlesBySection, getFrontPage } from '../lib/content'
import { SECTIONS } from '../lib/taxonomy'

/** Hero artwork (interim, from the brand blueprint): replace public/brand/art/hero.webp with the final piece. */
const HERO_ART = '/brand/art/hero.webp'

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

function Journal() {
  return (
    <div className="journal">
      <span className="eyebrow">Join our journal</span>
      <h2>Write for Byzantine Dispatch</h2>
      <p>Contribute articles, research and insights. Every published contributor has a permanent author page.</p>
      <Link href="/submit" className="btn btn-gold">Submit Your Work →</Link>
    </div>
  )
}

export default function HomePage() {
  const { lead, topStories, latest, editorsPicks, research } = getFrontPage()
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
              <div className="actions">
                <Link href="/newsletter" className="btn btn-gold">Get the first edition →</Link>
              </div>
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

  // Section bands below the fold: skip pieces already shown above. A section with two or more pieces left gets its own band;
  // single leftovers are pooled into one "More from Byzantine Dispatch" band, so thin sections never look empty.
  const shown = new Set([lead.slug, ...topStories.map((a) => a.slug), ...latest.map((a) => a.slug), ...editorsPicks.map((a) => a.slug), research?.slug])
  const leftovers = SECTIONS.filter((s) => s.slug !== 'news' && s.slug !== 'research')
    .map((s) => ({ section: s, items: getArticlesBySection(s.slug).filter((a) => !shown.has(a.slug)).slice(0, 3) }))
  const grids = leftovers.filter((g) => g.items.length >= 2)
  const more = leftovers.filter((g) => g.items.length === 1).flatMap((g) => g.items)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 6)
  const finding = research?.keyFindings[0]
  const researchNote = research?.research?.period ? `Observation period: ${research.research.period}` : research?.research?.methodology

  return (
    <>
      <section className="hero" aria-label="Lead story">
        <HeroArt src={lead.image || HERO_ART} own={Boolean(lead.image)} />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <span className="eyebrow ruled"><StoryLabel article={lead} /></span>
            <h1><Link href={articleUrl(lead)}>{lead.title}</Link></h1>
            {lead.standfirst && <p className="hero-standfirst">{lead.standfirst}</p>}
            <StoryMeta article={lead} />
            <div className="actions"><Link href={articleUrl(lead)} className="btn btn-gold">Read the {lead.format === 'news' ? 'story' : lead.format} →</Link></div>
          </div>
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
                <div className="picks">{editorsPicks.map((a) => <StoryCard key={a.slug} article={a} standfirst={false} />)}</div>
              </div>
            )}
            {/* The Dispatch Briefing below already asks readers to subscribe, so a house newsletter promo is not repeated here */}
            {!sidebarIsNewsletter && <AdSlot id="sidebar" stacked />}
            <Journal />
          </div>
        </div>
      </section>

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

      <Briefing />
      <Values />
    </>
  )
}
