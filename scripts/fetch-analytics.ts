/**
 * Writes content/analytics.json from Cloudflare Web Analytics, for the Trending and Most Read sections.
 * Runs before every build. It needs three environment variables, set in Cloudflare Pages (Settings → Variables):
 *   CF_API_TOKEN   a token with only the "Account Analytics: Read" permission (keep it secret)
 *   CF_ACCOUNT_ID  your Cloudflare account ID
 *   CF_SITE_TAG    the Web Analytics site tag of byzantine-dispatch (Web Analytics → the site → "Manage site")
 * Without them, or if the request fails, it writes an empty file and the sections stay hidden. It never invents numbers.
 *
 *   node scripts/fetch-analytics.ts
 */
import fs from 'node:fs'
import path from 'node:path'

const out = path.join(process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(process.cwd(), 'content'), 'analytics.json')
const empty = { trending: [], mostRead: [] }
const { CF_API_TOKEN: token, CF_ACCOUNT_ID: account, CF_SITE_TAG: siteTag } = process.env

const QUERY = `query ($account: String!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) {
  viewer { accounts(filter: { accountTag: $account }) {
    rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 50, orderBy: [count_DESC]) { count dimensions { requestPath } }
  } }
}`

type Row = { path: string; views: number }

async function views(hours: number): Promise<Row[]> {
  const now = new Date()
  const filter = { siteTag, datetime_geq: new Date(now.getTime() - hours * 3600_000).toISOString(), datetime_leq: now.toISOString(), bot: 0 }
  const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { account, filter } }),
    signal: AbortSignal.timeout(15_000),
  })
  const json = (await res.json()) as { data?: { viewer?: { accounts?: { rumPageloadEventsAdaptiveGroups?: { count: number; dimensions: { requestPath: string } }[] }[] } }; errors?: { message: string }[] }
  if (!res.ok || json.errors?.length) throw new Error(json.errors?.map((e) => e.message).join('; ') || `HTTP ${res.status}`)
  const groups = json.data?.viewer?.accounts?.[0]?.rumPageloadEventsAdaptiveGroups ?? []
  // Only article pages (/section/slug) can rank
  return groups.map((g) => ({ path: g.dimensions.requestPath.replace(/\/$/, ''), views: g.count })).filter((r) => /^\/[a-z]+\/[a-z0-9-]+$/.test(r.path) && r.views > 0)
}

async function main() {
  if (!token || !account || !siteTag) {
    fs.writeFileSync(out, `${JSON.stringify(empty, null, 2)}\n`)
    console.log('Analytics: CF_API_TOKEN / CF_ACCOUNT_ID / CF_SITE_TAG not set; Trending and Most Read stay hidden.')
    return
  }
  try {
    const [trending, mostRead] = await Promise.all([views(24), views(24 * 7)])
    fs.writeFileSync(out, `${JSON.stringify({ updated: new Date().toISOString(), trending, mostRead }, null, 2)}\n`)
    console.log(`Analytics: ${trending.length} trending and ${mostRead.length} most-read pages.`)
  } catch (err) {
    fs.writeFileSync(out, `${JSON.stringify(empty, null, 2)}\n`)
    console.warn(`Analytics: request failed (${(err as Error).message}); sections stay hidden.`)
  }
}

await main()
