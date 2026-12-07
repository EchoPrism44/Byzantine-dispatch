import { evaluate } from '@mdx-js/mdx'
import type { ComponentProps, ReactNode } from 'react'
import * as runtime from 'react/jsx-runtime'
import remarkGfm from 'remark-gfm'

/**
 * Renders an article's MDX body at build time. Besides Markdown, writers can use these blocks:
 *   <PullQuote>…</PullQuote>, <KeyStat value="72%" label="…" />, <Note>…</Note>, <Figure src alt caption credit />
 * MDX is compiled from trusted repository content only (newsroom editors), never from reader input.
 */
function PullQuote({ children, cite }: { children: ReactNode; cite?: string }) {
  return (
    <figure className="pull-quote">
      <blockquote>{children}</blockquote>
      {cite && <figcaption>— {cite}</figcaption>}
    </figure>
  )
}
function KeyStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="key-stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}
function Note({ children, title = 'Note' }: { children: ReactNode; title?: string }) {
  return (
    <aside className="note-box">
      <strong>{title}</strong>
      <div>{children}</div>
    </aside>
  )
}
function Figure({ src, alt, caption, credit }: { src: string; alt: string; caption?: string; credit?: string }) {
  return (
    <figure className="figure">
      <img src={src} alt={alt} loading="lazy" />
      {(caption || credit) && <figcaption>{caption}{credit && <span className="credit"> {credit}</span>}</figcaption>}
    </figure>
  )
}

const components = {
  PullQuote,
  KeyStat,
  Note,
  Figure,
  a: ({ href = '', ...props }: ComponentProps<'a'>) =>
    /^https?:\/\//.test(href) ? <a href={href} target="_blank" rel="noopener noreferrer" {...props} /> : <a href={href} {...props} />,
  img: ({ src, alt, ...props }: ComponentProps<'img'>) => <img src={typeof src === 'string' ? src : ''} alt={alt ?? ''} loading="lazy" {...props} />,
  table: (props: ComponentProps<'table'>) => (
    <div className="table-wrap">
      <table {...props} />
    </div>
  ),
}

/** Puts a marker after the third ordinary paragraph, where the in-article ad slot goes (never inside lists, tables or code). */
export function withInArticleSlot(source: string, marker = '<InArticleAd />'): string {
  const blocks = source.split(/\n{2,}/)
  let paragraphs = 0
  let inFence = false
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i].trim()
    const togglesFence = (b.match(/```/g) ?? []).length % 2 === 1
    if (togglesFence) inFence = !inFence
    if (togglesFence || inFence || !b || /^(#|\||-|\*|\d+\.|>|<|```|!\[)/.test(b)) continue
    paragraphs++
    if (paragraphs === 3 && i < blocks.length - 1) {
      blocks.splice(i + 1, 0, marker)
      return blocks.join('\n\n')
    }
  }
  return source
}

export async function Mdx({ source, extra = {} }: { source: string; extra?: Record<string, () => ReactNode> }) {
  const { default: Content } = await evaluate(source, { ...runtime, remarkPlugins: [remarkGfm] })
  return (
    <div className="prose">
      <Content components={{ ...components, ...extra }} />
    </div>
  )
}
