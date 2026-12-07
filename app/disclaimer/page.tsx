import { StaticPage, pageMetadata } from '../../components/static-page'

export const metadata = pageMetadata('disclaimer')

export default function Page() {
  return <StaticPage slug="disclaimer" />
}
