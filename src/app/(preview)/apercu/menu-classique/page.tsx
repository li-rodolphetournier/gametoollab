import type { Metadata } from 'next'
import Link from 'next/link'
import { PublicShell } from '../../../(public)/PublicShell'
import { french } from '../../../../tools/site-languages'
import { catalogHref } from '../../../../tools/routes'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Aperçu du menu classique', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <PublicShell language={french} headerVariant="classic">
      <main className="shell">
        <h1>Aperçu du menu classique</h1>
        <p>Cette variante place les catégories horizontalement sous le nouveau logo. Le menu circulaire reste celui du site principal.</p>
        <p><Link href={catalogHref('fr')}>Parcourir les outils</Link></p>
      </main>
    </PublicShell>
  )
}
