# Byzantine Dispatch

*Beyond the Noise. Beneath the Surface.*

An independent publication covering crypto, digital finance and emerging technology. This repository is both the website and the newsroom:

- **Content:** MDX articles and JSON settings in `content/`, versioned in GitHub.
- **Newsroom:** [Decap CMS](https://decapcms.org) at `/admin`. Editors write in the browser, and every change is a Git commit.
- **Site:** Next.js, exported as static files and served by Cloudflare Pages. Cloudflare Pages Functions handle the newsroom sign-in, newsletter sign-ups and contributor submissions.
- **Cost:** everything runs on free tiers (GitHub, Cloudflare Pages, Resend).

**Guides:** [Publishing with the newsroom](docs/PUBLISHING.md) · [Deploying on Cloudflare Pages](docs/DEPLOY.md)

---

## How the newsroom works

1. Go to **`https://<your-site>/admin`** and sign in with GitHub. Anyone with write access to this repository can sign in.
2. **Articles → New article.** Fill in the headline, standfirst, section, format, topics, author, date and thumbnail, then write the piece.
3. Save. The article is now a **Draft** in the *Workflow* tab. Behind the scenes it is a branch and a pull request, so nothing is public yet.
4. Move it to **In review**, then **Ready**, then press **Publish**. Decap merges it into `main`, Cloudflare rebuilds the site, and the article is live in about a minute.

The front page and ads are edited under **Front page & advertising**:

- **Front page:** the breaking-news bar, lead story, Top Stories, Editor's Picks, Research spotlight, In focus, Exclusive, The Big Read, Perspectives and the Weekly briefing. Every section is hidden until it has enough real pieces. **Latest News** is always the newest news in date order, regardless of curation, so a Top Story can appear there too. Trending, Most Read and Market Watch use real data only (see [docs/DEPLOY.md](docs/DEPLOY.md)).
- **Live coverage:** a developing story as timestamped updates, at `/live/<slug>`, with a Live strip on the homepage while it is active.
- **Advertising slots:** five placements (below the header, sidebar, inside articles, between stories, above the footer), all off by default. Each slot can be off, show our own promo (newsletter, *Submit your work* or a still mosaic "advertise" space), or show a sponsor with an image, link and start/end dates. Sponsors are always labelled *Advertisement*.

Useful details:

| You want to… | Do this |
|---|---|
| Schedule a piece | Set a future publication date. It goes live on the first rebuild after that time; a rebuild runs every 6 hours (see *Scheduled publishing*). |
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

Until these are set, the forms reply politely that sign-ups and submissions open soon, and ask contributors to email the editors instead.

### 4. Scheduled publishing
1. Cloudflare → your Pages project → **Settings → Builds → Deploy hooks**. Create a hook for `main`.
2. GitHub → this repository → **Settings → Secrets and variables → Actions**. Add it as **`CF_DEPLOY_HOOK`**.

`.github/workflows/scheduled-publish.yml` calls it every 6 hours, so future-dated articles appear and Trending / Most Read refresh without anyone pushing. You can also run it from the Actions tab.

### 4b. Trending and Most Read (optional)
See [docs/DEPLOY.md](docs/DEPLOY.md#4-trending-and-most-read-optional-real-page-views-only): a read-only Cloudflare analytics token, set in Cloudflare Pages. Without it these sections stay hidden.

### 5. Domain
Cloudflare Pages → **Custom domains** → add your domain. Then update `NEXT_PUBLIC_SITE_URL` and the OAuth app's URLs.

---

## Artwork

Drop files in and redeploy; the site picks them up automatically:

| File | Used for |
|---|---|
| `public/brand/emblem.svg` | The emblem next to the wordmark (header and footer), the About and 404 page heads, and the newsroom sign-in screen. |
| `public/brand/art/hero.webp` | Front-page artwork before the first story is published. |
| `public/favicon.svg` | Browser tab icon (the emblem on a dark tile). |
| `public/brand/art/` | Section and page artwork; see its README. |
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
- To include drafts in a build: `PREVIEW_DRAFTS=1`.

### Structure

```
content/            articles (MDX), live coverage, authors, pages, homepage.json, ads.json
lib/content/        the content layer: types, file source, queries
lib/taxonomy.ts     sections, formats, topics (single source of truth)
app/                pages, feeds, sitemaps
components/         UI
functions/api/      Cloudflare Pages Functions: auth, callback, subscribe, submit
public/admin/       the newsroom (Decap CMS)
scripts/            newsroom config generator, analytics fetcher
docs/               deployment and publishing guides
```

**Moving to a database later.** Pages only import from `lib/content/index.ts`, which reads through a `ContentSource` interface (`lib/content/types.ts`). To move to a database-backed CMS, implement that interface for it and swap one line in `lib/content/index.ts`. No page has to change.

### Free-tier notes
- **Cloudflare Pages:** unlimited bandwidth and requests for static files; 500 builds a month (one per publish, plus about 120 scheduled rebuilds); 100,000 Function requests a day.
- **Cloudflare Web Analytics** and **CoinGecko's public API:** free, no keys needed in the browser.
- **Resend:** 3,000 emails a month (100 a day) and 1,000 audience contacts on the free plan; upgrade when the list outgrows it. Send newsletters from Resend's Broadcasts.
- **GitHub:** free private or public repository; Actions minutes are well within the free allowance.
