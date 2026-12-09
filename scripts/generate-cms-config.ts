/**
 * Generates public/admin/config.yml (the newsroom's configuration) from lib/taxonomy.ts,
 * so sections, formats and topics are defined in one place. Runs automatically before `dev` and `build`.
 *
 *   node scripts/generate-cms-config.ts
 *
 * The output is JSON, which is valid YAML, so Decap CMS reads it as config.yml.
 */
import fs from 'node:fs'
import path from 'node:path'
import { FORMATS, SECTIONS, TOPICS } from '../lib/taxonomy.ts'

const REPO = 'EchoPrism44/byzantine-dispatch'
// Sign-in screen logo: the final emblem once it is added to public/brand, otherwise the placeholder favicon
const logoUrl = fs.existsSync(path.join(process.cwd(), 'public', 'brand', 'emblem.svg')) ? '/brand/emblem.svg' : '/favicon.svg'
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://byzantine-dispatch.pages.dev').replace(/\/$/, '')

const options = (items: { slug: string; name: string }[]) => items.map((i) => ({ label: i.name, value: i.slug }))
const articleRelation = (name: string, label: string, extra: Record<string, unknown> = {}) => ({
  name,
  label,
  widget: 'relation',
  collection: 'articles',
  search_fields: ['title'],
  value_field: '{{slug}}',
  display_fields: ['title'],
  required: false,
  ...extra,
})
const sourceFields = [
  { name: 'title', label: 'Title', widget: 'string' },
  { name: 'url', label: 'URL', widget: 'string', pattern: ['^https?://', 'Must start with http:// or https://'] },
]

const config = {
  backend: { name: 'github', repo: REPO, branch: 'main', base_url: siteUrl, auth_endpoint: 'api/auth', commit_messages: { create: 'Create {{collection}} “{{slug}}”', update: 'Update {{collection}} “{{slug}}”', delete: 'Delete {{collection}} “{{slug}}”', uploadMedia: 'Upload “{{path}}”', deleteMedia: 'Delete “{{path}}”' } },
  // Draft → In review → Ready, each entry a pull request until published
  publish_mode: 'editorial_workflow',
  site_url: siteUrl,
  display_url: siteUrl,
  logo_url: logoUrl,
  media_folder: 'public/images/uploads',
  public_folder: '/images/uploads',
  slug: { encoding: 'ascii', clean_accents: true, sanitize_replacement: '-' },
  collections: [
    {
      name: 'articles',
      label: 'Articles',
      label_singular: 'Article',
      folder: 'content/articles',
      extension: 'mdx',
      format: 'frontmatter',
      create: true,
      slug: '{{slug}}',
      identifier_field: 'title',
      summary: '{{title}} · {{section}} · {{date | date("D MMM YYYY")}}',
      sortable_fields: ['date', 'title', 'section'],
      view_filters: SECTIONS.map((s) => ({ label: s.name, field: 'section', pattern: s.slug })),
      fields: [
        { name: 'title', label: 'Headline', widget: 'string' },
        { name: 'standfirst', label: 'Standfirst', widget: 'text', hint: 'One or two sentences under the headline; also used in search results.' },
        { name: 'slug', label: 'URL slug', widget: 'string', required: false, pattern: ['^[a-z0-9]+(?:-[a-z0-9]+)*$', 'Lowercase words separated by dashes'], hint: 'Leave empty to use the headline. Do not change after publishing.' },
        { name: 'section', label: 'Section', widget: 'select', options: options(SECTIONS) },
        { name: 'format', label: 'Format', widget: 'select', options: options(FORMATS), default: 'news' },
        { name: 'topics', label: 'Topics', widget: 'select', multiple: true, required: false, options: TOPICS.map((t) => ({ label: `${t.name} (${t.group})`, value: t.slug })) },
        { name: 'authors', label: 'Authors', widget: 'relation', collection: 'authors', search_fields: ['name'], value_field: '{{slug}}', display_fields: ['name'], multiple: true, min: 1 },
        { name: 'editor', label: 'Editor', widget: 'relation', collection: 'authors', search_fields: ['name'], value_field: '{{slug}}', display_fields: ['name'], required: false },
        { name: 'date', label: 'Publication date', widget: 'datetime', format: 'YYYY-MM-DDTHH:mm:ssZ', hint: 'A future date schedules the article; it goes live on the first rebuild after that time.' },
        { name: 'updated', label: 'Updated', widget: 'datetime', format: 'YYYY-MM-DDTHH:mm:ssZ', required: false },
        { name: 'image', label: 'Thumbnail', widget: 'image', required: false, hint: '1200 × 675 px (16:9), WebP or JPG, without the headline in the image. Keep the main subject near the centre: on wide screens the top and bottom may be trimmed slightly.' },
        { name: 'imageAlt', label: 'Image description (alt text)', widget: 'string', required: false },
        { name: 'imageCredit', label: 'Image credit', widget: 'string', required: false },
        { name: 'featured', label: 'Featured', widget: 'boolean', default: false, hint: 'Candidate for the front-page lead when no lead is chosen.' },
        { name: 'draft', label: 'Hold back (draft)', widget: 'boolean', default: false, hint: 'Keeps the article off the site even after it is published in the workflow.' },
        { name: 'sponsored', label: 'Sponsored content', widget: 'boolean', default: false },
        { name: 'sponsor', label: 'Sponsor name', widget: 'string', required: false },
        { name: 'keyFindings', label: 'Key points / findings', widget: 'list', required: false, field: { name: 'item', label: 'Point', widget: 'string' } },
        {
          name: 'research', label: 'Research details', widget: 'object', required: false, collapsed: true, hint: 'For Research pieces, reports and investigations.',
          fields: [
            { name: 'abstract', label: 'Abstract', widget: 'text', required: false },
            { name: 'methodology', label: 'Methodology', widget: 'text', required: false },
            { name: 'period', label: 'Observation period', widget: 'string', required: false },
            { name: 'datasets', label: 'Datasets', widget: 'list', required: false, field: { name: 'item', label: 'Dataset', widget: 'string' } },
            { name: 'limitations', label: 'Limitations', widget: 'text', required: false },
            { name: 'conflicts', label: 'Conflicts of interest', widget: 'text', required: false },
            { name: 'references', label: 'References', widget: 'list', required: false, fields: sourceFields },
            { name: 'report', label: 'Downloadable report (PDF)', widget: 'file', required: false, hint: 'Optional. Readers get a “Download the full report” button.' },
          ],
        },
        { name: 'sources', label: 'Sources', widget: 'list', required: false, fields: sourceFields },
        { name: 'disclosures', label: 'Disclosures', widget: 'text', required: false },
        { name: 'corrections', label: 'Corrections', widget: 'list', required: false, fields: [{ name: 'date', label: 'Date', widget: 'datetime', format: 'YYYY-MM-DD', time_format: false }, { name: 'note', label: 'What was corrected', widget: 'string' }] },
        { name: 'seoTitle', label: 'SEO title', widget: 'string', required: false, hint: 'Defaults to the headline.' },
        { name: 'seoDescription', label: 'SEO description', widget: 'text', required: false, hint: 'Defaults to the standfirst. About 150 characters.' },
        { name: 'canonical', label: 'Canonical URL', widget: 'string', required: false, hint: 'Only if this piece was first published elsewhere.' },
        { name: 'body', label: 'Article', widget: 'markdown' },
      ],
    },
    {
      name: 'live',
      label: 'Live coverage',
      label_singular: 'Live coverage',
      folder: 'content/live',
      extension: 'mdx',
      format: 'frontmatter',
      create: true,
      slug: '{{slug}}',
      identifier_field: 'title',
      summary: '{{title}} · {{status}} · {{date | date("D MMM YYYY")}}',
      sortable_fields: ['date', 'title'],
      description: 'A developing story told as timestamped updates. Add an update and publish: the page shows the newest first. Set Status to “Completed” when coverage ends.',
      fields: [
        { name: 'title', label: 'Headline', widget: 'string' },
        { name: 'standfirst', label: 'Standfirst', widget: 'text' },
        { name: 'slug', label: 'URL slug', widget: 'string', required: false, pattern: ['^[a-z0-9]+(?:-[a-z0-9]+)*$', 'Lowercase words separated by dashes'], hint: 'Leave empty to use the headline. Do not change after publishing.' },
        { name: 'status', label: 'Status', widget: 'select', options: [{ label: 'Active (live now)', value: 'active' }, { label: 'Completed', value: 'completed' }], default: 'active' },
        { name: 'section', label: 'Section', widget: 'select', options: options(SECTIONS), default: 'news' },
        { name: 'topics', label: 'Topics', widget: 'select', multiple: true, required: false, options: TOPICS.map((t) => ({ label: `${t.name} (${t.group})`, value: t.slug })) },
        { name: 'authors', label: 'Authors', widget: 'relation', collection: 'authors', search_fields: ['name'], value_field: '{{slug}}', display_fields: ['name'], multiple: true, min: 1 },
        { name: 'date', label: 'Coverage started', widget: 'datetime', format: 'YYYY-MM-DDTHH:mm:ssZ' },
        { name: 'image', label: 'Picture', widget: 'image', required: false, hint: '1200 × 675 px (16:9).' },
        { name: 'imageAlt', label: 'Image description (alt text)', widget: 'string', required: false },
        { name: 'draft', label: 'Hold back (draft)', widget: 'boolean', default: false },
        {
          name: 'updates', label: 'Updates', label_singular: 'Update', widget: 'list', required: false, add_to_top: true, summary: '{{fields.time | date("D MMM HH:mm")}} · {{fields.title}}',
          fields: [
            { name: 'time', label: 'Time', widget: 'datetime', format: 'YYYY-MM-DDTHH:mm:ssZ' },
            { name: 'title', label: 'Short headline', widget: 'string', required: false },
            { name: 'text', label: 'Update', widget: 'markdown', buttons: ['bold', 'italic', 'link', 'bulleted-list', 'quote'], editor_components: [] },
            { name: 'author', label: 'By', widget: 'relation', collection: 'authors', search_fields: ['name'], value_field: '{{slug}}', display_fields: ['name'], required: false },
          ],
        },
        { name: 'body', label: 'Summary / context (optional)', widget: 'markdown', required: false },
      ],
    },
    {
      name: 'authors',
      label: 'Authors',
      label_singular: 'Author',
      folder: 'content/authors',
      extension: 'json',
      format: 'json',
      create: true,
      slug: '{{slug}}',
      identifier_field: 'name',
      fields: [
        { name: 'name', label: 'Name', widget: 'string' },
        { name: 'role', label: 'Role', widget: 'string', required: false },
        { name: 'bio', label: 'Biography', widget: 'text', required: false },
        { name: 'image', label: 'Photo', widget: 'image', required: false },
        { name: 'expertise', label: 'Expertise', widget: 'list', required: false, field: { name: 'item', label: 'Area', widget: 'string' } },
        { name: 'links', label: 'Links', widget: 'list', required: false, fields: [{ name: 'label', label: 'Label', widget: 'string' }, { name: 'url', label: 'URL', widget: 'string' }] },
        { name: 'disclosures', label: 'Disclosures', widget: 'text', required: false },
      ],
    },
    {
      name: 'pages',
      label: 'Pages',
      label_singular: 'Page',
      folder: 'content/pages',
      extension: 'mdx',
      format: 'frontmatter',
      create: false,
      fields: [
        { name: 'title', label: 'Title', widget: 'string' },
        { name: 'description', label: 'Description', widget: 'text', required: false },
        { name: 'updated', label: 'Last updated', widget: 'datetime', format: 'YYYY-MM-DD', time_format: false, required: false },
        { name: 'body', label: 'Body', widget: 'markdown' },
      ],
    },
    {
      name: 'settings',
      label: 'Front page & advertising',
      editor: { preview: false },
      files: [
        {
          name: 'homepage',
          label: 'Front page',
          file: 'content/homepage.json',
          fields: [
            { name: 'breaking', label: 'Breaking news bar', widget: 'object', fields: [{ name: 'enabled', label: 'Show', widget: 'boolean', default: false }, { name: 'text', label: 'Text', widget: 'string', required: false }, { name: 'link', label: 'Link', widget: 'string', required: false }] },
            articleRelation('lead', 'Lead story', { hint: 'Empty: the newest featured article, or the newest article.' }),
            articleRelation('topStories', 'Top stories (in order)', { multiple: true, max: 5, hint: 'Remaining slots fill with the latest articles.' }),
            articleRelation('editorsPicks', 'Editor’s picks', { multiple: true, max: 4 }),
            articleRelation('featuredResearch', 'Research spotlight', { hint: 'Empty: the newest Research piece.' }),
            {
              name: 'inFocus', label: 'In focus', widget: 'object', required: false, collapsed: true, hint: 'A theme the desk is following. Shown when at least two pieces are available.',
              fields: [
                { name: 'title', label: 'Title', widget: 'string', required: false, hint: 'Empty: the topic’s name.' },
                { name: 'topic', label: 'Topic', widget: 'select', required: false, options: TOPICS.map((t) => ({ label: `${t.name} (${t.group})`, value: t.slug })), hint: 'Fills the section with the topic’s latest pieces after your choices.' },
                articleRelation('articles', 'Chosen pieces (in order)', { multiple: true, max: 3 }),
              ],
            },
            articleRelation('exclusive', 'Exclusive', { multiple: true, max: 3, hint: 'Original reporting only published here.' }),
            articleRelation('bigRead', 'The Big Read', { hint: 'One long-form piece, shown large.' }),
            articleRelation('perspectives', 'Perspectives', { multiple: true, max: 3, hint: 'Empty: the latest Opinion pieces.' }),
            {
              name: 'weeklyBriefing', label: 'Weekly briefing (latest newsletter issue)', widget: 'object', required: false, collapsed: true, hint: 'Shown once a title and link are filled in.',
              fields: [
                { name: 'title', label: 'Issue title', widget: 'string', required: false },
                { name: 'date', label: 'Sent on', widget: 'datetime', format: 'YYYY-MM-DD', time_format: false, required: false },
                { name: 'summary', label: 'Summary', widget: 'text', required: false },
                { name: 'link', label: 'Link to the issue', widget: 'string', required: false, hint: 'A page on the site (/…) or the newsletter archive URL.' },
              ],
            },
          ],
        },
        {
          name: 'ads',
          label: 'Advertising slots',
          file: 'content/ads.json',
          fields: (['header', 'sidebar', 'inArticle', 'feed', 'footer'] as const).map((slot) => ({
            name: slot,
            label: { header: 'Below the header', sidebar: 'Sidebar', inArticle: 'Inside articles', feed: 'Between stories in lists', footer: 'Above the footer' }[slot],
            widget: 'object',
            collapsed: true,
            fields: [
              { name: 'mode', label: 'Show', widget: 'select', options: [{ label: 'Nothing', value: 'off' }, { label: 'Our own promo', value: 'house' }, { label: 'Sponsor', value: 'sponsor' }], default: 'off' },
              { name: 'promo', label: 'Promo (when “Our own promo”)', widget: 'select', options: [{ label: 'Newsletter', value: 'newsletter' }, { label: 'Submit your work', value: 'submit' }, { label: 'Advertise here (mosaic space)', value: 'advertise' }], required: false },
              { name: 'name', label: 'Sponsor name', widget: 'string', required: false },
              { name: 'image', label: 'Sponsor image', widget: 'image', required: false, hint: 'Header, footer and in-feed 970×90; sidebar and in-article 300×250.' },
              { name: 'mobileImage', label: 'Phone image', widget: 'image', required: false, hint: 'Optional, 320×100. Shown on phones in the header, footer and between-stories spaces; ignored in the sidebar and inside articles.' },
              { name: 'alt', label: 'Image description', widget: 'string', required: false },
              { name: 'link', label: 'Sponsor link', widget: 'string', required: false },
              { name: 'start', label: 'Start', widget: 'datetime', required: false },
              { name: 'end', label: 'End', widget: 'datetime', required: false },
            ],
          })),
        },
      ],
    },
  ],
}

const out = path.join(process.cwd(), 'public', 'admin', 'config.yml')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, `# Generated by scripts/generate-cms-config.ts from lib/taxonomy.ts. Do not edit by hand.\n${JSON.stringify(config, null, 2)}\n`)
console.log(`Wrote ${path.relative(process.cwd(), out)}`)
