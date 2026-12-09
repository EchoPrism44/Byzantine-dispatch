/*
 * Newsroom preview: renders articles and pages in the preview pane with the site's own stylesheet and fonts,
 * using the same markup as app/[section]/[slug]/page.tsx and components/static-page.tsx.
 * Also adds editor buttons for the article blocks (PullQuote, KeyStat, Note, Figure) from components/mdx.tsx.
 * Plain browser JavaScript: Decap CMS provides the globals CMS, h (React.createElement) and createClass.
 */
/* global CMS, h, createClass */
;(function () {
  var site = window.BD_SITE || { css: [], htmlClass: '' }
  site.css.forEach(function (href) { CMS.registerPreviewStyle(href) })
  CMS.registerPreviewStyle('/admin/preview.css')

  // ---------- helpers ----------
  function js(v) { return v && typeof v.toJS === 'function' ? v.toJS() : v }
  function list(v) { var a = js(v); return Array.isArray(a) ? a.filter(function (x) { return x !== null && x !== undefined && x !== '' }) : a ? [a] : [] }
  function humanize(slug) { return String(slug || '').replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase() }) }
  function formatDate(v) {
    if (!v) return ''
    var d = new Date(v)
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  }
  /** "1 Dec 2026, 14:20 UTC", as on the site's article pages. */
  function formatDateTime(v) {
    var day = formatDate(v)
    if (!day || String(v).length <= 10) return day
    return day + ', ' + new Date(v).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC'
  }
  /** The label of a select option (e.g. section "learn" → "Explainers"), read from the collection's own field config. */
  function optionLabel(props, fieldName, value) {
    var fields = js(props.fields) || []
    var field = fields.filter(function (f) { return f.name === fieldName })[0]
    var opt = field && (field.options || []).filter(function (o) { return (o && o.value) === value || o === value })[0]
    return opt ? (opt.label || opt.value || opt) : humanize(value)
  }
  /** Data of a related entry (authors), when Decap has loaded it; otherwise just the slug made readable. */
  function related(props, fieldName, slug) {
    var meta = props.fieldsMetaData && props.fieldsMetaData.getIn([fieldName, 'authors', slug])
    var data = js(meta) || {}
    return { slug: slug, name: data.name || humanize(slug), role: data.role, bio: data.bio, image: data.image }
  }
  function asset(props, path) { if (!path) return ''; var a = props.getAsset(path); return a ? String(a) : path }
  function joinNames(names) {
    return names.map(function (n, i) { return (i === 0 ? '' : i === names.length - 1 ? ' and ' : ', ') + n }).join('')
  }
  function words(text) { return String(text || '').split(/\s+/).filter(Boolean).length }
  function shell(children) {
    return h('div', { className: (site.htmlClass + ' bd-preview').trim() },
      site.css.length ? null : h('p', { className: 'bd-preview-note' }, 'Preview styles load after the site is built and deployed.'),
      h('div', { className: 'on-ivory' }, children))
  }

  // ---------- article ----------
  var ArticlePreview = createClass({
    render: function () {
      var props = this.props
      var d = function (k) { return props.entry.getIn(['data', k]) }
      var section = d('section') || 'news'
      var format = d('format') || 'news'
      var sectionName = optionLabel(props, 'section', section)
      var formatName = optionLabel(props, 'format', format)
      var isResearch = section === 'research' || format === 'report' || format === 'investigation'
      var authors = list(d('authors')).map(function (s) { return related(props, 'authors', s) })
      var editor = d('editor') ? related(props, 'editor', d('editor')) : null
      var r = js(d('research')) || {}
      var findings = list(d('keyFindings'))
      var sources = list(d('sources')).concat(list(r.references)).filter(function (s) { return s && s.url })
      var corrections = list(d('corrections')).filter(function (c) { return c && c.note })
      var topics = list(d('topics'))
      var image = d('image')
      var updated = d('updated')
      var minutes = Math.max(1, Math.round(words(d('body')) / 230))

      var label = (d('sponsored') ? 'Sponsored · ' : '') + sectionName + (formatName !== sectionName ? ' · ' + formatName : '')

      return shell(h('article', null,
        h('header', { className: 'wrap article-head' },
          h('nav', { className: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', null, 'Home'), h('span', { 'aria-hidden': 'true' }, '/'), h('a', null, sectionName)),
          h('span', { className: 'label on-light' }, h('span', { className: 'label' }, label)),
          h('h1', null, d('title') || 'Headline'),
          d('standfirst') ? h('p', { className: 'standfirst' }, d('standfirst')) : null,
          h('div', { className: 'byline' },
            authors.length ? h('span', null, 'By ', h('a', null, joinNames(authors.map(function (a) { return a.name })))) : null,
            editor && list(d('authors')).indexOf(editor.slug) === -1 ? h('span', null, 'Edited by ', h('a', null, editor.name)) : null,
            h('span', null, 'Published ' + (formatDateTime(d('date')) || '(no date yet)')),
            updated && String(updated).slice(0, 10) !== String(d('date') || '').slice(0, 10) ? h('span', null, 'Updated ' + formatDateTime(updated)) : null,
            h('span', null, minutes + ' min read')),
          image ? h('figure', { className: 'hero-figure' },
            h('div', { className: 'frame' }, h('img', { src: asset(props, image), alt: d('imageAlt') || '' })),
            d('imageCredit') ? h('figcaption', null, d('imageCredit')) : null) : null),

        h('div', { className: 'wrap article-grid' + (['research', 'analysis', 'opinion', 'learn'].indexOf(section) !== -1 ? ' has-dropcap' : '') },
          h('div', null,
            d('sponsored') ? h('p', { className: 'sponsored-box' }, h('strong', null, 'Sponsored' + (d('sponsor') ? ' by ' + d('sponsor') : '') + '.'), ' This content was paid for and is not independent Byzantine Dispatch journalism. ', h('a', null, 'Our advertising policy'), '.') : null,
            findings.length ? h('section', { className: 'key-findings' },
              h('h2', null, isResearch ? 'Key findings' : 'Key points'),
              h('ul', null, findings.map(function (f, i) { return h('li', { key: i }, f) }))) : null,
            isResearch && (r.abstract || r.methodology || r.period || list(r.datasets).length || r.report) ? h('section', { className: 'research-box' },
              h('dl', null,
                r.abstract ? h('div', { className: 'abstract' }, h('dt', null, 'Abstract'), h('dd', null, r.abstract)) : null,
                r.period ? h('div', null, h('dt', null, 'Observation period'), h('dd', null, r.period)) : null,
                list(r.datasets).length ? h('div', null, h('dt', null, 'Datasets'), h('dd', null, list(r.datasets).join('; '))) : null,
                r.methodology ? h('div', { className: 'abstract' }, h('dt', null, 'Methodology'), h('dd', null, r.methodology)) : null),
              r.report ? h('p', { className: 'report-dl' }, h('a', { className: 'btn btn-burgundy' }, 'Download the full report (PDF)')) : null) : null,

            h('div', { className: 'prose' }, props.widgetFor('body')),

            h('div', { className: 'article-foot' },
              isResearch && r.limitations ? h('section', null, h('h2', null, 'Limitations'), h('p', null, r.limitations)) : null,
              isResearch && r.conflicts ? h('section', null, h('h2', null, 'Conflicts of interest'), h('p', null, r.conflicts)) : null,
              sources.length ? h('section', null, h('h2', null, 'Sources'), h('ol', null, sources.map(function (s, i) { return h('li', { key: i }, h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title || s.url)) }))) : null,
              d('disclosures') ? h('section', null, h('h2', null, 'Disclosures'), h('p', null, d('disclosures'))) : null,
              corrections.length ? h('section', null, h('h2', null, 'Corrections'), h('ul', null, corrections.map(function (c, i) { return h('li', { key: i }, h('span', { className: 'mono' }, String(c.date || '').slice(0, 10)), ': ' + c.note) }))) : null,
              topics.length ? h('ul', { className: 'tag-list' }, topics.map(function (t) { return h('li', { key: t }, h('a', null, String(optionLabel(props, 'topics', t)).replace(/ \(.*\)$/, ''))) })) : null,
              authors.map(function (a) {
                return h('section', { key: a.slug }, h('div', { className: 'author-card' },
                  a.image ? h('img', { className: 'avatar', src: asset(props, a.image), alt: '' }) : h('span', { className: 'avatar', 'aria-hidden': 'true' }, a.name.charAt(0)),
                  h('div', null, h('strong', null, h('a', null, a.name)), a.role ? h('p', null, a.role) : null, a.bio ? h('p', null, a.bio) : null)))
              }))))))
    },
  })

  // ---------- pages (About, policies) ----------
  var PagePreview = createClass({
    render: function () {
      var props = this.props
      var d = function (k) { return props.entry.getIn(['data', k]) }
      return shell(h('div', { className: 'wrap' },
        h('header', { className: 'article-head' },
          h('span', { className: 'label on-light' }, 'Byzantine Dispatch'),
          h('h1', null, d('title') || 'Title'),
          d('description') ? h('p', { className: 'standfirst' }, d('description')) : null,
          d('updated') ? h('p', { className: 'form-note' }, 'Last updated ', h('span', { className: 'mono' }, formatDate(d('updated')))) : null),
        h('div', { className: 'page-body' }, h('div', { className: 'prose' }, props.widgetFor('body')))))
    },
  })

  // ---------- live coverage (same markup as app/live/[slug]/page.tsx) ----------
  var LivePreview = createClass({
    render: function () {
      var props = this.props
      var d = function (k) { return props.entry.getIn(['data', k]) }
      var active = d('status') !== 'completed'
      var authors = list(d('authors')).map(function (s) { return related(props, 'authors', s) })
      var updates = list(d('updates')).filter(function (u) { return u && u.text }).sort(function (a, b) { return Date.parse(b.time) - Date.parse(a.time) })
      var image = d('image')
      return shell(h('article', null,
        h('header', { className: 'wrap article-head live-head' },
          h('div', { className: 'article-head-copy' },
            h('nav', { className: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', null, 'Home'), h('span', { 'aria-hidden': 'true' }, '/'), h('a', null, 'Live')),
            h('span', { className: active ? 'live-badge' : 'live-badge ended' }, active ? 'Live' : 'Coverage ended'),
            h('h1', null, d('title') || 'Headline'),
            d('standfirst') ? h('p', { className: 'standfirst' }, d('standfirst')) : null,
            h('div', { className: 'byline' },
              authors.length ? h('span', null, 'By ', h('a', null, joinNames(authors.map(function (a) { return a.name })))) : null,
              h('span', null, 'Started ' + (formatDateTime(d('date')) || '(no date yet)')))),
          image ? h('figure', { className: 'hero-figure' }, h('div', { className: 'frame' }, h('img', { src: asset(props, image), alt: d('imageAlt') || '' }))) : null),
        h('div', { className: 'wrap article-grid' },
          h('div', null,
            h('div', { className: 'prose live-summary' }, props.widgetFor('body')),
            updates.length
              ? h('ol', { className: 'live-updates', reversed: true }, updates.map(function (u, i) {
                  return h('li', { key: i },
                    h('time', null, formatDateTime(u.time)),
                    u.title ? h('h2', null, u.title) : null,
                    h('div', { className: 'prose' }, String(u.text).split(/\n{2,}/).map(function (p, j) { return h('p', { key: j }, p) })))
                }))
              : h('p', { className: 'form-note' }, 'Add the first update in the Updates list.')))))
    },
  })

  CMS.registerPreviewTemplate('articles', ArticlePreview)
  CMS.registerPreviewTemplate('pages', PagePreview)
  CMS.registerPreviewTemplate('live', LivePreview)

  // ---------- article blocks (buttons in the body editor's "+" menu) ----------
  // JSX attribute strings: escape quotes as &quot; so any text is safe.
  function attr(name, value) { return value ? ' ' + name + '="' + String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"' : '' }
  function attrs(src) {
    var out = {}, re = /(\w+)="([^"]*)"/g, m
    while ((m = re.exec(src || ''))) out[m[1]] = m[2].replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    return out
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }

  CMS.registerEditorComponent({
    id: 'pullquote',
    label: 'Pull quote',
    fields: [{ name: 'text', label: 'Quote', widget: 'text' }, { name: 'cite', label: 'Attribution (optional)', widget: 'string', required: false }],
    pattern: /^<PullQuote([^>]*)>\n?([\s\S]*?)\n?<\/PullQuote>$/,
    fromBlock: function (m) { return { text: m[2].trim(), cite: attrs(m[1]).cite } },
    toBlock: function (o) { return '<PullQuote' + attr('cite', o.cite) + '>\n' + (o.text || '') + '\n</PullQuote>' },
    toPreview: function (o) { return '<figure class="pull-quote"><blockquote><p>' + esc(o.text) + '</p></blockquote>' + (o.cite ? '<figcaption>— ' + esc(o.cite) + '</figcaption>' : '') + '</figure>' },
  })

  CMS.registerEditorComponent({
    id: 'keystat',
    label: 'Key statistic',
    fields: [{ name: 'value', label: 'Figure (from your sources)', widget: 'string' }, { name: 'label', label: 'What it measures', widget: 'string' }],
    pattern: /^<KeyStat\b([^>]*?)\/>$/,
    fromBlock: function (m) { return attrs(m[1]) },
    toBlock: function (o) { return '<KeyStat' + attr('value', o.value) + attr('label', o.label) + ' />' },
    toPreview: function (o) { return '<div class="key-stat"><strong>' + esc(o.value) + '</strong><span>' + esc(o.label) + '</span></div>' },
  })

  CMS.registerEditorComponent({
    id: 'note',
    label: 'Note box',
    fields: [{ name: 'title', label: 'Title', widget: 'string', default: 'Note', required: false }, { name: 'text', label: 'Text', widget: 'text' }],
    pattern: /^<Note([^>]*)>\n?([\s\S]*?)\n?<\/Note>$/,
    fromBlock: function (m) { return { title: attrs(m[1]).title, text: m[2].trim() } },
    toBlock: function (o) { return '<Note' + attr('title', o.title && o.title !== 'Note' ? o.title : '') + '>\n' + (o.text || '') + '\n</Note>' },
    toPreview: function (o) { return '<aside class="note-box"><strong>' + esc(o.title || 'Note') + '</strong><div><p>' + esc(o.text) + '</p></div></aside>' },
  })

  CMS.registerEditorComponent({
    id: 'figure',
    label: 'Figure (image with caption)',
    fields: [
      { name: 'src', label: 'Image', widget: 'image' },
      { name: 'alt', label: 'Image description (alt text)', widget: 'string' },
      { name: 'caption', label: 'Caption', widget: 'string', required: false },
      { name: 'credit', label: 'Credit', widget: 'string', required: false },
    ],
    pattern: /^<Figure\b([^>]*?)\/>$/,
    fromBlock: function (m) { return attrs(m[1]) },
    toBlock: function (o) { return '<Figure' + attr('src', o.src) + attr('alt', o.alt) + attr('caption', o.caption) + attr('credit', o.credit) + ' />' },
    toPreview: function (o, getAsset) {
      var src = o.src ? String(getAsset ? getAsset(o.src) : o.src) : ''
      var cap = o.caption || o.credit ? '<figcaption>' + esc(o.caption) + (o.credit ? '<span class="credit"> ' + esc(o.credit) + '</span>' : '') + '</figcaption>' : ''
      return '<figure class="figure">' + (src ? '<img src="' + esc(src) + '" alt="' + esc(o.alt) + '">' : '') + cap + '</figure>'
    },
  })
})()
