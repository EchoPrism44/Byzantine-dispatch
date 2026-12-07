/**
 * Runs after `next build`. Records which stylesheet(s) and font classes the built site uses, in out/admin/site-styles.js,
 * so the newsroom preview (public/admin/preview.js) renders articles with the site's real CSS and fonts.
 * The built CSS file name changes on every build, which is why this can't be a fixed path.
 */
import fs from 'node:fs'
import path from 'node:path'

const out = path.join(process.cwd(), 'out')
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8')

const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)]
  .map((m) => /href="([^"]+)"/.exec(m[0])?.[1])
  .filter((href): href is string => Boolean(href && href.startsWith('/') && href.endsWith('.css')))
const htmlClass = /<html[^>]*\sclass="([^"]*)"/.exec(html)?.[1] ?? ''

if (css.length === 0) throw new Error('write-preview-styles: no stylesheet found in out/index.html')

fs.writeFileSync(
  path.join(out, 'admin', 'site-styles.js'),
  `// Generated after build by scripts/write-preview-styles.ts\nwindow.BD_SITE = ${JSON.stringify({ css: [...new Set(css)], htmlClass })};\n`,
)
console.log(`Newsroom preview styles: ${css.join(', ')}`)
