import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import './styles.css'

export const metadata: Metadata = {
  title: { default: 'GameToolLab', template: '%s | GameToolLab' },
  description: 'Des outils pratiques pour les joueurs.',
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  )
}
