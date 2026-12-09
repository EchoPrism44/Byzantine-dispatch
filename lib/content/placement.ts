/**
 * Homepage placement: each story appears once across the curated sections, in the order they are filled.
 * Latest News is deliberately not placed through this, so a recent story shows there even when it is also a Top Story.
 */
export function createPlacer(initial: Iterable<string> = []) {
  const shown = new Set(initial)
  return {
    has: (slug: string) => shown.has(slug),
    mark(items: { slug: string }[]) {
      for (const a of items) shown.add(a.slug)
    },
    /** Up to `max` unseen items; none at all when fewer than `min` are left, so a thin section stays hidden. */
    take<T extends { slug: string }>(items: T[], max: number, min = 1): T[] {
      const out = items.filter((a) => !shown.has(a.slug)).slice(0, max)
      if (out.length < min) return []
      for (const a of out) shown.add(a.slug)
      return out
    },
  }
}
