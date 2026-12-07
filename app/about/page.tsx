import { StaticPage, pageMetadata } from '../../components/static-page'

export const metadata = pageMetadata('about')

export default function Page() {
  return <StaticPage slug="about" />
}
