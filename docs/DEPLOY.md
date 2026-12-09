# Deploying Byzantine Dispatch on Cloudflare Pages

Everything here runs on free plans: GitHub, Cloudflare Pages, Cloudflare Web Analytics and Resend.
Nothing goes live until you merge into `main`; work in progress sits on its own branch (for example `final-refinements`).

## 1. Create the Pages project (once)

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**, then choose `EchoPrism44/Byzantine-dispatch`.
2. Build settings:
   - Production branch: **`main`**
   - Framework preset: **None**
   - Build command: **`npm run build`**
   - Build output directory: **`out`**
3. **Settings → Variables and secrets → Production**. Add each of these:

| Name | Type | What it is |
|---|---|---|
| `NODE_VERSION` | Text | `22` |
| `NEXT_PUBLIC_SITE_URL` | Text | Your live address, e.g. `https://byzantinedispatch.com` |
| `GITHUB_CLIENT_ID` | Text | GitHub OAuth app (newsroom sign-in, step 2) |
| `GITHUB_CLIENT_SECRET` | **Secret** | GitHub OAuth app |
| `RESEND_API_KEY` | **Secret** | Resend, for the newsletter and submissions |
| `RESEND_AUDIENCE_ID` | Text | Resend audience for newsletter sign-ups |
| `SUBMISSIONS_TO` / `SUBMISSIONS_FROM` | Text | Where contributor pitches go, and the sender |
| `CF_API_TOKEN` | **Secret** | Optional: Trending and Most Read (step 4) |
| `CF_ACCOUNT_ID` | Text | Optional: Trending and Most Read |
| `CF_SITE_TAG` | Text | Optional: Trending and Most Read |

Every push to `main`, including **Publish** in the newsroom, now deploys automatically. Other branches get their own preview address.

## 2. Newsroom sign-in (GitHub OAuth app)

1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Homepage URL: `https://<your-site>`
   - Authorization callback URL: `https://<your-site>/api/callback`
2. Copy the Client ID, generate a Client secret, and add both in Cloudflare (step 1). Redeploy.

## 3. Scheduled rebuilds (every 6 hours)

Scheduled articles go live, and Trending / Most Read refresh, on each build. To rebuild without anyone pushing:

1. Cloudflare → your Pages project → **Settings → Builds → Deploy hooks** → create a hook for `main`.
2. GitHub → the repository → **Settings → Secrets and variables → Actions** → add it as **`CF_DEPLOY_HOOK`**.

`.github/workflows/scheduled-publish.yml` calls it at 00:17, 06:17, 12:17 and 18:17 UTC. That is about 120 builds a month, inside the free 500. Nothing is committed by the job.

## 4. Trending and Most Read (optional, real page views only)

These sections stay hidden until there is real readership data. To switch them on:

1. Cloudflare → **Web Analytics → Add a site** → choose your Pages project (Cloudflare adds the beacon automatically; no cookies).
2. Open the site in Web Analytics → **Manage site**, and copy its **site tag** → `CF_SITE_TAG`.
3. Your **account ID** is on the right of the Cloudflare dashboard's overview page → `CF_ACCOUNT_ID`.
4. **My Profile → API Tokens → Create Token → Custom token**, with one permission: **Account → Account Analytics → Read**, for your account only. Copy it → `CF_API_TOKEN` (as a **Secret**).
5. Redeploy. The build log shows `Analytics: N trending and N most-read pages.`

At least three articles need real views before a ranking appears. Without the token, or if the request fails, the build carries on and the sections stay hidden.

## 5. Market Watch

No setup. Prices load in the reader's browser from CoinGecko's free public API, credited on the page. If CoinGecko is unavailable or rate-limited, the block hides itself; no stored or estimated prices are ever shown.

## 6. Domain

Cloudflare Pages → **Custom domains** → add your domain. Then update `NEXT_PUBLIC_SITE_URL` and the OAuth app's two URLs, and redeploy.

## 7. Releasing a branch

1. Open the branch's preview address from Cloudflare (Deployments tab) and check it on a phone and a desktop.
2. On GitHub, open a pull request from the branch into `main`; CI runs lint, type checks, tests and a build.
3. Merge when you are happy. Cloudflare deploys `main` within a couple of minutes.
