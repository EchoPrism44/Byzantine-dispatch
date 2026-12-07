import fs from 'node:fs'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { getArticles } from '../../../lib/content'
import { getSection } from '../../../lib/taxonomy'

export const alt = 'Byzantine Dispatch'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const emblem = `data:image/svg+xml;base64,${fs.readFileSync(path.join(process.cwd(), 'public', 'brand', 'emblem.svg')).toString('base64')}`

export function generateStaticParams() {
  const articles = getArticles()
  return articles.length ? articles.map((a) => ({ section: a.section, slug: a.slug })) : [{ section: 'news', slug: 'coming-soon' }]
}

export default async function Image({ params }: { params: Promise<{ section: string; slug: string }> }) {
  const { section, slug } = await params
  const a = getArticles().find((x) => x.slug === slug && x.section === section)
  const title = a?.title ?? 'Byzantine Dispatch'
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '60px 72px', background: '#0b0b0c', color: '#f8f6ee', fontFamily: 'serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #3a3326', paddingBottom: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <img src={emblem} width={48} height={56} alt="" />
            <div style={{ fontSize: 30, letterSpacing: 8 }}>BYZANTINE DISPATCH</div>
          </div>
          <div style={{ fontSize: 22, letterSpacing: 4, color: '#d4af37', textTransform: 'uppercase' }}>{a ? getSection(a.section)?.name : ''}</div>
        </div>
        <div style={{ display: 'flex', fontSize: title.length > 80 ? 56 : 68, lineHeight: 1.08, maxWidth: 1050 }}>{title}</div>
        <div style={{ display: 'flex', width: 120, height: 3, background: '#6b0f1a' }} />
      </div>
    ),
    { ...size },
  )
}
