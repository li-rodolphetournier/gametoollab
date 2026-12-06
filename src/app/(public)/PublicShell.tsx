import type { ReactNode } from 'react'
import { LanguageProvider } from '../../tools/LanguageProvider'
import { availableLanguages } from '../../tools/available-languages'
import type { SiteLanguage } from '../../tools/site-languages'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import './styles.css'

export async function PublicShell({ language, children }: { language: SiteLanguage; children: ReactNode }) {
  const options = (await availableLanguages()).map(({ code, name, direction }) => ({ code, name, direction }))
  return (
    <html lang={language.code} dir={language.direction}>
      <body>
        <LanguageProvider language={language} options={options}>
          <SiteHeader />
          {children}
          <SiteFooter language={language} />
        </LanguageProvider>
      </body>
    </html>
  )
}
