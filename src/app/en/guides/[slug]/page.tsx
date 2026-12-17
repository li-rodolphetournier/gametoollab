import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { findGuide, guideHref } from '../../../../tools/practical-guides'
import { toolCatalog } from '../../../../tools/catalog'
import '../../../../app/(public)/guides/guides.css'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }
type Section = { title: string; paragraphs: string[]; steps?: string[]; table?: { caption: string; headers: string[]; rows: string[][] } }
type Source = { label: string; href: string }

async function lookup(slug: string) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'guide-translations', overrideAccess: true,
    where: { and: [{ translatedSlug: { equals: slug } }, { language: { equals: 'en' } }, { status: { equals: 'published' } }] },
    limit: 1, depth: 0,
  })
  const translated = docs[0]
  return translated && findGuide(translated.sourceSlug) ? translated : undefined
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await lookup((await params).slug)
  if (!guide) return { robots: { index: false } }
  const canonical = `/en/guides/${guide.translatedSlug}`
  const description = guide.metaDescription || guide.description
  return {
    title: guide.seoTitle || guide.title, description,
    robots: { index: guide.robotsIndex !== false, follow: true },
    alternates: { canonical, languages: { fr: guideHref(guide.sourceSlug), en: canonical, 'x-default': guideHref(guide.sourceSlug) } },
    openGraph: { type: 'article', title: guide.seoTitle || guide.title, description, url: canonical,
      ...(guide.featuredImage ? { images: [guide.featuredImage] } : {}) },
  }
}

export default async function EnglishGuide({ params }: Props) {
  const guide = await lookup((await params).slug)
  if (!guide) notFound()
  const original = findGuide(guide.sourceSlug)!
  const tool = toolCatalog.find(({ slug }) => slug === original.toolSlug)
  const sections = Array.isArray(guide.sections) ? guide.sections as Section[] : []
  const sources = Array.isArray(guide.sources) ? guide.sources as Source[] : original.sources
  return (
    <main className="shell tool-page gt-guides">
      <article className="gt-guide">
        <nav aria-label="Breadcrumb"><Link href="/guides">← Guides</Link> · <Link href={guideHref(original.slug)}>Français</Link></nav>
        <header><h1>{guide.title}</h1><p>GamerToolLab editorial team</p></header>
        <p className="panel gt-guide-answer">{guide.answer}</p>
        {tool && <p><Link href={`/en/tools/${tool.englishSlug}`}>{guide.action}</Link></p>}
        {sections.map((section, index) => (
          <section key={index}>
            <h2>{section.title}</h2>
            {section.paragraphs?.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            {section.steps && <ol>{section.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>}
            {section.table && <div className="gt-guide-table"><table>
              <caption>{section.table.caption}</caption>
              <thead><tr>{section.table.headers.map((value, i) => <th key={i} scope="col">{value}</th>)}</tr></thead>
              <tbody>{section.table.rows.map(([heading, value], i) => <tr key={i}><th scope="row">{heading}</th><td>{value}</td></tr>)}</tbody>
            </table></div>}
          </section>
        ))}
        <section><h2>Sources and methodology</h2><ul>
          {sources.map((source, i) => <li key={i}><a href={source.href}>{source.label}</a></li>)}
        </ul></section>
      </article>
    </main>
  )
}
