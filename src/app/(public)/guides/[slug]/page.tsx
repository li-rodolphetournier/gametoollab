import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { findGuide, frenchToolHref, guideCollectionPath, guideHref, practicalGuides } from '../../../../tools/practical-guides'
import { GuideToolLink } from '../GuideToolLink'
import { englishGuideFor } from '../../../../tools/guide-translation-data'
import '../guides.css'

type Props = { params: Promise<{ slug: string }> }

export const dynamic = 'force-dynamic'

export function generateStaticParams() {
  return practicalGuides.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = findGuide((await params).slug)
  if (!guide) return {}
  const english = await englishGuideFor(guide.slug)
  const enPath = english && english.robotsIndex !== false ? `/en/guides/${english.translatedSlug}` : undefined
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: guideHref(guide.slug), ...(enPath ? { languages: { fr: guideHref(guide.slug), en: enPath, 'x-default': guideHref(guide.slug) } } : {}) },
    openGraph: { type: 'article', title: guide.title, description: guide.description,
      url: guideHref(guide.slug) },
  }
}

export default async function PracticalGuidePage({ params }: Props) {
  const guide = findGuide((await params).slug)
  if (!guide) notFound()
  const english = await englishGuideFor(guide.slug)
  const date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(guide.checkedAt))
  return (
    <main className="shell tool-page gt-guides">
      <article className="gt-guide">
        <nav aria-label="Fil d’Ariane"><Link href={guideCollectionPath}>← Guides pratiques</Link>{english && <>{' · '}<Link href={`/en/guides/${english.translatedSlug}`}>English</Link></>}</nav>
        <header>
          <h1>{guide.title}</h1>
          <p>Rédaction GamerToolLab · Vérifié le <time dateTime={guide.checkedAt}>{date}</time></p>
        </header>
        <p className="panel gt-guide-answer">{guide.answer}</p>
        <p><GuideToolLink href={frenchToolHref(guide.toolSlug)} guideSlug={guide.slug} toolSlug={guide.toolSlug}>{guide.action}</GuideToolLink></p>
        {guide.illustration && (
          <figure>
            <Image src={guide.illustration.src} alt={guide.illustration.alt}
              width={guide.illustration.width} height={guide.illustration.height}
              unoptimized style={{ width: '100%', height: 'auto', borderRadius: '0.75rem' }} />
            <figcaption>{guide.illustration.caption}</figcaption>
          </figure>
        )}
        {guide.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map((text) => <p key={text}>{text}</p>)}
            {'steps' in section && section.steps && <ol>{section.steps.map((step) => <li key={step}>{step}</li>)}</ol>}
            {'table' in section && section.table && (
              <div className="gt-guide-table">
                <table>
                  <caption>{section.table.caption}</caption>
                  <thead><tr>{section.table.headers.map((value) => <th key={value} scope="col">{value}</th>)}</tr></thead>
                  <tbody>{section.table.rows.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </section>
        ))}
        <section>
          <h2>Sources et méthode</h2>
          <p>Les calculs sont des exemples théoriques ; les étapes de diagnostic s’appuient sur les recommandations des fabricants et sur ce qu’affiche l’outil.</p>
          <ul>{guide.sources.map(({ label, href }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
        </section>
        {!!guide.relatedLinks?.length && <section>
          <h2>Pour aller plus loin</h2>
          <ul>{guide.relatedLinks.map(({ href, label, detail }) => (
            <li key={href}><Link href={href}>{label}</Link> : {detail}</li>
          ))}</ul>
        </section>}
        <nav aria-label="Autres guides pratiques">
          <h2>À lire aussi</h2>
          <ul>{practicalGuides.filter(({ slug }) => slug !== guide.slug).map(({ slug, title }) => <li key={slug}><Link href={guideHref(slug)}>{title}</Link></li>)}</ul>
        </nav>
      </article>
    </main>
  )
}
