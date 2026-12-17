import { dispatch } from '../../lib/dispatch'

export const dynamic = 'force-static'
export function GET() {
  return Response.json(dispatch())
}
