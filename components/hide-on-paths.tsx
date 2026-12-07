'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Renders children everywhere except on the given paths (used so a promo never repeats a page's own call to action). */
export function HideOnPaths({ paths, children }: { paths: string[]; children: ReactNode }) {
  const pathname = usePathname().replace(/\/$/, '') || '/'
  return paths.includes(pathname) ? null : <>{children}</>
}
