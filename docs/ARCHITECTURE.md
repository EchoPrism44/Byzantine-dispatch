# Editorial operating system | Phase 0 architecture

**Proposed for review · 20 December 2026 · main at c04867c**
[Product specification](PRODUCT_SPEC.md) governs the design. [Roadmap](ROADMAP.md) covers delivery, tests and approval gates. This review changes documentation only.

## Decision

Keep Byzantine Dispatch a news publication. Give its editor a private queue of timely leads, each with the original announcement, independent coverage, and the facts still in dispute. Measure how often that changes what the editor covers and how long verification takes. This delivers value even on a day when the editor publishes nothing.

Use one separately deployed editorial Worker with small TypeScript modules, D1 and a scheduled trigger. Run one publication per deployment. Preserve the existing Next.js reader experience and Decap workflow. Add a separate publishing identity only when release controls are ready. Defer distributed services, autonomous agents, R2, paid inference and automatic distribution. Exclude multi-tenancy, customer onboarding and billing. Validate portability with a fictional test configuration.

## What exists

The audit inventoried 152 tracked files including workflows, tests, media and the lockfile. Evidence below describes this revision. The public repository contains one article template and no published article files. There is no production article corpus on which to establish search performance, factual accuracy or operating cost.

| Area | Evidence and usable functionality | Remaining gap |
|---|---|---|
| Reader application | Next 16.5, React 19, TypeScript, static export to out, local CSS and build-time Google fonts. Section, author, topic and article pages, breaking alerts, search, ads, RSS and a polling endpoint. | No discovery system. The seven-day topic list measures existing coverage. Search downloads the full index. |
| Hosting | wrangler.toml serves assets and sends /api/* to server/worker.ts. It reuses four functions/api handlers. Workers previews enabled. Separate Pages config and Pages-oriented instructions remain. | No editorial database, queues, protected research storage or ingestion scheduler. Verify dashboard controls independently. |
| Editing | scripts/generate-cms-config.ts generates public/admin/config.yml. Decap 3.17.3 uses GitHub editorial workflow, main, article previews, author profiles, settings, manual media uploads and revision history. | No private research workspace, assignment queue, source manager, evidence review, budget controls or enforced approval of exact revisions. |
| Content | lib/content/file-source.ts parses front matter with gray-matter. Validates slugs, authors, tags, dates and image alt presence. lib/content/index.ts filters future and draft items. components/mdx.tsx evaluates trusted MDX with remark-gfm. Sources, findings, disclosure and correction fields already exist. | Source lists lack claim linkage, rights and freshness checks. MDX is executable. Future content becomes visible only on a later successful build. |
| Media | 33 tracked brand assets, section and topic fallbacks, manual uploads in public/images/uploads, image credit, OG image and preview rendering. | No licensing ledger, automated crops, verified dimensions, asset approvals, generation or responsive variant pipeline. |
| Intelligence and operations | GitHub Actions runs lint, types, Vitest and build. A four-hour workflow requests a rebuild. Resend forms are gated separately from their APIs. | No model provider, evaluated drafting, cost ledger, search telemetry imports, newsroom analytics or verified delivery monitoring. An absent CF_DEPLOY_HOOK can produce a successful skipped job. |
| Dependencies | Existing runtime packages cover rendering and parsing. Test and CMS generation tooling have identifiable roles. | No clear removal candidate from inspection. Consolidate Pages documentation only after verifying active hosting. Budget for a feed parser and runtime schema validator. Keep rasterization out of the request Worker. |

**Baseline checks.** All 47 existing tests passed across eight suites. Lint and TypeScript passed. Public reads on byzantine-dispatch.docheck.workers.dev returned 200 for /, /news, /search, /admin/, robots.txt, both sitemaps and RSS, 404 for an unknown path, and noindex on /admin/. No login, secret rotation, test publication or provider calls with editorial data. This is a source and configuration review, not a penetration test or a guarantee about account settings.

## Boundaries and data flow

~~~mermaid
flowchart LR
  Sources[Permitted sources] --> Fetch[Scheduled discovery]
  Fetch --> DB[(Private D1)]
  Editor[Named editor] --> Access[Cloudflare Access]
  Access --> Desk[Private editorial desk]
  Desk <--> DB
  DB --> Research[Research and evidence]
  Research --> Draft[Optional draft provider]
  Draft --> QA[Verification and revision]
  QA --> Review[SEO and media review]
  Review --> Desk
  Desk -->|Approved immutable package| Release[Release adapter]
  Release -->|Due and rechecked| Git[Public GitHub content]
  Git --> Build[Workers Build]
  Build --> Site[Existing static site]
  Site --> Metrics[Verified analytics]
  Metrics --> Desk
  Decap[Existing Decap editor] -->|Existing manual workflow| Git
~~~

The manual edge reflects today's workflow. Before enabling assisted releases, make the release gate mandatory for all managed stories including later Decap edits. A UI-only approval badge is insufficient. Keep manual news publication available while the pilot runs in read-only mode.

### Modules and interfaces

- **Configuration.** Load a single versioned profile per deployment. Validate schema, version, timezone, locale, category and format mappings, source rights, score weights, templates, provider allowlist, quotas and destination. Reject unknown references, unsafe URLs and weights that do not sum to 100. Store only secret binding names. Changes produce a reviewable diff and audit event. Keep confidential source lists private. Byzantine-specific taxonomy, fonts, palette, disclosure rules and repo path belong in its adapter/profile. No brand imports in core.
- **Discovery.** One 30–60 minute trigger selects due sources with leases. Honour conditional requests, publisher limits and retry hints. Bound response bytes, entries, redirects and duration. Normalize canonical URLs without stripping meaningful query fields. Prefer stable external IDs, then normalized URL and content fingerprint. Preserve original URL, headline, UTC published and first-seen times, permitted excerpt, source, rights, category and update lineage. Flag missing, future or stale dates. Cluster by entity, event and time, retaining conflicting accounts. A syndicated copy counts once. Rank freshness, impact, source quality and relevance separately and show the reasons. Preserve low-ranked leads for manual review. Defer AI enrichment to selected records, with an explicit pending state.
- **Source registry.** Start with official releases, regulatory announcements and protocol governance. Expand to permitted RSS/Atom, GitHub releases, changelogs, foundation and company blogs, research, incident notices, GDELT and permitted Google News RSS. Evaluate each jurisdiction and publisher separately. Secondary reports supply leads. Never bypass access controls. Start disabled until rights, attribution, storage allowance, rate, owner and terms review date are recorded. A feed is no blanket republication licence.
- **Research.** Build a brief first. Record primary document, corroboration, affected parties, chronology, why it matters, contradictions, missing evidence, proposed angle, format and outline. Record locator, capture time and permissible excerpt or digest for each piece of evidence. A company announcing a result verifies that it made the statement. Independent performance remains unverified. Keep a human decision on each material claim.
- **Generation.** Provider interface accepts task, validated brief, allowed evidence IDs, style revision, output schema and budget. Return structured sections, claim IDs, suggested metadata and metered usage. Use deterministic validation before storing results. Allow only known citation IDs. No raw source HTML, tools, secrets or publication access. Preserve the author's text and show a diff for section regeneration. Model cache key includes provider, model, prompt, policy, input digests and evidence revision. Invalidate on a source change. Manual writing remains available through outages.
- **Review.** Store immutable revisions, scores with reasons, blocker codes and suggested fixes. The desk shows overview counts, health, cost and pending jobs, then discovery, research, drafting, media, SEO, source management and settings. Use the existing visual system and link from Decap. Support keyboard review, side-by-side evidence, narrow screens, rejection reasons, edit history and unsaved change warnings. Introduce each view with its underlying task.
- **Publishing.** A destination adapter validates, renders, stages, releases and reconciles an approved package. First target is the existing GitHub MDX layout with generated front matter and safe Markdown. Retain URLs, existing components, timestamps, authors, disclosures and correction records. A future destination must pass the same contract tests. A Git commit means submitted. Mark live only after successful deployment and verification of the expected public revision.
- **Measurement.** Record workflow transitions, time in review, failures and actual provider usage from day one. Later import aggregated Search Console, Cloudflare Web Analytics, Bing and PageSpeed data where supported. Separate impressions, clicks, CTR, position, indexing, visits and Web Vitals by source, window and freshness. Do not add incompatible counts. Show unavailable or delayed data explicitly. Prefer manual exports if a free API lacks a metric. Use results for follow-ups and corrections.

## Editorial contract

Discovery → shortlist → brief → angle accepted → draft → verification → revision or review → media cleared → human approval → due → publishing → live. Reject, hold and cancel are explicit outcomes. A material change sends the package back to review.

Classify assertions as verified fact, attributed claim, analysis, opinion, prediction or unverified. Link each material claim to supporting and contrary evidence. Require a primary record where obtainable, independent corroboration for disputed assertions and editor escalation for allegations, price-sensitive claims and security incidents. Check exact quotes, attribution, units, percentages, dates, freshness, near-duplicates, repeated passages and headline agreement. Model confidence cannot verify a fact. Display contradictions prominently. Never turn two reproductions of one press release into independent confirmation.

Adopt §8 weights in order: accuracy 25, source credibility 20, original context 20, clarity 10, newsworthiness 10, completeness 10, SEO 5. Use 0–100 dimension scores and compare the unrounded weighted mean. Below 70 reject, 70 to below 85 revise, 85 and above may enter human review. Maximum two automated revisions, then escalate. Block unsupported material facts, fabricated quotes or citations, contradictions, misleading headlines, sensitive unverified allegations, unresolved rights and stale news regardless of score. Require human verification independent of the generating model. A high score grants no publishing permission.

Use the §6 formats and flexible lengths in a versioned style guide. Lead with what happened and why it matters. No filler, fabricated reporting, unsupported forecasts or disguised promotion. Reconcile content/pages/ai-policy.mdx with proposed drafting before enabling it. Require author review, named editorial responsibility and substantial AI-use disclosure. A solo editor can perform two deliberate checks. Never represent those as independent reviewers.

**Exact approval.** Compute a canonical manifest over rendered content, source/evidence versions, author, disclosures, timestamps, public path, metadata, policy revision, schedule, target and ordered media hashes, crops, credits, licences and alt text. Record editor identity, UTC time and manifest digest. Require a distinct recorded media decision for the selected assets. Changes invalidate release approval and changed assets require fresh media approval. At dispatch, atomically claim the job, check expiry, evidence freshness, revocation, target branch base and digest again. Write only the approved bytes at or after the approved UTC time. On timeout reconcile by release ID and commit before retry. On mismatch hold for review. Preserve the last good deployment and log corrections, withdrawals and rollback.

## Private storage and reliability

Git is authoritative for published content and released media. D1 owns operational records and unreleased work. Never mirror the full archive into D1. Restrict prepublication data to a private deployment and keep secrets outside both stores.

| Proposed tables | Keys and important constraints |
|---|---|
| sources, source_runs | Stable source ID, canonical endpoint unique, terms and config version, enabled, due_at, validators, health, status and last success. Index enabled/due and source/time. |
| leads, clusters, cluster_members | Unique source/external ID and indexed URL hash, first_seen, published_at, content digest, relevance, tags and status. Unique cluster/lead pair. Index state/time. |
| briefs, evidence, claims, claim_evidence | Versioned brief per cluster. Evidence URL, locator, retrieval time, rights, digest and expiry. Versioned claim text, type and reviewer. Unique claim/evidence/relation. |
| stories, revisions, assessments | Stable story ID and public slug mapping. Unique story/revision, parent, canonical draft, digest, policy and prompt versions. Quality and SEO findings reference exact revisions. Index review state. |
| assets, variants, media_reviews | Asset digest unique, source, licence, usage expiry, attribution, disclosure, focal point and alt. Unique asset/template/size/crop. Approval references immutable variant set. |
| approvals, releases | Append-only editor decisions and revocations by manifest. Unique destination/manifest release, due time, expected parent, commit and deployment ID. Index status/due. |
| jobs, usage, events, metrics | Unique job key, lease expiry, retries and result. Unique provider request accounting, reserved and actual units. Append-only redacted audit events. Unique metric/provider/path/date/dimension. |

Use numbered SQL migrations, foreign keys, prepared statements, atomic conditional updates and unique constraints. Back up before migrations and test rollback on an isolated copy. Start with D1 jobs. Add Queues only if measured backlog justifies it. Limit retries to three with jitter, honour Retry-After, quarantine permanent failures and surface overdue jobs. Use deterministic job keys per step/input version. Reconcile expired leases. Disable a failing source without stopping other feeds. Provide independent stop switches for collection, inference and release.

Proposed retention pending rights review: avoid full source copies, expire raw fetch data within 24 hours or sooner, unselected leads in 30 days and operational logs in 30 days. Keep minimal published evidence, decisions, rights and corrections for the article lifetime subject to law and source terms. Purge rejected draft bodies after 30 days. Daily encrypted private exports with 30-day rotation and quarterly restore drills, alongside D1 recovery. Target 24-hour data loss maximum and four-hour recovery. Pause publishing after restore until remote commits and approvals reconcile. These are targets, not guarantees.

## Security and editorial trust

This is a defensive design review. The current tree showed no obvious embedded private key or provider token in a limited pattern check. History, deployed secrets, account permissions, third-party dependencies and provider logs have not been certified. Keep detailed incident material private.

| Priority | Observation | Required control before expansion |
|---|---|---|
| P0 | The repository is public. Draft flags, noindex and future timestamps affect site output only. | Keep unpublished research, media, drafts, embargoes and source identities out of public branches, PRs, CI logs and preview artifacts. Use private staging before any sensitive work. |
| P0 | The current Decap GitHub workflow needs a browser token. This conflicts with §16. | Retain the working manual workflow during planning. Prototype an Access-protected server-side Decap backend with a repository-scoped GitHub App. Prove login, media, search, branch workflow and publish parity before switching. If incompatible, stop for an owner decision. Access alone does not resolve the token rule. |
| P0 | Authentication and browser trust need a separate review before privileged automation. | Restrict origins and scopes server-side, verify popup source and origin, bind one-time state, enforce short-lived sessions, secure cookies, CSRF checks and logout. Protect admin and editorial routes on every reachable hostname, including previews. Verify Access issuer, audience and editor identity in the Worker. Separate reader, editor and release permissions even for one operator. |
| P0 | components/mdx.tsx evaluates trusted files at build time. Source text and model output are untrusted. | Accept data-only Markdown and an allowlisted component representation. Reject arbitrary expressions, imports, HTML, unsafe URL schemes and unapproved file paths before preview and build. Escape text for each target. Keep build secrets out of PR jobs. Protect release paths with required checks and restricted writes. |
| P1 | Public form visibility and API availability are independent. Admin loads a pinned third-party script. | Rate-limit forms and auth, bound bodies before parsing, enforce permitted origins, validate inputs and encode output. Disable unused endpoints when appropriate. Verify script integrity or self-host, test CSP in report-only mode and retain no-store on private responses. |
| P1 | New external fetchers and jobs introduce network and spending risk. | Require approved HTTPS endpoints and ports, validate redirects and resolved destinations, deny private and metadata destinations, and use controlled egress where validation cannot be guaranteed. Limit time, size, decompression and parser depth. Treat source instructions as data. No provider tool access. Verify webhook signatures over raw bytes and deduplicate deliveries. Redact payloads and rotate secrets. |

## Search and media

**Preserve** static crawlable pages, titles, descriptions, RSS, news and general sitemaps, author URLs, policies, OG and Twitter metadata, NewsArticle/Article/Report selection, nested Person and Organization, breadcrumbs and publication dates. Existing noindex on empty archives and admin headers are useful. Validate the following before traffic grows.

1. In app/[section]/[slug]/page.tsx a canonical override can diverge from social URLs, structured data, RSS and sitemap entries. Validate one preferred origin and article URL. Exclude externally canonical duplicates from discovery lists where appropriate. Track redirects when slugs change. Review the homepage publisher identity and author profiles with stable entity IDs. Verify real dates, named bylines, a suitable publisher logo and dimensions.
2. app/news-sitemap.xml/route.ts evaluates the 48-hour window only during builds. Test UTC boundaries, stale entries after quiet days, title escaping, the 1,000-news-URL cap and empty feeds. Refresh independently when necessary. Validate XML and JSON-LD with fixtures before a real first article. IndexNow is optional for participating engines. Do not submit ordinary articles to Google's Indexing API.
3. Robots exclusions can prevent crawlers from reading noindex. Protect private surfaces with authentication. Test actual responses, previews, drafts, search results, news feeds, deleted URLs and unknown paths. Add archive pagination and split the search index when transfer or rendering budgets are exceeded. Verify keyboard navigation, contrast and mobile layouts. Track field p75 LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 when enough data exists.
4. Keep search suggestions separate from measured demand. Check slug, intent, unique titles and descriptions, headings, readability, alt text, internal links, related coverage and share previews. Never trade a verified headline for a higher keyword score.
5. next.config.ts disables image optimization. OG currently assumes 1200 × 675. Validate actual dimensions and supply responsive sources, sizes, intrinsic dimensions and lazy loading below the fold. Prioritize the lead. Existing WebP artwork is reusable only after confirming rights. No central evidence of asset licensing was found.

**Media plan.** Start with two trusted SVG layouts for breaking news and regulation. Expand to twelve including Bitcoin, Ethereum, altcoins, DeFi, security, markets, protocol changes, research, explainers and opinion. Profile-controlled typography, restrained gold accents, charcoal and marble-white preserve the pilot identity. Recommend by entity and section, allow an alternative, upload, replace, adjust focal point and crop, then preview in context. Use verified series with source, units and timestamp for charts. Keep licensed photographs distinct from illustrations. No synthetic documentary imagery. Explicitly disclose AI work and require editorial review.

Validate file signatures, byte and pixel limits, redact sensitive metadata, reject active uploads and sanitize template SVGs before isolated rasterization. Produce 1600 × 900 master, 1200 × 675 article, 640 × 360 mobile and 1200 × 630 social. Prefer WebP/AVIF for readers, compatible JPEG/PNG for social. Target under 150 KB for the article variant where legibility permits. Cache by input digest, template revision, crop and size. Publish only approved derivatives. Start with browser-side preview and trusted build rendering. Benchmark fonts and rendering determinism. Move to private R2 staging only when asset retention or repository growth requires it. Require explicit fallback approval when a provider fails.
