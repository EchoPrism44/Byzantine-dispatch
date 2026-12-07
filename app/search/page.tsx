import type { Metadata } from 'next'
import { SearchBox } from '../../components/search-box'

export const metadata: Metadata = { title: 'Search', description: 'Search Byzantine Dispatch.', alternates: { canonical: '/search' }, robots: { index: false, follow: true } }

export default function SearchPage() {
  return (
    <div className="wrap">
      <header className="page-head">
        <span className="eyebrow ruled">Search</span>
        <h1>Search</h1>
      </header>
      <SearchBox />
    </div>
  )
}
