'use client'

import { useSyncExternalStore } from 'react'

const noop = () => () => {}

function relative(date: string): string | null {
  if (date.length <= 10) return null
  const mins = Math.round((Date.now() - Date.parse(date)) / 60000)
  if (mins < 0 || mins >= 24 * 60) return null
  return mins < 1 ? 'Just now' : mins < 60 ? `${mins} min ago` : `${Math.floor(mins / 60)} hour${mins < 120 ? '' : 's'} ago`
}

/**
 * A story's time. The page is built ahead of time, so it starts as a fixed date ("1 Dec 2026"); in the reader's
 * browser, pieces less than a day old show "3 hours ago" instead, which stays correct however long ago the site was built.
 */
export function TimeAgo({ date, label }: { date: string; label: string }) {
  const text = useSyncExternalStore(noop, () => relative(date) ?? label, () => label)
  return <time dateTime={date}>{text}</time>
}
