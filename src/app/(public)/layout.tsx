import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { siteUrl } from '../../tools/routes'
import { french } from '../../tools/site-languages'
import { PublicShell } from './PublicShell'

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: 'GamerToolLab', template: '%s | GamerToolLab' },
  description: 'Des outils pratiques pour les joueurs.',
}

export default function Layout({ children }: { children: ReactNode }) {
  return <PublicShell language={french}>{children}</PublicShell>
}
