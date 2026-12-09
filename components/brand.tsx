import Link from 'next/link'

/**
 * The emblem: a lattice "B" inside a hexagon (public/brand/emblem.svg). Replace the files in public/brand/
 * with the final artwork and every use updates: masthead, footer, favicon, newsroom sign-in.
 * The masthead and footer both use the full emblem, so the mark is identical everywhere; emblem-small.svg
 * (without the fine lattice lines) is kept for tiny sizes such as thumbnail badges.
 */
export function Emblem({ className = 'emblem', small = false }: { className?: string; small?: boolean }) {
  return <img className={className} src={small ? '/brand/emblem-small.svg' : '/brand/emblem.svg'} alt="" aria-hidden="true" width={97} height={112} />
}

type Variant = 'masthead' | 'compact' | 'footer'

/** Emblem plus the "Byzantine / Dispatch" wordmark, at masthead, compact or footer size. */
export function Brand({ variant = 'compact' }: { variant?: Variant }) {
  return (
    <Link href="/" className={`brand brand-${variant}`} aria-label="Byzantine Dispatch home">
      <Emblem />
      <span className="wordmark" aria-hidden="true">
        <span>Byzantine</span>
        <span>Dispatch</span>
      </span>
    </Link>
  )
}
