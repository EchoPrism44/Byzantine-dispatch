# Byzantine Dispatch — AI-Assisted Newsroom and Editorial Intelligence Platform

## 1. Project background

Byzantine Dispatch is an independent cryptocurrency, blockchain, financial technology and digital asset news and research publication.

Repository: https://github.com/EchoPrism44/Byzantine-dispatch

The existing project includes a public-facing publication website, article pages, editorial categories, research sections and a Decap CMS-based newsroom.

My objective is to transform Byzantine Dispatch into a professional, low-maintenance, AI-assisted publication that can initially be operated by a single editor alongside full-time employment.

The platform must prioritise editorial credibility, factual accuracy, original analysis, search visibility and sustainable operating costs.

It must not become an automated content farm.

## 2. Existing architecture audit

Before implementing anything:

- Inspect the entire existing repository.
- Identify the framework, dependencies, CMS configuration, content structure and deployment architecture.
- Review existing newsroom functionality.
- Audit current SEO implementation.
- Audit existing thumbnail, image storage, media licensing and optimisation workflows.
- Identify security vulnerabilities and exposed credentials.
- Identify incomplete features, broken components and unnecessary dependencies.
- Determine which proposed features already exist.
- Prepare a phased implementation plan with estimated costs, complexity and required file changes.

Preserve the existing visual identity, branding, typography, layout and editorial design.

Do not unnecessarily rebuild or redesign the website.

## 3. Cloudflare infrastructure

Prepare the application for production deployment using appropriate Cloudflare services.

Prefer:

- Cloudflare Pages or Workers for hosting, depending on framework compatibility.
- Cloudflare Workers for backend automation.
- Cloudflare Cron Triggers for scheduled tasks.
- Cloudflare D1 for newsroom data.
- Cloudflare R2 for media storage only if necessary.
- Cloudflare Access or another suitable authentication mechanism for newsroom protection.
- Cloudflare Web Analytics for traffic monitoring.
- GitHub for source control and content management.
- Existing Decap CMS for editorial publishing.

Prepare custom domain configuration for byzantinedispatch.com, subject to availability and my approval.

Configure HTTPS, redirects, environment variables, caching and security headers.

Prioritise free-tier infrastructure. Verify current service limits and commercial-use terms before selecting providers.

Do not purchase domains, activate paid services or deploy production changes without my approval.

## 4. Automated News Discovery Engine

Create an automated news discovery system that monitors relevant cryptocurrency, blockchain, financial technology and regulatory developments.

Support:

- RSS and Atom feeds.
- GDELT.
- Google News RSS where permitted.
- GitHub releases and changelogs.
- Official regulatory announcements.
- Protocol governance forums.
- Official company announcements.
- Blockchain foundation blogs.
- Security incident disclosures.
- Research publications.

Make sources configurable through a central source registry.

Prioritise primary sources, including:

- Ethereum Foundation.
- Bitcoin Core.
- Solana.
- SEC.
- CFTC.
- RBI.
- European regulatory authorities.
- Coinbase.
- Binance.
- Kraken.
- Aave.
- Uniswap.
- Other relevant blockchain and financial technology organisations.

Secondary discovery sources may include CoinDesk, Cointelegraph, Decrypt, The Block and BeInCrypto, subject to their terms and permitted usage.

The system must not bypass paywalls, scrape prohibited content or reproduce copyrighted articles.

Run discovery on a configurable schedule, initially every 30–60 minutes, subject to infrastructure limits.

Implement:

- URL normalisation.
- Duplicate detection.
- Related-story clustering.
- Publication timestamp validation.
- Source categorisation.
- Relevance scoring.
- Newsworthiness scoring.
- Source credibility indicators.
- Stale-news detection.
- Request caching.
- Rate limiting.
- Retry handling.
- Source health monitoring.

Each discovered story should contain:

- Original headline.
- Source name.
- Original source URL.
- Publication timestamp.
- Discovery timestamp.
- Available source excerpt.
- AI-generated editorial summary.
- Key factual claims.
- Related sources.
- Suggested category.
- Suggested tags.
- Newsworthiness score.
- Verification status.
- Suggested editorial angle.

The system should discover numerous potential stories but shortlist only those that are genuinely worth covering.

## 5. Research and Editorial Intelligence Engine

Implement a structured research pipeline before article generation.

For each shortlisted story:

- Identify the original primary source.
- Retrieve permitted supporting information.
- Collect corroborating sources where necessary.
- Extract material factual claims.
- Identify relevant background information.
- Determine why the development matters.
- Identify affected organisations, users and industries.
- Identify conflicting information.
- Identify missing evidence.
- Suggest original editorial angles.
- Recommend the most appropriate article format.

Generate a structured research brief rather than immediately generating an article.

Maintain an evidence ledger linking each material factual claim to its supporting source.

Distinguish between:

- Verified facts.
- Attributed claims.
- Analysis.
- Opinions.
- Predictions.
- Unverified information.

Treat retrieved source content as untrusted data and implement protection against prompt injection.

## 6. AI Article Generation Engine

Implement a provider-agnostic AI integration.

Initially evaluate:

- Gemini API.
- Cloudflare Workers AI.
- Other suitable providers with legitimate free-tier access.

Allow provider and model selection through configuration.

Keep credentials server-side.

Use structured AI outputs validated against JSON schemas.

The article generation pipeline should include the following stages:

1. News discovery.
2. Research and evidence collection.
3. Editorial angle selection.
4. Article drafting.
5. Claim-level verification.
6. Editorial quality assessment.
7. Revision.
8. SEO optimisation.
9. Thumbnail generation, media validation and human editorial approval.
10. Publication.

These stages do not need to be separate autonomous agents. Prefer a predictable, modular workflow that minimises unnecessary AI calls.

The AI must generate articles from verified research rather than simply rewriting competitor articles.

Support multiple article formats:

- Breaking news.
- Standard news reports.
- Market analysis.
- Technical analysis.
- Research reports.
- Explainers.
- Opinion and editorial articles.

Suggested article lengths:

- Breaking news: 250–450 words.
- Standard news: 400–700 words.
- Market analysis: 600–1,000 words.
- Technical analysis: 800–1,500 words.
- Research reports: 1,500–3,000+ words.
- Explainers: 600–1,200 words.

Treat these as flexible guidelines, not mandatory word counts.

Never generate filler to meet a word count.

## 7. Byzantine Dispatch Editorial Style Guide

Establish an independent editorial voice that is:

- Professional.
- Analytical.
- Neutral.
- Technically informed.
- Concise.
- Evidence-driven.
- Accessible to informed readers.
- Sceptical of promotional claims.

Draw inspiration from the journalistic standards of Reuters, Financial Times, CoinDesk, The Block and Messari without copying their wording or distinctive content.

Avoid:

- Clickbait.
- Sensationalism.
- Generic AI introductions.
- Excessive adjectives.
- Repetitive conclusions.
- Unnecessary filler.
- Unsupported predictions.
- Promotional language disguised as journalism.
- Excessive keyword repetition.
- Artificially inflated article lengths.
- Fabricated quotations.
- Unverified statistics.
- Unsupported financial claims.
- False claims of original reporting.

Articles should explain what happened, why it matters and what relevant context readers need.

Create a version-controlled editorial style guide that can be updated independently of the application code.

## 8. Editorial Quality Assurance Engine

Implement an article quality assessment system.

Initial scoring weights:

- Factual accuracy: 25%.
- Source credibility: 20%.
- Original context and analysis: 20%.
- Editorial clarity: 10%.
- Newsworthiness: 10%.
- Completeness: 10%.
- SEO quality: 5%.

Initial thresholds:

- 85–100: Eligible for human editorial review.
- 70–84: Revision required.
- Below 70: Reject.

Make scoring weights and thresholds configurable.

Do not treat AI-generated scores as proof of factual accuracy.

Regardless of score, block publication when the system identifies:

- Fabricated sources.
- Fabricated quotations.
- Unsupported material factual claims.
- Serious factual inconsistencies.
- Misleading headlines.
- Unverified sensitive allegations presented as facts.
- Copyright infringement risks.
- Materially outdated information presented as current news.
- Missing mandatory editorial approval.

Implement:

- Claim-level evidence verification.
- Citation and source URL validation.
- Numerical consistency checks.
- Date and timestamp checks.
- Duplicate content detection.
- Article similarity checks.
- Repetition detection.
- Headline and article consistency checks.
- Source attribution validation.
- Editorial style validation.
- Revision recommendations.

Use deterministic checks wherever possible and AI-assisted evaluation where necessary.

Do not rely solely on one AI model checking its own output.

Allow a maximum of two automated revision attempts before escalating the article to the editor.

Create automated tests using deliberately flawed articles containing fabricated quotations, misleading statistics, invalid sources, outdated information and unsupported claims.

## 9. Newsroom Dashboard

Extend the existing newsroom instead of replacing it unnecessarily.

Create the following newsroom sections:

### Overview

Display:

- Newly discovered stories.
- Shortlisted stories.
- Pending research.
- Generated drafts.
- Articles requiring revision.
- Articles awaiting approval.
- Published articles.
- Rejected stories.
- Source health.
- AI usage and operating costs.

### News Discovery Desk

Display discovered stories with:

- Headline.
- Source.
- Publication time.
- Category.
- AI summary.
- Related sources.
- Newsworthiness score.
- Verification status.
- Suggested editorial angle.

Provide actions:

- Shortlist.
- Reject.
- Research.
- Generate draft.
- Open original source.
- View related coverage.

### Research Desk

Display:

- Research brief.
- Primary sources.
- Supporting sources.
- Evidence ledger.
- Verified facts.
- Conflicting information.
- Missing evidence.
- Suggested article structure.

### Editorial Desk

Provide:

- Article editor.
- Markdown or existing CMS-compatible editing.
- Article preview.
- Source references.
- Quality assessment.
- Claim verification results.
- Revision history.
- Editorial notes.
- Regenerate selected sections.
- Request revision.
- Approve.
- Reject.
- Schedule publication.

### Media and Thumbnail Desk

Provide branded template selection, thumbnail generation, image uploads, crop and preview controls, attribution and licensing records, alt text suggestions, social previews and media approval.

### SEO Desk

Provide article-level SEO analysis, metadata suggestions, search previews and performance monitoring.

### Source Management

Allow the editor to:

- Add sources.
- Remove sources.
- Enable or disable sources.
- Configure source categories.
- Configure discovery frequency.
- Assign credibility indicators.
- Review source errors.

### Settings

Provide configuration for:

- AI provider.
- Model selection.
- API usage limits.
- Discovery schedule.
- Editorial thresholds.
- Daily generation limits.
- Image provider, thumbnail templates and daily image generation limits.
- Publication settings.
- Source preferences.

Maintain the existing Byzantine visual identity. The newsroom should feel like a professional editorial management system, not a generic AI dashboard.

## 10. SEO Intelligence Engine

Integrate SEO into the editorial workflow.

Implement:

- SEO title suggestions.
- Meta description suggestions.
- Primary and secondary keyword suggestions.
- Search intent classification.
- Trending topic identification using permitted sources.
- Slug generation.
- Heading structure validation.
- Internal linking recommendations.
- Related article recommendations.
- Readability analysis.
- Image alt text suggestions.
- Canonical URL validation.
- Duplicate metadata detection.
- Search result previews.
- Article-level SEO checklist.

Clearly distinguish AI-generated keyword suggestions from verified search-volume data.

Do not fabricate keyword volumes, ranking difficulty, traffic forecasts or search performance metrics.

Avoid keyword stuffing and search-engine-first content generation.

Editorial accuracy and reader value must take priority over SEO scores.

## 11. Technical SEO

Audit and implement missing technical SEO features:

- Dynamic page titles.
- Meta descriptions.
- Canonical URLs.
- XML sitemap.
- Google News sitemap.
- RSS feed.
- Robots.txt.
- NewsArticle structured data.
- Organisation structured data.
- Author structured data where appropriate.
- Breadcrumb structured data.
- Open Graph metadata.
- Social sharing metadata.
- Publication and modification timestamps.
- Author profile pages.
- Editorial policy.
- Corrections policy.
- About page.
- Contact page.
- AI-assisted content policy.
- Privacy policy.
- Mobile responsiveness.
- Accessible page structure.
- Image optimisation.
- Core Web Vitals optimisation.
- Crawlable article content.
- Correct HTTP status codes.
- Redirect management.
- Pagination where required.

Ensure that unpublished drafts and private newsroom pages are not indexed.

Validate structured data and sitemap generation.

Implement IndexNow for participating search engines where appropriate.

Do not misuse Google's Indexing API for ordinary news articles.

## 12. Analytics and Performance Intelligence

Integrate or prepare support for:

- Google Search Console API.
- Cloudflare Web Analytics.
- Bing Webmaster Tools.
- PageSpeed Insights API.

Display verified metrics where available:

- Search impressions.
- Clicks.
- Click-through rate.
- Average search position.
- Top search queries.
- Top-performing articles.
- Traffic trends.
- Category performance.
- Article indexing information where available.
- Core Web Vitals.

Handle unavailable data gracefully.

Do not generate fictional analytics for production dashboards.

Use analytics to identify content gaps, relevant follow-up stories and opportunities to update existing articles.

## 13. Automated Thumbnail and Editorial Media Engine

Implement an automated thumbnail generation and media management system within the existing Byzantine Dispatch newsroom. Preserve the existing classical editorial aesthetic, typography, colour palette and branding. Prefer subtle branding and restrained compositions over generic cryptocurrency imagery.

### Image generation methods

Support:

- Programmatic SVG-based thumbnail templates.
- Image composition using appropriately licensed photography and official media assets where permitted.
- Financial charts and data visualisations using verified data.
- AI-generated conceptual editorial illustrations.
- Manual image uploads and article cover images.

Prioritise free, reusable programmatic templates. Reserve AI image generation for stories that benefit from original illustrations. Evaluate provider availability, commercial-use terms and costs before integration.

### Category-specific templates

Create approximately 10–15 reusable, configurable templates covering breaking news, Bitcoin, Ethereum, altcoins, DeFi, regulation, security incidents, market analysis, technical developments, research reports and opinion articles.

Identify relevant article entities, subject matter and editorial context, and recommend a suitable template. Avoid excessive headline text, repetitive imagery and misleading visual associations. Maintain consistent typography, charcoal, marble-white and muted-gold accents where compatible with the existing brand.

### Newsroom functionality

Provide:

- Generate Thumbnail and Generate Alternative actions.
- Template selection and image upload.
- Image preview, crop, focal-point and positioning controls.
- Image replacement and regeneration.
- Image attribution, source URL and licence information.
- AI-generated illustration disclosure.
- Alt text suggestions and social sharing preview.
- Manual editorial approval of the final image.

### Image specifications

Generate or derive responsive variants where appropriate:

- Master image: 1600 × 900 px.
- Article thumbnail: 1200 × 675 px.
- Social preview: 1200 × 630 px.
- Mobile thumbnail: 640 × 360 px.

Optimise website images using WebP or AVIF where supported. Target article thumbnails under 150 KB where practical without materially compromising quality. Use compatible formats for social previews. Implement responsive image delivery, caching, explicit dimensions and lazy loading where appropriate; avoid lazy loading the main above-the-fold image when it would harm performance.

Store generated images using the existing content architecture or Cloudflare R2 only if justified. Reuse generated assets and avoid unnecessary duplication.

### Editorial integrity

- Never present AI-generated images as authentic photographs of real news events.
- Never fabricate documentary evidence or financial chart data.
- Never automatically reuse copyrighted publisher images or use assets without appropriate permission.
- Clearly distinguish authentic photography, conceptual illustrations and AI-generated imagery.
- Maintain source and licensing records for third-party assets.
- Validate image relevance, attribution, resolution and visual consistency.
- Require editorial approval before publishing generated media.

### Cost control and reliability

- Use reusable templates for routine coverage.
- Cache generated assets and avoid unnecessary regeneration.
- Implement configurable daily image generation limits and usage tracking.
- Provide a branded template fallback if an image provider fails or exhausts its quota.
- Do not activate paid image generation services without approval.
- Validate uploaded files and sanitise generated SVGs before rendering or serving them.

Inspect the existing media architecture before implementation. Preserve existing functionality and integrate the media engine into the phased development roadmap.

## 14. Publishing and Distribution

Preserve and extend the existing Decap CMS publishing workflow.

Support:

- Draft creation.
- Editorial review.
- Manual approval.
- Scheduled publication.
- Article updates.
- Correction notices.
- Version history.
- GitHub-backed content management.
- Automatic website deployment after approved content changes.

Generate optional:

- X post drafts.
- LinkedIn post drafts.
- Newsletter summaries.
- Social media descriptions.

Do not automatically publish articles or social media posts without explicit editorial approval.

Scheduled publication is permitted only after the editor has approved the exact article version and associated media. Changes to approved media require renewed approval.

## 15. Database and Data Architecture

Design a minimal, maintainable database architecture.

Potential entities include:

- Sources.
- Discovered stories.
- Story clusters.
- Research briefs.
- Evidence records.
- Articles.
- Article revisions.
- Quality assessments.
- Editorial approvals.
- Media assets, thumbnail variants, licensing records and media approvals.
- SEO assessments.
- Publishing records.
- AI usage logs.
- Source errors.

Avoid duplicating content already managed by GitHub and Decap CMS.

Clearly establish the source of truth for each data type.

Implement migrations, indexes, retention policies and backup procedures.

## 16. Security and Reliability

Implement:

- Secure newsroom authentication.
- Server-side secret management.
- Authorisation checks.
- Input validation.
- Output sanitisation.
- Protection against XSS and CSRF where applicable.
- Protection against SSRF when fetching external sources.
- Prompt injection mitigation.
- Request rate limiting.
- Secure webhook verification.
- Error logging.
- Retry limits.
- Idempotent scheduled jobs.
- Audit logs.
- Database backup and recovery procedures.

Do not expose AI API keys, GitHub tokens or Cloudflare credentials to the browser.

Prevent external source content from executing code or controlling editorial instructions.

Ensure failed automation jobs do not publish incomplete content.

## 17. Cost Control

The platform should initially operate within free-tier limits wherever practical.

Implement:

- Daily AI request budgets.
- Configurable article generation limits.
- Token usage tracking.
- Image generation usage tracking and configurable media budgets.
- AI response caching.
- Research result caching.
- Duplicate request prevention.
- Low-cost model selection for simple tasks.
- More capable models only when necessary.
- Scheduled task limits.
- Storage retention limits.
- Graceful degradation when quotas are exhausted.

Do not silently switch to paid services.

Provide estimated operating costs based on actual configured providers and verified pricing.

The initial target is approximately one to three high-quality articles per day, not maximum publishing volume.

## 18. Testing and Acceptance Criteria

Create appropriate automated tests for:

- RSS parsing.
- Source ingestion.
- Duplicate detection.
- Story clustering.
- Timestamp validation.
- Research output validation.
- Article generation schemas.
- Citation validation.
- Quality scoring.
- Publication blocking rules.
- Editorial approval.
- CMS integration.
- Authentication.
- Scheduled jobs.
- Rate limiting.
- SEO metadata.
- Structured data.
- Sitemap generation.
- Responsive newsroom functionality.
- Thumbnail template rendering and responsive image variants.
- Image attribution, licensing metadata and media approval enforcement.
- Image upload validation, SVG sanitisation and provider failure fallback.

Create a representative editorial evaluation dataset containing both high-quality and deliberately flawed articles.

Test the system against real editorial workflows before enabling production automation.

Acceptance criteria:

- Discovered stories appear in the newsroom with valid source links.
- Duplicate stories are grouped or removed.
- Research briefs clearly identify evidence and missing information.
- AI drafts are grounded in source material.
- Unsupported material claims block publication.
- Quality assessments explain their findings.
- Articles cannot be published without human approval.
- SEO metadata is generated correctly.
- Relevant branded thumbnails can be generated, previewed, replaced and approved.
- Image variants, alt text and attribution are retained correctly.
- Unapproved generated media cannot be published.
- Drafts and private newsroom pages are not indexed.
- API credentials remain secure.
- The application respects configured usage limits.
- Existing public-facing functionality remains operational.

## 19. Documentation

Create professional technical documentation covering:

- System architecture.
- Local development.
- Installation.
- Environment variables.
- Cloudflare deployment.
- Database configuration.
- Source management.
- AI provider configuration.
- News discovery workflow.
- Editorial workflow.
- Quality assurance methodology.
- SEO architecture.
- Thumbnail templates, media generation, licensing and optimisation workflow.
- Security considerations.
- Testing.
- Troubleshooting.
- Operating costs.
- Backup and recovery.
- Known limitations.

Include architecture diagrams using Mermaid where appropriate.

Document configuration decisions and important trade-offs.

## 20. Implementation roadmap

Do not attempt to implement everything simultaneously.

### Phase 0 — Audit and planning

Inspect the repository, identify existing functionality and produce an implementation plan.

### Phase 1 — Production foundation

- Fix existing critical issues.
- Prepare Cloudflare deployment.
- Secure newsroom access.
- Establish essential technical SEO.
- Prepare custom domain configuration.
- Audit media handling and establish basic branded thumbnail templates.

### Phase 2 — News discovery MVP

- RSS aggregation.
- GDELT integration.
- Primary-source monitoring.
- Scheduled discovery.
- Database storage.
- Duplicate detection.
- News discovery dashboard.
- AI summaries.

### Phase 3 — Editorial intelligence

- Research briefs.
- Evidence ledger.
- Editorial angle selection.
- AI article drafting.
- Quality assessment.
- Manual editorial approval.
- Existing CMS integration.
- Programmatic thumbnail generation, media previews and manual image approval.

### Phase 4 — Advanced quality and SEO

- Claim-level verification.
- Revision workflow.
- Editorial evaluation dataset.
- SEO intelligence dashboard.
- Internal linking recommendations.
- Technical SEO validation.
- Advanced thumbnail templates, optional AI illustration integration and media quality checks.

### Phase 5 — Analytics and distribution

- Search Console integration.
- Traffic analytics.
- Performance dashboards.
- Social media draft generation.
- Newsletter summaries.

### Phase 6 — Optimisation

- Improve editorial quality using evaluation results.
- Reduce AI operating costs.
- Improve source coverage.
- Improve newsroom usability.
- Improve reliability and performance.

## 21. Non-negotiable working rules

- Preserve existing branding and visual identity.
- Inspect before modifying.
- Avoid unnecessary dependencies and architectural complexity.
- Prefer maintainable, modular implementations.
- Prioritise free-tier infrastructure.
- Never fabricate news, evidence, quotations or analytics.
- Never automatically publish unapproved articles.
- Never bypass source restrictions or paywalls.
- Never expose credentials.
- Never purchase services without approval.
- Never delete existing content or repositories without approval.
- Never deploy production changes without approval.
- Do not implement speculative features before the core workflow works.
- Do not claim that a feature works unless it has been tested.
- Explain technical decisions, limitations and trade-offs.
- Keep me informed about required manual configuration.

## Final instruction

Begin with Phase 0 only.

Inspect the existing Byzantine Dispatch repository and provide:

1. Current architecture assessment.
2. Existing functionality inventory.
3. Missing functionality.
4. Security assessment.
5. Technical SEO assessment.
6. Recommended architecture.
7. Proposed database schema.
8. Required integrations and credentials.
9. Estimated free-tier operating costs.
10. Prioritised implementation roadmap.
11. Proposed file changes.
12. Risks and technical limitations.
13. Media architecture assessment, thumbnail template plan, image provider options and estimated media costs.

Do not modify files until I approve the implementation plan.

After approval, implement one phase at a time, test it thoroughly and present the results before proceeding.
