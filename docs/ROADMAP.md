# Editorial operating system | Pilot roadmap

[Product specification](PRODUCT_SPEC.md) · [Architecture and risk register](ARCHITECTURE.md)

**Phase 0 only.** Reviewed main at c04867c. Inventory, design, proposed schema, risks and baseline checks are in the architecture document. No product features, migrations, account changes or deployments are included. All items below are pending approval. P0 blocks real editorial data or release. P1 delivers the core pilot. P2 depends on evidence from pilot operation.

## Delivery rules

Approve one phase at a time. Start with 1A only after roadmap approval. Each row is an independent review unit with a fixture or staging check. Paths are proposed, relative to the repo unless identified as private. Use synthetic data in a private sandbox and mock external calls by default. Record changed files, test results, exceptions, cost and rollback in this log for each task. Run lint, type checks, tests and a clean production build for integration changes. Compare reader and Decap screenshots and exercise keyboard and mobile navigation before release. Restore the previous Worker version or disable the new feature on regression. Rehearse data recovery before schema changes. Stop at every phase boundary for review. Production deployment and spending need separate approval.

### Phase 1 · Production foundation

| ID | Proposed change | Independent acceptance check |
|---|---|---|
| 1A P0 | Document trust boundaries in docs/OPERATIONS.md and inventory public refs, previews, environments, CI permissions and recovery owners. | Trace one fictional embargoed article from creation to release on paper. Every pre-release store is private. Identify any exposed legacy material privately and agree remediation before migration. |
| 1B P0 | After 1A create an isolated private staging environment and editorial/access module. | Anonymous, wrong-audience and expired requests fail on every route and hostname. Authorized editor succeeds. Public reader site remains accessible. |
| 1C P0 | After 1B prototype a server-backed Decap adapter in editorial/cms with a disposable private repo. | Demonstrate login, logout, create, edit, upload, preview, workflow transitions and publish to sandbox. Inspect browser traffic and storage for absence of GitHub credentials. Stop if parity fails. |
| 1D P0 | Add a restricted content validator at lib/content and tests for the release boundary. | Reject executable MDX, unsafe links, invalid metadata and unsupported markup before rendering. Existing trusted content and Decap round trips still pass. |
| 1E P0 | Review server/worker.ts, functions/api, public/admin and response headers. | Test origin, state replay, payload limits, disabled forms, throttling and redaction. Pin or self-host admin dependencies. Confirm CSP permits legitimate editor activity. |
| 1F P1 | Reconcile wrangler.toml, build variables, deployment guide and scheduled workflow. | Missing hook visibly reports unavailable scheduling. With a staging hook verify a due fixture appears exactly once and a future fixture stays hidden. Alert on stale output. Rehearse rollback. |
| 1G P1 | Add URL, schema, feed and sitemap tests in app and lib. Prepare domain checklist. | With fixture clock and two origins verify canonical, redirects, social metadata, schema, draft exclusion, empty archives and 48-hour news expiry after rebuild. |
| 1H P1 | Capture UI baselines for components/main-nav.tsx, brand.tsx, site-header.tsx and site-footer.tsx. | Main already contains outside-pointer, focus and Escape handling. Both brand variants use emblem.svg. Check taps, link close, focus return, contrast, aspect ratio and perceived logo weight at 360, 768 and 1440 px. Document discrepancies before changing design. |
| 1I P1 | Audit asset rights and prototype two media/templates with synthetic text. | Check long headlines, safe crops, contrast, dimensions, bytes and deterministic output. Reject unlicensed or active uploads. |

**Gate** Require private staging, working manual CMS, repeatable recovery and a documented domain decision. If the backend experiment fails, keep existing public editing limited to disclosure-safe material and resolve the specification conflict before connecting private work.

### Phase 2 · Discovery pilot

Develop under editorial/ in a private workspace. Keep modules importable without the site. Start with a manual run and one approved feed.

| ID | Proposed change | Independent acceptance check |
|---|---|---|
| 2A P0 | config and migrations for profiles, sources, items, clusters, jobs, usage and events | Reject invalid policies. Load two fictional profiles separately without code changes. Apply migrations to empty D1 and restore a fixture backup. |
| 2B P0 | ingestion/fetch and ingestion/rss after 2A | Replay permitted RSS and Atom, 304, malformed, oversized, redirected and throttled responses. Store only allowed fields. |
| 2C P1 | ingestion/primary and ingestion/gdelt as separate connectors after 2B | Verify attribution, timestamps, rate limits and missing fields on saved samples for each. Unapproved sources remain disabled. |
| 2D P1 | discovery/cluster and discovery/rank after 2B | Repeated imports yield one lead. Syndicated copies count once. Distinct updates survive. Show score breakdown and manual override. |
| 2E P1 | jobs/scheduler after 2D | Stagger hourly polling. Simulate overlapping triggers, timeout, retry, exhausted budget and restart without duplicates. |
| 2F P1 | desk/leads after 2D | Editor can filter, inspect originals, save, dismiss, assign and restore a lead. Verify private authorization and audit trail. |
| 2G P1 | providers/summary after 2F and rights review | Compare a small approved sample to originals, reject invented references and show original links when disabled, over quota or offline. |

**Gate** Record a week of manual baseline and a week of assisted triage. Compare minutes per usable lead, duplicates in the top ten, missed major stories, source diversity and actual spend. Suggested target is at least 20% less triage time with no increase in missed major stories on the editor's reference list. Extend the trial if volume is low. Fix source quality before adding drafting.

### Phase 3 · Evidence and editorial production

| ID | Proposed change | Independent acceptance check |
|---|---|---|
| 3A P0 | research ledger and desk/brief | Trace each material fact to a dated passage or permitted locator. Show contradictions, missing primary evidence and stale figures. Preserve separate angles and editor notes. |
| 3B P1 | drafting adapter after 3A | Generate a structured draft from approved evidence only. Validate section, style, byline, disclosure and citation IDs. Regenerate one section with a reversible diff. |
| 3C P0 | quality rules after 3A | Block unsupported claims, unverifiable quotes, misleading numbers and missing disclosures even for manual drafts. Record human resolution and recheck. |
| 3D P1 | media renderer after 1I | Preview variants in context, replace or crop, require rights, credit, alt text and approval. Simulate generation failure and offer a template. |
| 3E P0 | approval state machine after 3C and 3D | Only a human can approve. Any content, evidence, metadata or image change invalidates approval. Reject concurrent stale saves. |
| 3F P0 | publishing/github and Decap mapping after 1C, 1D and 3E | Round-trip a private fixture. Deny unapproved, premature or altered release. Replaying an approved release produces one sandbox commit. Verify deployed digest, feed, URL, correction and rollback. |

**Gate** Rehearse a complete story and a correction privately. Public Git history persists after rollback. Release only with owner approval at publication time. Track verification minutes, rewrites and corrections. One to three stories per day is a capacity estimate, never a quota.

### Later work

| ID | Proposed change | Independent acceptance check |
|---|---|---|
| 4A P1 | quality/evals with labeled, fictional cases | Include fabricated quotations, misleading statistics, invalid sources, outdated facts, unsupported claims and clean controls. Report misses and false positives by class. No critical seeded failure may pass. |
| 4B P1 | quality/claims and revision history after 4A | Match individual claims to supporting and conflicting passages. Stop after two automated revisions, escalate unresolved issues and retain diffs. |
| 4C P1 | desk/seo | Flag canonical conflicts, title duplication, thin coverage, missing links and broken schema on fixtures. Never insert links or change headlines silently. |
| 4D P2 | media/templates expansion | Grow to twelve templates as coverage warrants. Run crop and typography snapshots per layout. Evaluate optional illustration provider separately. |
| 5A P2 | analytics adapters, one per service | Replay Search Console, Bing, Cloudflare and PageSpeed samples separately. Verify windows, missing values, privacy and duplicate imports. |
| 5B P2 | desk/metrics after 5A | Reconcile traffic, indexing, quality and per-story cost against source exports. Identify stale data. |
| 5C P2 | distribution/drafts | Generate X, LinkedIn and newsletter previews with verified links and human review. No send credentials or automatic posting. |
| 6A P2 | Evaluate one source, model or cache change at a time | Compare against the same labeled set and pilot baseline. Revert quality regressions even if cost falls. |
| 6B P2 | Improve desk usability and job recovery separately | Repeat timed editor tasks and outage drills. Record mobile accessibility, backlog age and recovery time before and after. |

Review Phase 4 results before importing analytics. Review Phase 5 data quality before optimization. Reconsider a standalone product only after sustained editorial use.

## Credentials and manual setup

No new credentials are needed for Phase 0. Check presence and ownership in the relevant dashboard without copying values into tickets, logs or this repository. Separate staging and production. Use secret bindings, minimal scopes, named rotation owners and tested revocation. Public build variables are readable by everyone.

| When | Owner action |
|---|---|
| 1A–1B | Cloudflare administrator inventories Worker routes, Builds, preview URLs, account usage and plan eligibility. Configure Access with an approved identity provider, MFA, editor allowlist, team issuer and audience. Bind private D1 in Phase 2. Add Queue, AI and private R2 bindings only when justified. Prefer dashboard provisioning or narrowly scoped deployment tokens. |
| 1C | Verify current GitHub OAuth app ownership, HTTPS homepage and /api/callback on the active Worker. Keep GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in runtime configuration. Use separate staging identity. Configure private repo access, protected branches, required checks and restricted workflow permissions. Test that the solo editor can satisfy approval rules without bypass privileges. |
| 1F–1G | Confirm NEXT_PUBLIC_SITE_URL is the full HTTPS origin without /search. Keep PREVIEW_DRAFTS=0 for public builds. Check WORKERS_CI behavior and configure CF_DEPLOY_HOOK as a GitHub Actions secret only for the intended environment. Verify hook target, schedule and last successful deployment. |
| Domain launch | Confirm ownership of byzantinedispatch.com before use. Configure DNS and TLS, verify new callbacks and Access policy, rebuild absolute metadata and CMS config, test links, then redirect old reader paths preserving queries. Retain rollback settings. Verify Search Console and Bing ownership and submit sitemaps. |
| Optional email | Defer until domain verification and consent review. Keep NEXT_PUBLIC_NEWSLETTER_ENABLED and NEXT_PUBLIC_SUBMISSIONS_ENABLED at 0 meanwhile. Verify API behavior separately. Configure SPF, DKIM, DMARC, RESEND_API_KEY, RESEND_AUDIENCE_ID, SUBMISSIONS_TO and SUBMISSIONS_FROM only for enabled features. |
| 2–3 | Editor approves source terms, attribution, retention, polling rate, editorial policy, templates and model data handling. Use source keys only where required. Prefer Workers AI binding. Put optional external provider keys in the private Worker. For release use a separate GitHub App installation scoped to the destination, with App ID, installation ID, private key and optional webhook secret. Keep discovery read-only and enforce output path restrictions in the publisher. |
| 5 | Use read-only analytics grants, site IDs, restricted API keys or manual exports. Store any OAuth refresh tokens privately. Check consent requirements before enabling telemetry. |

## Operating estimate

Planning scenario in USD for 30 days. No configured editorial AI or image provider was found. **Expected incremental platform spend is $0 per month** if existing free allowances are available, Access eligibility is confirmed, source licenses are free and optional paid features remain disabled. Existing account usage and invoices are unknown. Excludes labor, domain registration, email, paid feeds, private CI overages and taxes. Check dashboard quotas and commercial terms again before activation.

| Resource and official reference | Pilot load and decision |
|---|---|
| [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [pricing](https://developers.cloudflare.com/workers/platform/pricing/) | One extra Worker. Free 100,000 requests/day, 10 ms CPU per invocation, 50 subrequests, 20,000 static files/version. Twelve hourly sources mean 288 fetches/day. Stagger work and benchmark parse CPU separately from network wait. Split jobs or slow down first. Paid starts at $5/month only with approval. |
| [Builds](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) | Six scheduled and three release builds/day at two minutes each use 540 of 3,000 free minutes/month before previews and retries. Track actual build duration and file count. Four-hour rebuilds cannot guarantee exact release times. |
| [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) and [limits](https://developers.cloudflare.com/d1/platform/limits/) | 200 new records/day at 4 KB for 30 days use about 24 MB before indexes, history and evidence. Free 500 MB per database, 5 GB total, 5 million rows read and 100,000 written daily. Monitor indexed writes and scans. Seven-day recovery window requires separate tested backups for longer retention. |
| [Queues](https://developers.cloudflare.com/queues/platform/pricing/) | Initially use D1 jobs. If needed, 288 small messages/day at three operations each use about 864 of 10,000 free daily operations before retries. Keep durable status in D1 given 24-hour free retention. |
| [R2 Standard](https://developers.cloudflare.com/r2/pricing/) | Optional 90 packages/month at 2 MB each add 180 MB monthly. Free 10 GB-month, 1 million Class A and 10 million Class B operations/month. Set lifecycle rules for disposable renders. |
| [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) | Shared allowance of 10,000 neurons/day. Illustrative GPT-OSS-20B usage for ten summaries and three draft packages totals 40,000 input and 7,500 output tokens/day. At 18,182 and 27,273 neurons per million respectively this is about 932 neurons/day before reasoning, QA and retries. Paid excess at $0.011 per thousand neurons is outside this plan. |
| [FLUX.1 Schnell](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/) | Templates incur $0 inference cost. Optional 1024-square illustration at four tiles × 4.8 plus four steps × 9.6 is 57.6 neurons. Three/day add about 173, bringing the example to 1,105/day. Test actual metering, cropping, rights and output suitability first. |

Treat these as estimates, not spending authorization. Start with zero AI calls. After approval reserve worst-case units atomically before each request, cap images at three daily and total pilot inference at the lesser of 5,000 neurons/day or remaining free headroom. Warn at 80%, block at the cap, reconcile actual billed units including retries and suspend if usage is unknown. No paid fallback. Continue manual editing and template rendering.

[Gemini](https://ai.google.dev/gemini-api/terms) is an optional comparison for permitted public inputs only. Unpaid service data may be reviewed or used for improvement depending on applicable terms. Keep confidential inputs out. Check [Black Forest Labs terms](https://bfl.ai/legal/terms-of-service), applicable model licenses, hosting terms, commercial publication rights and attribution before approving any generated illustration. If unresolved, use owned templates or licensed uploads. No provider selection or rights clearance is implied.

## Completion log

| Phase | Record | Next decision |
|---|---|---|
| 0 | Repository and specification reviewed. Existing tests, lint and type checks passed. Public route sample and limitations documented in ARCHITECTURE.md. No live changes. | Approve or amend the roadmap and authorize 1A. |
