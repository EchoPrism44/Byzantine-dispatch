/**
 * The page head used across the site, from the design canvas: cracked gold texture, a faint Roman arcade,
 * the visored bust (or the lattice B on About) on the right, a carved Cinzel title in gold leaf and an ornament rule.
 */
type Art = 'bust' | 'lattice' | 'none'

export function Ornament() {
  return (
    <div className="bz-orn" aria-hidden="true">
      <i />◆ ❖ ◆<i />
    </div>
  )
}

export function PageHero({
  eyebrow,
  title,
  standfirst,
  art = 'bust',
  children,
}: {
  eyebrow?: string
  title: string
  standfirst?: string
  art?: Art
  children?: React.ReactNode
}) {
  return (
    <section className={`page-hero page-hero--${art}`}>
      <span className="page-hero-arcade" aria-hidden="true" />
      {art === 'bust' && <img className="page-hero-art" src="/brand/art/bust.webp" alt="" aria-hidden="true" />}
      {art === 'lattice' && <img className="page-hero-art page-hero-lattice" src="/brand/art/lattice-b.webp" alt="" aria-hidden="true" />}
      <div className="wrap page-hero-copy">
        {eyebrow && <span className="eyebrow ruled">{eyebrow}</span>}
        <h1>{title}</h1>
        <Ornament />
        {standfirst && <p>{standfirst}</p>}
        {children}
      </div>
    </section>
  )
}
