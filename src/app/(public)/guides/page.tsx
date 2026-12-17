import Link from 'next/link'
import type { Metadata } from 'next'
import { guideCollectionPath, guideHref, practicalGuides } from '../../../tools/practical-guides'
import './guides.css'

export const metadata: Metadata = {
  title: 'Guides pratiques pour joueurs',
  description: 'Des méthodes et exemples pour tester une manette, planifier ton stockage et estimer le téléchargement d’un jeu.',
  alternates: { canonical: guideCollectionPath },
}

export default function GuidesPage() {
  return (
    <main className="shell tool-page gt-guides">
      <h1>Guides pratiques pour joueurs</h1>
      <p>Un problème concret, une méthode et un outil pour l’appliquer.</p>
      <ul className="gt-guide-index">
        {practicalGuides.map((guide) => (
          <li className="panel" key={guide.slug}>
            <h2><Link href={guideHref(guide.slug)}>{guide.title}</Link></h2>
            <p>{guide.description}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
