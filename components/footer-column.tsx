'use client'

import { useEffect, useRef } from 'react'

/**
 * A footer link column. Rendered open, so desktop and no-JavaScript readers always see the links;
 * on phones it folds closed after loading so the footer stays short.
 */
export function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (ref.current && window.matchMedia('(max-width: 719px)').matches) ref.current.open = false
  }, [])
  return (
    <details ref={ref} className="footer-col" open>
      <summary><h2>{title}</h2></summary>
      {children}
    </details>
  )
}
