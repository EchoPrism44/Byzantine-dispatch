import { PageHero } from '../../components/page-hero'
import type { Metadata } from 'next'
import { SearchBox } from '../../components/search-box'

export const metadata: Metadata = { title: 'Search', description: 'Search Byzantine Dispatch.', alternates: { canonical: '/search' }, robots: { index: false, follow: true } }

export default function SearchPage() {
  return (
    <>
      <PageHero title="Search" standfirst="Every story, report and essay we have published." />
      <div className="wrap">
      <SearchBox />
      </div>
    </>
  )
}
