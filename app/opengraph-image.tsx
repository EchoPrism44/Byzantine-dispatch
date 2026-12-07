import fs from 'node:fs'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { SITE } from '../lib/site'

export const dynamic = 'force-static'
export const alt = SITE.name
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const emblem = `data:image/svg+xml;base64,${fs.readFileSync(path.join(process.cwd(), 'public', 'brand', 'emblem.svg')).toString('base64')}`

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: '#0b0b0c', color: '#f8f6ee', fontFamily: 'serif' }}>
        <img src={emblem} width={130} height={150} alt="" style={{ marginBottom: 28 }} />
        <div style={{ fontSize: 88, letterSpacing: 14 }}>BYZANTINE</div>
        <div style={{ fontSize: 88, letterSpacing: 14, marginTop: -10 }}>DISPATCH</div>
        <div style={{ display: 'flex', width: 140, height: 2, background: '#d4af37', margin: '30px 0' }} />
        <div style={{ fontSize: 36, fontStyle: 'italic', color: '#d4af37' }}>Beyond the Noise. Beneath the Surface.</div>
      </div>
    ),
    { ...size },
  )
}
