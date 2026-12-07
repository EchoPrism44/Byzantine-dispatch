import fs from 'node:fs'
import path from 'node:path'
import Link from 'next/link'

/**
 * The emblem. Drop the final artwork at public/brand/emblem.svg and it is used everywhere automatically;
 * until then a geometric placeholder (hexagon + B) stands in.
 */
const hasArtwork = fs.existsSync(path.join(process.cwd(), 'public', 'brand', 'emblem.svg'))

export function Emblem({ className = 'emblem' }: { className?: string }) {
  if (hasArtwork) return <img className={className} src="/brand/emblem.svg" alt="" aria-hidden="true" />
  return (
    <svg className={className} viewBox="0 0 92 104" fill="none" aria-hidden="true">
      <path d="M46 3 89 27.5v49L46 101 3 76.5v-49L46 3Z" stroke="currentColor" strokeWidth="3" />
      <path d="M46 3v98M3 27.5l86 49M89 27.5l-86 49" stroke="currentColor" strokeWidth="0.8" opacity="0.45" />
      <path d="M33 26h17c9 0 14.5 4.5 14.5 11.5 0 5-3 8.5-7.5 10 6 1.3 9.8 5.4 9.8 11.3C66.8 67 60.6 78 50 78H33V26Zm9 8v14h7c4.3 0 6.7-2.6 6.7-7s-2.4-7-6.7-7h-7Zm0 21.5V70h8c4.8 0 7.5-2.8 7.5-7.3s-2.7-7.2-7.5-7.2h-8Z" fill="currentColor" />
    </svg>
  )
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Byzantine Dispatch home">
      <Emblem />
      <span className="wordmark" aria-hidden="true">
        Byzantine<br />Dispatch
      </span>
    </Link>
  )
}
