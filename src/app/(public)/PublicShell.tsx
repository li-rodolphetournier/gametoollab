import type { ReactNode } from 'react'
import { LanguageProvider } from '../../tools/LanguageProvider'
import type { Language } from '../../tools/translate'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import './styles.css'

export function PublicShell({ language, children }: { language: Language; children: ReactNode }) {
  return (
    <html lang={language}>
      <body>
        <LanguageProvider language={language}>
          <SiteHeader />
          {children}
          <SiteFooter language={language} />
        </LanguageProvider>
      </body>
    </html>
  )
}
