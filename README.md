# Byzantine Dispatch

*Beyond the Noise. Beneath the Surface.*

An independent publication covering crypto, digital finance and emerging technology. This repository is both the website and the newsroom:

- **Content:** MDX articles and JSON settings in `content/`, versioned in GitHub.
- **Newsroom:** [Decap CMS](https://decapcms.org) at `/admin`. Editors write in the browser, and every change is a Git commit.
- **Site:** Next.js, exported as static files and served by Cloudflare Pages. Cloudflare Pages Functions handle the newsroom sign-in, newsletter sign-ups and contributor submissions.
- **Cost:** everything runs on free tiers (GitHub, Cloudflare Pages, Resend).

---

## How the newsroom works

1. Go to **`https://<your-site>/admin`** and sign in with GitHub. Anyone with write access to this repository can sign in.
2. **Articles → New article.** Fill in the headline, standfirst, section, format, topics, author, date and thumbnail, then write the piece.
3. Save. The article is now a **Draft** in the *Workflow* tab. Behind the scenes it is a branch and a pull request, so nothing is public yet.
4. Move it to **In review**, then **Ready**, then press **Publish**. Decap merges it into `main`, Cloudflare rebuilds the site, and the article is live in about a minute.

The front page and ads are edited under **Front page & advertising**:

- **Front page:** the lead story, Top Stories (in order), Editor's Picks, featured research and the breaking-news bar. Any empty slot fills itself with the newest pieces. **Latest News** is always the newest news in date order, regardless of curation, with the lead and pinned stories omitted to avoid repetition.
- **Advertising slots:** five placements (below the header, sidebar, inside articles, between stories, above the footer). Each slot can be off, show our own promo (newsletter or *Submit your work*), or show a sponsor with an image, link and start/end dates. Sponsors are always labelled *Advertisement*.

Useful details:

| You want to… | Do this |
|---|---|
| Schedule a piece | Set a future publication date. It goes live on the first rebuild after that time; a rebuild runs every four hours at minute 17 UTC (see *Scheduled publishing*). |
| Keep a merged piece off the site | Tick **Hold back (draft)**. |
| Feature a piece | Tick **Featured**, or choose it as the lead under **Front page**. |
| Add a writer | **Authors → New author.** Their profile page appears once they have a published piece. |
| Correct a piece | Edit it, set **Updated**, and add an entry under **Corrections**. |
| Mark sponsored content | Tick **Sponsored content** and name the sponsor. The article is labelled on every listing. |

Each article gets SEO metadata, Open Graph and Twitter images, NewsArticle/Report structured data, a canonical URL, an entry in the sitemap and news sitemap, and appears in the main and section RSS feeds (`/rss.xml`, `/<section>/rss.xml`).

**Launch with little content.** Nothing is padded or invented. Parts of the front page with nothing to show are left out: no Top Stories column with only one piece, no Latest News column before the first news story. Sections with a single piece are pooled into one *More from Byzantine Dispatch* band. An empty section or topic page shows a short notice and the latest real pieces from elsewhere, and it is kept out of search engines until it has content. The Topics page lists every subject, but only links the ones with published pieces.

**Safety net.** The build stops if an article has an unknown author, section, format or topic, a bad or duplicate slug, a missing date, or an image without alt text. A broken entry fails on its pull request (CI) and never reaches the live site.

### Editing in Git instead

Articles are plain files: `content/articles/<slug>.mdx`. See `content/articles/_template.mdx` for every field. Files starting with `_` are never published. In the article body you can use `<PullQuote>`, `<KeyStat value="…" label="…" />`, `<Note>` and `<Figure src="…" alt="…" caption="…" />`.

Sections, formats and topics live in **`lib/taxonomy.ts`**. The newsroom's configuration (`public/admin/config.yml`) is generated from it on every `dev` and `build`, so the CMS and the site can't drift apart. Don't edit `config.yml` by hand.

---

## Setup (one time)

### 1. Cloudflare Pages
1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**, then choose this repository.
2. Build settings:
   - Framework preset: **None**
   - Build command: **`npm run build`**
   - Output directory: **`out`**
   - Environment variable: `NODE_VERSION` = `22`
3. **Settings → Variables and secrets** (Production): add the values from `.env.example`.
   - `NEXT_PUBLIC_SITE_URL`: your live address, for example `https://byzantinedispatch.com`.
   - The rest are below.

Every push to `main` (including **Publish** in the newsroom) now deploys automatically. Pull requests get preview URLs.

### 2. Newsroom sign-in (GitHub OAuth app)
1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Homepage URL: `https://<your-site>`
   - Authorization callback URL: **`https://<your-site>/api/callback`**
2. Copy the **Client ID** and generate a **Client secret**.
3. In Cloudflare, set them as `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` (as secrets), then redeploy.
4. If the site address changes, also update `NEXT_PUBLIC_SITE_URL`; `base_url` in the newsroom config follows it.

### 3. Newsletter and submissions (Resend, free tier)
1. Create a [Resend](https://resend.com) account and verify your sending domain.
2. Create an **API key** → `RESEND_API_KEY`.
3. Create an **Audience** → its ID is `RESEND_AUDIENCE_ID` (newsletter sign-ups go here).
4. `SUBMISSIONS_TO`: the inbox that receives contributor pitches. `SUBMISSIONS_FROM`: a sender on your verified domain, for example `Byzantine Dispatch <submissions@byzantinedispatch.com>`.

Both forms stay hidden until enabled in the build. See [Email forms](#email-forms).

### 4. Scheduled publishing
1. Cloudflare → your Pages project → **Settings → Builds → Deploy hooks**. Create a hook for `main`.
2. GitHub → this repository → **Settings → Secrets and variables → Actions**. Add it as **`CF_DEPLOY_HOOK`**.

`.github/workflows/scheduled-publish.yml` calls it every four hours, so future-dated articles appear without anyone pushing. You can also run it from the Actions tab.

### 5. Domain
Cloudflare Pages → **Custom domains** → add your domain. Then update `NEXT_PUBLIC_SITE_URL` and the OAuth app's URLs.

---

## Artwork

Drop files in and redeploy; the site picks them up automatically:

| File | Used for |
|---|---|
| `public/brand/emblem.svg` | The emblem next to the wordmark (header, footer) and on the newsroom sign-in screen. Until it exists, a placeholder hexagon is shown. |
| `public/brand/hero.jpg` | Front-page artwork before the first story is published. |
| `public/favicon.svg` | Browser tab icon (currently a placeholder). |
| Article thumbnails | Uploaded in the newsroom (stored in `public/images/uploads`). Use 1200 × 675 px, WebP or JPG. |

---

## Development

```bash
npm install
npm run dev          # http://localhost:3000. Drafts and scheduled pieces are visible in dev.
npm test             # unit tests (content rules, front page, newsroom config, API functions)
npm run lint && npm run type-check
npm run build        # static site in out/
```

- To preview with other content: `CONTENT_DIR=/path/to/content npm run build`.
- Local builds can include drafts with `PREVIEW_DRAFTS=1`. Workers Builds ignores this flag when `WORKERS_CI=1`.

### Structure

```
content/            articles (MDX), authors, pages, homepage.json, ads.json
lib/content/        the content layer: types, file source, queries
lib/taxonomy.ts     sections, formats, topics (single source of truth)
app/                pages, feeds, sitemaps
components/         UI
functions/api/      Cloudflare Pages Functions: auth, callback, subscribe, submit
public/admin/       the newsroom (Decap CMS)
scripts/            newsroom config generator
```

**Moving to a database later.** Pages only import from `lib/content/index.ts`, which reads through a `ContentSource` interface (`lib/content/types.ts`). To move to a database-backed CMS, implement that interface for it and swap one line in `lib/content/index.ts`. No page has to change.

### Free-tier notes
- **Cloudflare Pages:** unlimited bandwidth and requests for static files; 500 builds a month (one per publish, plus six scheduled rebuilds per day); 100,000 Function requests a day.
- **Resend:** 3,000 emails a month (100 a day) and 1,000 audience contacts on the free plan; upgrade when the list outgrows it. Send newsletters from Resend's Broadcasts.
- **GitHub:** free private or public repository; Actions minutes are well within the free allowance.

### News desk checks

Use **News** for the chronological news column and **Markets** for financial reporting. Pin a headline in Top Stories to move it out of the automatic columns. Most covered counts reports by topic over seven days at build time, with a minimum of two reports. It measures editorial coverage, not clicks.

For urgent updates publish immediately and confirm the Pages deployment. Set the breaking headline and link in Front page, then clear the alert when it expires. Open tabs check the static dispatch file every minute while visible. The homepage offers a refresh when headlines change. Scheduled Actions can run late and require the deploy hook. Six rebuilds a day use up to 186 monthly builds before editorial and preview deployments.

Before launch verify the canonical domain, email delivery, editorial sign-in and current legal terms. Check a published article and both sitemaps in Search Console. Use an original image at least 1200 pixels wide for major stories.

### Cloudflare Workers Builds

Set the Workers build command to `npm run build`. Use the full public origin for `NEXT_PUBLIC_SITE_URL`. A bare `pages.dev` falls back to `https://byzantine-dispatch.docheck.workers.dev`. Workers uses the default `wrangler.toml` to serve `out/` and route `/api/*` to the existing form and authentication handlers. Check the bundle with `npx wrangler deploy --dry-run`. Configure the secrets from `.env.example` separately in Workers. Pages secrets and deploy hooks do not transfer automatically.

For local Pages emulation use `npx wrangler pages dev out --config wrangler.pages.toml`. Pages Git builds use the dashboard output directory `out`.

### Email forms

Both forms are hidden by default. After configuring the production Worker secrets, set the corresponding **build** variable to `1` and rebuild. Newsletter signup uses `NEXT_PUBLIC_NEWSLETTER_ENABLED`. Contributor pitches use `NEXT_PUBLIC_SUBMISSIONS_ENABLED`. Set either to `0` and rebuild to hide it again. These switches control the website and links only. They do not disable the API routes. Drafts saved in a public GitHub repository can be read there even when excluded from the published site.
