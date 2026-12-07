import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { FORMATS, SECTIONS, TOPICS } from '../lib/taxonomy'

describe('newsroom config', () => {
  const root = path.join(__dirname, '..')
  execFileSync(process.execPath, ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'scripts/generate-cms-config.ts'], { cwd: root })
  const raw = fs.readFileSync(path.join(root, 'public', 'admin', 'config.yml'), 'utf8')
  const config = JSON.parse(raw.replace(/^#.*\n/, ''))
  const articles = config.collections.find((c: { name: string }) => c.name === 'articles')
  const field = (name: string) => articles.fields.find((f: { name: string }) => f.name === name)
  const values = (name: string) => field(name).options.map((o: { value: string }) => o.value)

  it('uses the GitHub backend with the editorial workflow and our OAuth endpoint', () => {
    expect(config.backend).toMatchObject({ name: 'github', repo: 'EchoPrism44/byzantine-dispatch', branch: 'main', auth_endpoint: 'api/auth' })
    expect(config.publish_mode).toBe('editorial_workflow')
  })

  it('brands the sign-in screen with the emblem (or its placeholder until the artwork exists)', () => {
    const expected = fs.existsSync(path.join(root, 'public', 'brand', 'emblem.svg')) ? '/brand/emblem.svg' : '/favicon.svg'
    expect(config.logo_url).toBe(expected)
  })

  it('offers exactly the sections, formats and topics the site knows', () => {
    expect(values('section')).toEqual(SECTIONS.map((s) => s.slug))
    expect(values('format')).toEqual(FORMATS.map((f) => f.slug))
    expect(values('topics')).toEqual(TOPICS.map((t) => t.slug))
  })

  it('writes articles as MDX into content/articles', () => {
    expect(articles).toMatchObject({ folder: 'content/articles', extension: 'mdx', format: 'frontmatter' })
    expect(field('authors')).toMatchObject({ widget: 'relation', collection: 'authors', min: 1 })
  })
})
