import { StaticPage, pageMetadata } from '../../components/static-page'

export const metadata = pageMetadata('terms')

export default function Page() {
  return <StaticPage slug="terms" />
}
