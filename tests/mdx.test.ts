import { describe, expect, it } from 'vitest'
import { withInArticleSlot } from '../components/mdx'

const M = '<InArticleAd />'

describe('withInArticleSlot', () => {
  it('inserts the slot after the third ordinary paragraph', () => {
    const out = withInArticleSlot(['One.', 'Two.', 'Three.', 'Four.'].join('\n\n'))
    expect(out.split('\n\n')).toEqual(['One.', 'Two.', 'Three.', M, 'Four.'])
  })

  it('skips headings, lists, tables and code blocks', () => {
    const src = ['## Heading', 'One.', '- a\n- b', 'Two.', '| a | b |\n| - | - |', '```\ncode\n\nmore code\n```', 'Three.', 'Four.'].join('\n\n')
    const blocks = withInArticleSlot(src).split('\n\n')
    expect(blocks[blocks.indexOf('Three.') + 1]).toBe(M)
    expect(blocks.filter((b) => b === M)).toHaveLength(1)
  })

  it('leaves short articles alone', () => {
    const src = 'One.\n\nTwo.\n\nThree.'
    expect(withInArticleSlot(src)).toBe(src)
  })
})
