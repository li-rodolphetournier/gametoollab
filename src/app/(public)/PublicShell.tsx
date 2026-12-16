import type { ReactNode } from 'react'
import { LanguageProvider } from '../../tools/LanguageProvider'
import { availableLanguages } from '../../tools/available-languages'
import type { SiteLanguage } from '../../tools/site-languages'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import './styles.css'
import './catalog-design.css'

export async function PublicShell({ language, children, headerVariant = 'round' }: { language: SiteLanguage; children: ReactNode; headerVariant?: 'round' | 'classic' }) {
  const options = (await availableLanguages()).map(({ code, name, direction }) => ({ code, name, direction }))
  return (
    <html lang={language.code} dir={language.direction} suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.webmanifest?v=2" />
        <link rel="apple-touch-icon" sizes="180x180" href="/pwa/apple-touch-icon-v2.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="GamerToolLab" />
        <meta name="theme-color" content="#005986" />
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer = window.dataLayer || []; function gtag(){window.dataLayer.push(arguments);} gtag('consent', 'default', {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}); gtag('js', new Date());` }} />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TGF4Z6KK" />
        <script dangerouslySetInnerHTML={{ __html: `try { document.documentElement.dataset.theme = localStorage.getItem('gametoollab-theme') === 'dark' ? 'dark' : 'light' } catch { document.documentElement.dataset.theme = 'light' }` }} />
      </head>
      <body>
        <LanguageProvider language={language} options={options}>
          <SiteHeader variant={headerVariant} />
          {children}
          <SiteFooter language={language} />
        </LanguageProvider>
      </body>
    </html>
  )
}

