/**
 * The page head used across the site, after the blueprint boards: a dark textured band (or an ivory one),
 * an editorial serif title in title case, and one piece of artwork on the right that belongs to the page:
 * the bust (Opinion, authors), the lattice B (About, 404), the globe (Technology), gold cubes (Explainers),
 * rising bars (Research, decorative only), the curved mosaic (Submit), a mosaic corner (ivory sections) or a faint emblem.
 */
export type HeroArt = 'bust' | 'lattice' | 'globe' | 'cubes' | 'bars' | 'arc' | 'emblem' | 'mosaic' | 'none'
export type HeroTone = 'dark' | 'ivory'

const ART_SRC: Partial<Record<HeroArt, string>> = {
  bust: '/brand/art/bust.webp',
  lattice: '/brand/art/lattice-b.webp',
  globe: '/brand/art/globe.webp',
  cubes: '/brand/art/technology.webp',
  bars: '/brand/art/research-bars.svg',
  arc: '/brand/art/mosaic-arc.webp',
  emblem: '/brand/emblem.svg',
  mosaic: '/brand/art/article-mosaic.webp',
}

export function PageHero({
  eyebrow,
  title,
  standfirst,
  art = 'emblem',
  tone = 'dark',
  texture = 'gold',
  children,
}: {
  eyebrow?: string
  title: string
  standfirst?: string
  art?: HeroArt
  tone?: HeroTone
  texture?: 'gold' | 'red'
  children?: React.ReactNode
}) {
  const src = ART_SRC[art]
  return (
    <section className={`page-hero page-hero--${tone} page-hero--${texture} page-hero--art-${art}`}>
      {src && <img className="page-hero-art" src={src} alt="" aria-hidden="true" />}
      <div className="wrap page-hero-copy">
        {eyebrow && <span className={`eyebrow ruled${tone === 'ivory' ? ' on-light' : ''}`}>{eyebrow}</span>}
        <h1>{title}</h1>
        {standfirst && <p>{standfirst}</p>}
        {children}
      </div>
    </section>
  )
}
