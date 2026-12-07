'use client'

import { useSyncExternalStore } from 'react'

const read = () => new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const subscribe = () => () => {}

/** Today's date in the reader's time zone (the page itself is pre-built). */
export function Today() {
  return <time suppressHydrationWarning>{useSyncExternalStore(subscribe, read, () => '')}</time>
}
