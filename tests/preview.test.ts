import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { describe, expect, it } from 'vitest'

type Component = {
  id: string
  pattern: RegExp
  fromBlock: (m: RegExpMatchArray) => Record<string, string | undefined>
  toBlock: (o: Record<string, string>) => string
  toPreview: (o: Record<string, string>, getAsset?: (p: string) => string) => string
}

// Run the newsroom preview script against a stand-in for Decap CMS's globals
const components: Component[] = []
const templates: Record<string, unknown> = {}
const styles: string[] = []
const window = { BD_SITE: { css: ['/_next/static/chunks/site.css'], htmlClass: 'font-a font-b' } }
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'admin', 'preview.js'), 'utf8'), {
  window,
  h: () => null,
  createClass: (spec: unknown) => spec,
  CMS: {
    registerPreviewStyle: (href: string) => styles.push(href),
    registerPreviewTemplate: (name: string, t: unknown) => (templates[name] = t),
    registerEditorComponent: (c: Component) => components.push(c),
  },
})
const byId = (id: string) => components.find((c) => c.id === id)!

/** What Decap does: match the block from its start, then rebuild it from the parsed fields. */
const roundTrip = (c: Component, block: string) => {
  const m = block.match(c.pattern)
  expect(m, `${c.id} should match ${block}`).toBeTruthy()
  expect(m!.index).toBe(0)
  return c.fromBlock(m!)
}

describe('newsroom preview', () => {
  it('loads the site stylesheet, then the preview overrides', () => {
    expect(styles).toEqual(['/_next/static/chunks/site.css', '/admin/preview.css'])
    expect(Object.keys(templates).sort()).toEqual(['articles', 'live', 'pages'])
  })

  it('never uses the multiline flag (Decap would let a pattern match later blocks)', () => {
    for (const c of components) expect(c.pattern.flags, c.id).not.toContain('m')
  })

  it('round-trips every article block, including quotes in text', () => {
    const cases: [string, Record<string, string>][] = [
      ['pullquote', { text: 'Markets move fast; "claims" move faster.', cite: 'A source, 2026' }],
      ['keystat', { value: '1 in 4', label: 'Validators "inactive"' }],
      ['note', { title: 'Method note', text: 'Line one.\nLine two.' }],
      ['figure', { src: '/images/uploads/chart.png', alt: 'A chart', caption: 'Caption & more', credit: 'Byzantine Dispatch' }],
    ]
    for (const [id, data] of cases) {
      const c = byId(id)
      const block = c.toBlock(data)
      expect(roundTrip(c, block)).toMatchObject(data)
    }
  })

  it('writes the same MDX the site renders', () => {
    expect(byId('keystat').toBlock({ value: 'X', label: 'Y' })).toBe('<KeyStat value="X" label="Y" />')
    expect(byId('pullquote').toBlock({ text: 'Q' })).toBe('<PullQuote>\nQ\n</PullQuote>')
    expect(byId('note').toBlock({ title: 'Note', text: 'T' })).toBe('<Note>\nT\n</Note>')
  })

  it('reads blocks written by hand on one line', () => {
    expect(roundTrip(byId('pullquote'), '<PullQuote>Short quote.</PullQuote>')).toMatchObject({ text: 'Short quote.' })
  })

  it('escapes text in previews', () => {
    expect(byId('note').toPreview({ title: '<b>', text: '<script>x</script>' })).not.toContain('<script>')
  })
})
