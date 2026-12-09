# Publishing with the newsroom (Decap CMS)

The newsroom is at **`https://<your-site>/admin`**. Sign in with GitHub; anyone with write access to the repository can sign in.
Every change is saved to GitHub under your account, so authorship stays yours.

## Write and publish an article

1. **Articles → New Article.**
2. Fill in, from the top:
   - **Headline** and **Standfirst** (one or two sentences; also used in search results).
   - **Section** (News, Markets, Research, Analysis, Technology, Opinion, Explainers) and **Format**.
   - **Topics**, **Authors** (at least one) and optionally an **Editor**.
   - **Publication date.** A future time schedules the piece.
   - **Thumbnail**: 1200 × 675 px (16:9), WebP or JPG, no text in the picture, plus its **alt text** (required) and **credit**.
3. Write the article in the **Article** box. The **+** menu adds a pull quote, a key statistic, a note box or a figure with a caption.
4. The right-hand pane is a live **preview** in the site's own fonts and layout.
5. Press **Save**. The article is now a **Draft** in the **Workflow** tab; nothing is public.
6. Move it to **In review**, then **Ready**, then press **Publish**. The site rebuilds and the article is live in a minute or two.

| You want to… | Do this |
|---|---|
| Schedule a piece | Set a future publication date. It appears on the first rebuild after that time (every 6 hours, or on the next publish). |
| Keep a published piece off the site | Tick **Hold back (draft)**. |
| Correct a piece | Edit it, set **Updated**, and add an entry under **Corrections**. |
| Research pieces | Fill **Key findings** and **Research details** (abstract, methodology, period, datasets, limitations, conflicts, references). Attach the **Downloadable report (PDF)** to add a download button. |
| Sponsored content | Tick **Sponsored content** and name the sponsor. It is labelled everywhere. |

## Live coverage

For a developing story told as timestamped updates.

1. **Live coverage → New Live coverage.** Add the headline, standfirst, section, author and **Coverage started** time. Leave **Status** on **Active**.
2. Under **Updates**, press **Add update**: the time, an optional short headline, the text, and who wrote it. New updates go on top.
3. Publish as with an article. While coverage is active, a **Live** strip appears above the homepage lead, and the story is listed on `/live`.
4. To post another update: open the coverage, add an update, and publish again. Each publish rebuilds the site.
5. When the story is over, set **Status** to **Completed** and publish. The page stays online, marked "Coverage ended".

## The front page

**Front page & advertising → Front page.** Every section is hidden until it has enough real pieces, so a new site never looks padded.

| Field | What it does |
|---|---|
| Breaking news bar | A one-line bar under the masthead. Tick **Show** only for genuine breaking news. |
| Lead story | The large story at the top. Empty: the newest **Featured** piece, or the newest piece. |
| Top stories | Up to five, in order. Empty slots fill with the latest pieces. |
| Editor's picks | Up to four pieces you choose. |
| Research spotlight | The research piece featured on the homepage. Empty: the newest Research piece. |
| In focus | A theme you are following: a title, a topic, and up to three chosen pieces. Shown with at least two pieces. |
| Exclusive | Original reporting only published here. |
| The Big Read | One long-form piece, shown large. |
| Perspectives | Up to three opinion pieces. Empty: the latest Opinion pieces. |
| Weekly briefing | The latest newsletter issue: its title, date, a summary and a link. Shown once a title and link are filled in. |

Filled automatically from what you publish: **Latest News** (always the newest news, even if it is also a Top Story), **Markets and analysis**, **Blockchain and technology**, **DeFi and digital assets** and **Explainers**.
Filled from real data only: **Trending** and **Most read** (Cloudflare Web Analytics page views, see `docs/DEPLOY.md`) and **Market watch** (CoinGecko prices). If the data is not available, they do not appear.

## Advertising

**Front page & advertising → Advertising slots.** Five spaces: below the header, sidebar, inside articles, between stories, above the footer. All are **off** by default, and an off space takes no room on the page. Each can show:

- **Our own promo**: the newsletter, *Submit your work*, or a still mosaic "Advertise with us" space.
- **Sponsor**: an image (970 × 90 for wide spaces, 300 × 250 for the sidebar and in-article; optional 320 × 100 phone image), a link, and optional start and end dates. Always labelled *Advertisement*.

## Authors

**Authors → New Author**: name, role, biography, photo, expertise, links and disclosures. A profile page appears once the author has a published piece.

## Editing in GitHub instead

Articles are files in `content/articles/<slug>.mdx`, live coverage in `content/live/<slug>.mdx`. Copy `_template.mdx` in either folder to start by hand; files beginning with `_` are never published. If an article has a mistake that would break the site (an unknown author, a missing date, an image without alt text), the build stops with a clear message and the live site is unchanged.
