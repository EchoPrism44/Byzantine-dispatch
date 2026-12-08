import Link from 'next/link'
import { StaticPage, pageMetadata } from '../../components/static-page'

export const metadata = pageMetadata('about')

export default function Page() {
  return <StaticPage slug="about" art="lattice" actions={<Link href="/editorial-standards" className="btn btn-gold">Our Editorial Standards →</Link>} />
}
