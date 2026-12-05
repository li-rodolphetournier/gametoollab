import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import './styles.css'

export const metadata: Metadata = {
  title: { default: 'GameToolLab', template: '%s | GameToolLab' },
  description: 'Des outils pratiques pour les joueurs.',
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="site-header">
          <div className="shell header-inner">
            <Link className="brand" href="/">Game<span>Tool</span>Lab</Link>
            <nav aria-label="Navigation principale">
              <Link href="/#outils">Les outils</Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}
